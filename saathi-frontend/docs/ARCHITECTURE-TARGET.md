# Saathi target architecture (design for the Dec 11–20 build and beyond)

> **Status: design, not implementation.** The Round 1 repo is a frontend prototype (see [`ARCHITECTURE.md`](ARCHITECTURE.md)). This document is the engineering plan for turning it into a real system. Section 12 says exactly what fits in 10 days and what is stretch.

## 1. Design principles

1. **Consent as code.** Deny by default. One policy engine decides every read of patient data; no screen or endpoint bypasses it.
2. **The patient owns the record.** Clinics hold *grants*, not copies of ownership. Every grant is scoped, time-boxed and revocable.
3. **Works on bad networks.** Offline-tolerant client, SMS fallback, small payloads. Bangladesh clinics outside Dhaka cannot assume stable connectivity.
4. **Bangla first.** Bangla UI, Bangla OCR, Bangla SMS templates, Bangla digits.
5. **Honest data.** Everything carries provenance and freshness. Stock older than 24 h is "Unverified". AI output is a suggestion with a source, never a fact.
6. **Humans decide.** AI never writes to a record without staff confirmation; never refuses care.
7. **Boring core, sharp edges.** A modular monolith and Postgres for the core; extra services only where the workload demands it (OCR workers).

## 2. System overview

```mermaid
flowchart TB
  subgraph Clients
    PWA[React PWA<br/>offline queue + IndexedDB]
    SMSC[SMS fallback<br/>reminders, approve by reply]
    QR[QR passport<br/>ID only]
  end

  subgraph Edge
    CDN[CDN + static assets]
    GW[API gateway<br/>TLS, rate limit, WAF rules]
  end

  subgraph Core["Core API (modular monolith)"]
    IAM[Identity and sessions]
    PEP[Policy enforcement point<br/>middleware]
    PDP[[Consent / Policy Engine<br/>PDP]]
    PASS[Passport]
    REF[Referral state machine]
    LOOP[CareLoop scheduler]
    MED[Medicine Finder<br/>freshness + ranking]
    REC[Records and documents]
    ADM[Admin analytics<br/>status only]
  end

  subgraph Async["Async plane"]
    OB[(Outbox)]
    Q[[Job queue]]
    W1[SMS worker]
    W2[OCR worker]
    W3[Forecast / no-show worker]
  end

  subgraph Data
    PG[(Postgres<br/>row-level security)]
    OBJ[(Encrypted object store<br/>original images)]
    AUD[(Audit log<br/>append-only, hash-chained)]
    CACHE[(Cache)]
  end

  PWA --> CDN
  PWA --> GW
  SMSC --> GW
  QR --> GW
  GW --> IAM --> PEP --> PDP
  PEP --> PASS & REF & LOOP & MED & REC & ADM
  PDP --> PG
  Core --> PG
  Core --> OB --> Q
  Q --> W1 & W2 & W3
  W2 --> OBJ
  W1 -. delivery receipts .-> GW
  PEP --> AUD
  Core --> CACHE
```

## 3. The consent engine (the centrepiece)

Every read goes through one function. Inputs are explicit; the output is a decision plus the reason, both logged.

```mermaid
flowchart LR
  REQ[Request<br/>actor, clinic, patient, scope, purpose] --> PEP
  PEP --> PDP{Policy decision}
  PDP -->|active grant, in scope, not expired| ALLOW[Allow + filter fields]
  PDP -->|emergency card only| CARD[Allow card fields]
  PDP -->|break-glass with reason| BG[Allow + alert patient + flag for review]
  PDP -->|anything else| DENY[Deny]
  ALLOW & CARD & BG & DENY --> LOG[(Audit entry)]
```

```ts
type Decision =
  | { effect: "allow"; fields: FieldMask; grantId: string; expiresAt: string }
  | { effect: "allow-emergency-card" }
  | { effect: "allow-break-glass"; reasonRequired: true }
  | { effect: "deny"; reason: DenyReason };

function decide(req: AccessRequest, grants: Grant[], now: Date): Decision {
  // pure function: no I/O, so it is trivially property-testable
}
```

- **Model:** RBAC says what a *role* may ever do; ABAC grants decide what a *specific clinic* may see *for this patient, scope and purpose, right now*. Both must pass.
- **Scopes:** `history`, `prescriptions`, `labs` (as in the prototype), extensible to `imaging`, `documents`.
- **Two enforcement points:** API middleware (PEP) and **Postgres row-level security**, so a bug in a route handler still cannot leak rows.
- **Break-glass:** rare emergency override needs a typed reason, notifies the patient (SMS), and is queued for admin review. Never silent.
- **Referral consent is a grant with a `referral_id`:** it expires when the referral completes unless the patient extends it.
- **Admins and reception:** policy returns *status-only* projections (no clinical text), matching the deck ("Admins see referral status, never clinical notes").

## 4. Tamper-evident audit log

Patients should be able to *verify* who looked at their record, not just trust us.

```
entry_n.hash = SHA-256( entry_{n-1}.hash || canonical_json(entry_n) )
```

- Append-only table; the app role has `INSERT` but no `UPDATE`/`DELETE`.
- A periodic job checks the chain and publishes the latest head hash (for example in the admin console and a daily digest) so any rewrite is detectable.
- Patient view: "Who accessed my record", with channel (QR scan, consent, emergency card, break-glass).

## 5. Referral as an explicit state machine

```mermaid
stateDiagram-v2
  [*] --> sent
  sent --> accepted: specialist accepts
  sent --> rejected: reason required
  accepted --> scheduled: date booked
  scheduled --> consulted: consultation recorded
  consulted --> completed: summary returned
  completed --> [*]
  rejected --> [*]
```

- Transitions live in one table (`from`, `event`, `to`, `guard`, `side effects`). Illegal moves return 409.
- **Side effects go through the outbox** (same DB transaction): notify patient, create CareLoop task, extend or close the consent. No lost messages if a worker crashes.
- **Idempotency keys** on every mutating call so a retry from a flaky connection never double-books.
- The prototype already encodes this order in `network.ts`; the real build moves it server-side and keeps the same tests.

## 6. CareLoop: closing the loop

- Scheduler scans for tasks past due; `scheduled` and overdue → reminder ladder (SMS day 0, day 2, then flag to the doctor's CareLoop list).
- Each reminder stops the moment the task is marked done, or the patient replies.
- Metric emitted per task: *time from due to closed*, feeding "follow-ups closed" on the impact dashboard.

## 7. Medicine Finder: freshness and ranking

Stock lines are claims with an age, not facts.

- **Freshness:** `confirmed` if `now - updated_at < 24 h`, else **Unverified, call to confirm** (as in the deck).
- **Ranking score** (transparent, tunable, unit-tested):

```
score = w1·status(in-stock=1, low=0.5, out=0)
      + w2·freshness(exp-decay over hours since update)
      + w3·proximity(area distance)
      + w4·pharmacy_reliability(share of past replies that matched reality)
```

- **Pharmacy reliability** is learned from patient "was it there?" feedback, so honest pharmacies rank higher. This is our own scoring logic around the data, not an AI wrapper.
- **Update channel for low-tech pharmacists:** one-tap "still in stock" re-confirm in the PWA, and an SMS reply format (e.g. `NAPA YES`), because many shops will not open a dashboard.
- *Later:* demand forecasting (Section 9) suggests restock quantities; the pharmacist decides.

## 8. Offline-first client

| Concern | Design |
| --- | --- |
| Shell | PWA with service worker; app opens with no network |
| Reads | Cache the signed-in user's own passport and today's queue in IndexedDB |
| Writes | Queued in an outbox with idempotency keys; replayed on reconnect |
| Conflicts | Clinical notes are **append-only** (no overwrite). Stock updates use last-write-wins by server timestamp. Appointments use server arbitration |
| Safety | Consent *grants* are never created offline; a patient approval needs the server (or SMS) so it can be audited |
| Language | Bangla and English bundles preloaded; Large text mode persisted |

## 9. AI plane (isolated from the core)

AI runs in async workers behind the same consent engine. It cannot read anything the requesting user could not.

### 9.1 Bangla + English document OCR (main feature)

```mermaid
flowchart LR
  IMG[Photo of paper prescription / report] --> PRE[Preprocess<br/>deskew, denoise, crop]
  PRE --> OCR[Text detection + recognition<br/>Bangla + English]
  OCR --> EXT[Field extraction<br/>rules + model]
  EXT --> VAL[Validation<br/>medicine dictionary match, dose and unit regex, date sanity]
  VAL --> CONF{Confidence}
  CONF -->|high| REVIEW[Staff confirm screen<br/>image beside fields]
  CONF -->|low| REVIEW
  REVIEW -->|confirmed| WRITE[Write to Care Passport<br/>with provenance]
  IMG --> KEEP[(Original image kept)]
```

- **Not a wrapper:** our pipeline owns preprocessing, a medicine/test dictionary for fuzzy matching, unit and dose validation, confidence calibration and the review UI. The OCR model is one replaceable stage.
- **Provenance on every field:** `source_image_id`, `bbox`, `confidence`, `confirmed_by`. Anything shown to a doctor can link back to the pixels it came from.
- **Evaluation:** field-level accuracy on a labelled held-out set (see [`AI-ROADMAP.md`](AI-ROADMAP.md)). We report the number, including the bad ones.

### 9.2 Supporting models

| Model | Feature inputs | Baseline to beat | Guardrail |
| --- | --- | --- | --- |
| No-show prediction | lead time, history, reminders sent, visit type | Overall attendance rate | Only reorders reminders; never refuses care; staff-only |
| Medicine demand forecast | pharmacy sales and stock history | Naive last-week | Suggests quantity; pharmacist decides |
| Consent-only history summary | only granted records | Clinician review for omissions | Every sentence cites its source entry; no diagnosis or treatment advice |

## 10. Data model (target)

```mermaid
erDiagram
  PERSON ||--o| PATIENT : is
  PERSON ||--o| STAFF : is
  ORG ||--o{ STAFF : employs
  ORG ||--o{ GRANT : receives
  PATIENT ||--o{ GRANT : issues
  PATIENT ||--|| PASSPORT : owns
  PATIENT ||--o{ ENCOUNTER : has
  ENCOUNTER ||--o{ DOCUMENT : produces
  DOCUMENT ||--o{ EXTRACTED_FIELD : "OCR output"
  PATIENT ||--o{ REFERRAL : subject
  REFERRAL ||--o{ REFERRAL_EVENT : history
  PATIENT ||--o{ CARE_TASK : follows
  ORG ||--o{ STOCK_LISTING : pharmacy
  PATIENT ||--o{ MED_REQUEST : asks
  PATIENT ||--o{ AUDIT_ENTRY : "who looked"
```

- **Passport ID:** random, opaque (128-bit with a check digit), **not derived from the patient ID** (the prototype derives it for demo stability). The QR still carries only this ID; lookups are rate-limited and a bare ID reveals at most the emergency card, and only if the patient left it on.
- **Multi-tenant:** every row carries `org_id` and/or `patient_id`; RLS policies key off the session's claims plus the consent engine's decision.
- **Interoperability:** keep field names mappable to HL7 FHIR resources (`Patient`, `Encounter`, `MedicationRequest`, `DiagnosticReport`, `Consent`) so later integration is a mapping, not a rewrite.

## 11. Security and threat model

| Threat | Mitigation |
| --- | --- |
| Stolen or photographed QR | QR is an ID only; full record needs an active grant; scan rate limits; patient sees every access |
| Curious staff browsing records | Deny by default; per-scope grants; audit log shown to the patient |
| Rewriting history | Hash-chained, append-only audit log with published head hash |
| Insider with DB access | Field-level encryption for clinical text; RLS; separate keys for images |
| Stale stock misleads a patient | 24 h freshness rule, **Unverified** label, reliability score |
| OCR error enters a record | Mandatory staff confirmation; original image kept; confidence shown |
| Account takeover | Strong auth for staff (MFA), short sessions, device list for patients |
| Replay / double submit | Idempotency keys, optimistic concurrency (`version` column) |
| Bad SMS spoofing | Signed approval links, short-lived one-time codes, never approve by free text alone |

Open obligation: confirm Bangladesh health-data and privacy requirements before any real patient data is stored.

## 12. What fits in 10 days vs stretch

| Tier | Scope | Days |
| --- | --- | --- |
| **Must (demo-critical)** | Postgres + API + auth; consent engine `decide()` with tests; grants + audit entries; referral state machine server-side; OCR pipeline (upload → Bangla/English OCR → extract → validate → staff confirm → passport entry); SMS reminders for CareLoop | 1–7 |
| **Should** | Medicine freshness + ranking with pharmacist one-tap re-confirm; demand-forecast baseline; no-show baseline; hash-chained audit with verify button | 8–9 |
| **Stretch** | Offline write queue; RLS as a second enforcement layer; consent-only summaries; SMS reply approvals; FHIR export | 10 / after |
| **Later** | Multi-branch org hierarchy, payer integrations, national scale | post-contest |

Cut line: if OCR slips, ship a labelled-field-entry fallback rather than a fake. Never demo a simulated feature as real; label it.

## 13. Suggested stack (pragmatic for 10 days)

| Concern | Choice | Why |
| --- | --- | --- |
| Frontend | Existing React 19 + TanStack Start | Already built |
| API | TypeScript (Node) sharing types with the frontend | One language, shared `network.ts` types and tests |
| DB | Postgres (managed) with RLS | Strong consistency, row-level policies |
| Queue | Postgres-backed queue (outbox + `SKIP LOCKED`) | No extra infrastructure |
| Object storage | S3-compatible bucket, encrypted | Original images |
| OCR | Replaceable stage behind our own interface | Swap engines without touching the pipeline |
| SMS | Local gateway behind an adapter | Delivery receipts feed CareLoop |
| Observability | Structured logs + request IDs + audit | Debug a demo failure fast |

List every AI tool and API in the README, as the rules require.

## 14. Testing strategy

- **Consent engine:** property-based tests (for any grant set and time, nothing outside scope, clinic or expiry is ever allowed).
- **Referral machine:** table-driven tests for every legal and illegal transition (extends today's `network.test.ts`).
- **Audit chain:** tamper test (edit one row, verification fails).
- **OCR:** golden set of labelled prescriptions, field-level accuracy report in CI.
- **Medicine ranking:** deterministic unit tests on the scoring function.
- **End-to-end:** the 5-minute demo script as a Playwright flow.

## 15. Decision records (short)

| # | Decision | Alternative rejected | Reason |
| --- | --- | --- | --- |
| 1 | Modular monolith | Microservices | 10 days, one team; modules keep seams for later |
| 2 | Consent as a pure `decide()` function | Per-route checks | Testable once, enforced everywhere |
| 3 | Outbox for side effects | Direct calls from handlers | No lost reminders, no double sends |
| 4 | Append-only hash-chained audit | Plain log table | Patients can verify |
| 5 | Postgres queue | Separate broker | Less to run and debug |
| 6 | OCR behind an interface | Hard-wired engine | Swap when a better Bangla model appears |
| 7 | Passport ID random, not derived | Derived from patient ID | Unguessable once real data exists |
