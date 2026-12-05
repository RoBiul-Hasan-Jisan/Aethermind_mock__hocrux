# Architecture

> **Scope.** This document describes what is **built** in this repository: a frontend-only prototype whose domain rules run in the browser. The planned backend, consent engine, audit chain and AI plane are specified separately in [`ARCHITECTURE-TARGET.md`](../saathi-frontend/docs/ARCHITECTURE-TARGET.md). [Evolution path](#evolution-path-to-a-real-backend) below maps one onto the other.

## 1. System context

Six roles share one network. Each sees only what it needs.

```mermaid
flowchart LR
  P[Patient] --> S((Saathi))
  D[Doctor] --> S
  R[Reception] --> S
  L[Lab technician] --> S
  PH[Pharmacist] --> S
  A[Admin] --> S
```

There are no outbound integrations. SMS, OCR and any model are planned, not present.

## 2. Runtime architecture

```mermaid
flowchart TB
  subgraph Browser
    RT[Routes<br/>src/routes/role.section.tsx]
    SH[HospitalShell<br/>session guard · nav · reminders sweep]
    SC[Screens<br/>components/hospital · components/network]
    SV[Domain services<br/>services/hospital/*.ts]
    ST[(Store<br/>HospitalState)]
    LS[(localStorage<br/>saathi.hospital.v1 · saathi.session.v1<br/>saathi.lang.v1 · saathi.dashboard-theme)]
    I[i18n<br/>t English to Bangla]
    RT --> SH --> SC
    SC -->|"commands (throw BookingError)"| SV
    SV -->|mutate| ST
    ST -->|"useHospital(selector)"| SC
    ST <-->|persist / hydrate| LS
    SC --> I
  end
  SRV[TanStack Start + Nitro<br/>serves shell and error page only] --> Browser
```

### Layers and the dependency rule

| Layer | Path | Responsibility | May import |
| --- | --- | --- | --- |
| Routes | `src/routes/` | Map a URL to a screen. One `role.$section.tsx` per role switches on `section` | screens |
| Screens | `src/components/{hospital,network,common}` | Render state, collect input, call a command, show the result as a toast | `ui`, `lib`, `services`, `types` |
| Primitives | `src/components/ui/` | shadcn/Radix wrappers, no domain knowledge | nothing domain-specific |
| Domain services | `src/services/hospital/` | Validate, decide, and write through `mutate()` | `store`, `lib`, `types` |
| Store | `services/hospital/store.ts` | Single state tree, persistence, subscriptions, session, activity log | `seed`, `types` |
| Helpers | `src/lib/` | Pure functions: scheduling, timeline, formatting, print, nav, i18n | `types` |
| Types | `src/types/` | `hospital.ts` (clinic workflow), `network.ts` (connected care) | nothing |

The rule is **downward only**: screens call services; services never import screens. This is what makes the service layer replaceable by an API client later without touching the UI contract.

## 3. State management

### The store

`store.ts` holds one module-level `state` object (the type is `ReturnType<typeof buildHospitalSeed>`), a `session`, and a set of listeners.

| Concern | Mechanism |
| --- | --- |
| Read | `useHospital(selector)` wraps `useSyncExternalStore`; components subscribe to the slice they select |
| Write | `mutate(fn)` computes a `Partial<HospitalState>` patch, replaces `state` with a new object, persists, then notifies every listener |
| Generic admin CRUD | `crud.create / update / setActive` with an id-prefix scheme (`PT-1012`, `doc-07`). **Soft delete only**: `active = false`, nothing is removed |
| Audit of actions | `logActivity()` builds a `LogEntry`; services prepend it to `activity` inside the same `mutate()` |
| Persistence | `localStorage` keys `saathi.hospital.v1` and `saathi.session.v1`; language in `saathi.lang.v1`, theme in `saathi.dashboard-theme` and Large text in `saathi-large-text` |
| Hydration | `hydrateHospital()` runs once from the shell's effect. Saved data is merged **over** a fresh seed: `{ ...buildHospitalSeed(), ...saved }`, so a collection added in a later version appears with seed defaults instead of crashing |
| Multi-tab | A `storage` event listener re-reads state when another tab writes the key |
| Failure mode | If storage is full or blocked, `persist()` swallows the error and the demo continues in memory |
| Reset | `resetHospitalData()` restores the seed (the **Reset demo** button) |

Seed contents (from `buildHospitalSeed()` and `buildNetworkSeed()`): 11 patients, 6 doctors, 5 departments, 7 clinics (`clinic-01` to `clinic-07`, Chattogram areas), 4 pharmacies, 5 referrals, 7 consents, 11 care tasks, 15 stock listings, 38 appointments. All fictional.

### Write path

Every user action follows the same path. Example: a doctor creates a referral.

```mermaid
sequenceDiagram
  autonumber
  participant UI as Referral screen
  participant SV as createReferral()
  participant ST as Store
  participant LS as localStorage
  participant OT as Other role's screen

  UI->>SV: input (patient, clinic, reason, summary)
  SV->>SV: guard: session is doctor, clinic linked, not own clinic, text present
  alt guard fails
    SV-->>UI: throw BookingError
    UI->>UI: errMsg() shown as toast
  else ok
    SV->>SV: reuse active "history" consent or requestConsent()
    SV->>ST: mutate(referrals, careTasks, notifications, activity)
    ST->>LS: persist()
    ST-->>UI: emit()
    ST-->>OT: emit() (same browser)
    OT->>OT: selector re-runs, patient sees "Approval needed"
  end
```

Validation happens before the first write, and the writes for one command happen inside one `mutate()`. A command therefore either throws before touching state or applies all its changes together.

## 4. Domain model

<div align="center">
<img src="assets/er-core.svg" alt="Core entity-relationship diagram" width="100%"/>
</div>

Source: [`assets/er-core.dot`](assets/er-core.dot) (`dot -Tsvg er-core.dot -o er-core.svg`). Relationships are the foreign-key fields in `src/types/`.

Notes that the diagram cannot show:

- Entities relate by **id fields**, not object references, and most network rows are keyed by `patientId`.
- `ReferralEvent` is **embedded** in `Referral.events`, giving each referral an append-only history.
- Optional fields are typed `T | undefined` because of `exactOptionalPropertyTypes`.
- `Notification.to` is polymorphic: a user id, a role, or `"all"`.
- Dates are stored as `yyyy-MM-dd` strings or ISO timestamps. Day-level comparisons (`due < today`) are lexical on purpose.

## 5. Consent

Consent is data, and its meaning is **derived at read time**.

```mermaid
stateDiagram-v2
  [*] --> requested: requestConsent()
  requested --> active: respondConsent(approve), sets expiresAt
  requested --> declined: respondConsent(decline)
  active --> revoked: revokeConsent()
  active --> expired: derived when expiresAt is before today
  declined --> [*]
  revoked --> [*]
  expired --> [*]
```

| Function | Behaviour |
| --- | --- |
| `requestConsent` | Needs at least one scope. If an open request already exists for that patient and clinic, returns it instead of creating a duplicate. Notifies the patient |
| `respondConsent(id, approve, days = 30)` | Only valid while `requested`, so a decision cannot be applied twice. Approval sets `expiresAt = today + days`. Also appends a referral event and closes the patient's "approve sharing" care task |
| `revokeConsent` | Only valid while `active` |
| `consentState(c, day)` | Returns `expired` when an `active` consent has `expiresAt < day`. **No timer or job flips the status** |
| `activeConsent(consents, patientId, clinicId, scope, day)` | The single question every screen asks: is there an `active` grant covering this scope for this clinic today? |

Scopes are `history`, `prescriptions`, `labs`.

### Access decisions

| Situation | Result |
| --- | --- |
| Scan a passport, patient left emergency switch on | Emergency card only (name, age, blood group, allergies) |
| Scan a passport, switch off, no consent | Locked, with *Ask the patient to approve* |
| Active consent for the clinic and scope | Full record for those scopes |
| Consent expired or revoked | Same as no consent |
| Admin | Referral status only |
| Reception | Reminders and statuses, never notes |

`recordAccess()` appends to `accessLog` with `via` of `QR scan`, `Patient consent` or `Emergency card`. In this prototype it is called from the passport scanner screen only.

## 6. Referral state machine

```mermaid
stateDiagram-v2
  [*] --> sent: createReferral()
  sent --> accepted: acceptReferral()
  sent --> rejected: rejectReferral(reason)
  accepted --> rejected: rejectReferral(reason)
  sent --> scheduled: scheduleReferral(date)
  accepted --> scheduled: scheduleReferral(date)
  scheduled --> consulted: recordConsultation(note, followUpDays)
  consulted --> completed: completeReferral()
  completed --> [*]
  rejected --> [*]
```

| Command | Allowed from | Guard | Side effects |
| --- | --- | --- | --- |
| `createReferral` | n/a | Signed-in **doctor**, linked to a clinic, target clinic is not their own, reason and summary non-empty | Reuses an active `history` consent or requests one (`history`, `prescriptions`, `labs`); adds a `referral` care task; notifies the patient and the receiving clinic's doctors |
| `acceptReferral` | `sent` | none | Notifies the patient |
| `rejectReferral` | `sent`, `accepted` | Reason required | Stores `rejectReason`; adds a "Choose another specialist" task; notifies patient and referring doctor |
| `scheduleReferral` | `accepted`, `sent` | Date is today or later | Adds an `appointment` care task; notifies the patient |
| `recordConsultation` | `scheduled` | Outcome note required | Adds a `follow-up` task when `followUpDays > 0`; marks the appointment task done; notifies patient and referring doctor |
| `completeReferral` | `consulted` | none | Appends the final event |

Every transition appends a `ReferralEvent { status, at, by, note }` and an activity-log entry.

**Observed behaviour worth knowing:** the guard on `scheduleReferral` accepts `sent` as well as `accepted`, so a receiving clinic can book without a separate accept step. The user-facing error text says to accept first. If strict ordering is wanted, remove `"sent"` from that guard and add a test.

**Content gate.** A receiving clinic can read `Referral.summary` only when `activeConsent(..., toClinicId, "history")` exists. This is checked in the referral screen (`canReadSummary`), not inside the service.

## 7. CareLoop and reminders

- `taskIsOverdue(t, day)` is true only for `status === "scheduled"` and `due < day`. Done and missed tasks never count.
- Tasks are created by commands (referral, appointment, follow-up) or manually through `addCareTask`.
- `runReminders()` is a **sweep**, because a browser demo has no server clock. It runs when the shell mounts, every 30 minutes, and from the admin *Send due reminders now* button. Each reminder has a **deterministic id** (`rem-fu-<consultationId>`, `rem-apt-<appointmentId>`), and ids already present are skipped, so the sweep is idempotent.
- Reminders are in-app notifications. **No SMS is sent.**

## 8. Medicine Finder

A stock line is a claim with an age, not a fact.

- `isFresh(line)` is true when `hoursSince(updatedAt) < 24` (`FRESH_HOURS`). Otherwise the UI shows **Unverified, call to confirm**.
- `updateStockListing` upserts a line and stamps `updatedAt`; `verifyPharmacy` re-stamps every line for one pharmacy.
- `submitMedRequest` rejects an unknown medicine and a duplicate open request for the same patient, medicine and pharmacy. `answerMedRequest` works once per request and requires a reply text.
- No substitution advice is given anywhere.

## 9. Authentication, authorization and routing

| Aspect | Implementation | Limit |
| --- | --- | --- |
| Sign-in | **Patient:** phone lookup (`findPatientByPhone`). **Doctor:** phone or BMDC number (`findDoctorByPhoneOrBmdc`). **Quick role demo:** picks a seeded user. Each writes `{ role, userId }` to the session | Demo only: no password, OTP or email check |
| Self-registration | `selfRegisterPatient` and `selfRegisterDoctor` create a record through `crud.create`. Phones match on their last 10 digits | A new doctor has no clinic link, so cannot create referrals until linked |
| BMDC number | Stored upper-cased on `HDoctor.bmdcNumber`; must be non-empty and unique | **Not verified** against any registry. The login page metadata says "BMDC-verified", which overstates this |
| Route guard | `HospitalShell` redirects to `/login` without a session and to the role's home when `session.role` differs from the first path segment | Client-side |
| Navigation | `hospitalNav: Record<Role, HNavItem[]>` in `lib/hospital-nav.ts`; reception items carry an optional `perm` | Navigation hiding is UX, not security |
| Reception capabilities | `permissions.ts`: `can()`, `requirePermission()`; admins always allowed; switches for billing, lab, pharmacy, registration, appointments | Default-on for legacy data |
| Command guards | Services call `requirePermission` / `requireAppointmentManager` / `requireLabAccess` and throw `BookingError` | Same trust boundary as the UI |

## 10. Rendering and the server

- Every role route sets `ssr: false`, because the data source is `localStorage`. The server renders only the document shell.
- `src/server.ts` is the Nitro entry. It wraps the TanStack handler, and because h3 turns in-handler throws into a JSON 500 (`{"unhandled":true,"message":"HTTPError"}`), it detects that body and returns a rendered HTML error page instead.
- `src/start.ts` registers an error middleware and keeps the CSRF middleware for server functions (defining the file opts out of the default, so it is re-added explicitly).
- `__root.tsx` adds `preconnect` and a stylesheet link to Google Fonts for **Inter** (body) and **Plus Jakarta Sans** (headings). This is the app's only third-party network request. Offline, the font stacks fall back to `ui-sans-serif` and system fonts. Noto Sans Bengali is bundled via Fontsource.
- There is no API. The Node server is a static host with a safe error page.

## 11. Internationalisation and accessibility

- `t("English text")` returns the Bangla string when one exists and falls back to the English text, so an untranslated screen never breaks. Language persists in `saathi.lang.v1` and sets `<html lang>`.
- `BanglaDigits` converts the digits of **rendered text nodes** to Bangla numerals (and back) with a DOM walker. Data, inputs, CSV and printouts are untouched, and any element can opt out with `data-no-bn`. Bangla text uses Noto Sans Bengali (`--font-bn`).
- Large text mode is a global toggle persisted in `localStorage` under `saathi-large-text`.
- Status is conveyed with text and badges, never color alone. Tokens are OKLCH in light and dark themes.

## 12. Landing page and onboarding

`routes/index.tsx` (about 800 lines) is the public entry and a self-contained demo surface. It sets `ssr: false` like every other route.

| Section | What it is |
| --- | --- |
| Live product walkthrough | `LiveWalkthroughPlayer`: four scenes (Why, How, Connected, Who benefits) that advance every 3.6 s, with Play and Pause. Auto-advance is skipped when `prefers-reduced-motion` is set |
| Product sandbox | Four tabs (Care Passport, Privacy & Consent, Referral Loop, Medicine Finder) with static sample UI. It does **not** call the services or touch the store |
| Patient journey, privacy, roles | Static explainer sections and role shortcuts |
| Clinic ROI estimator | A slider from 10 to 150 patients per day. See the note below |
| Business model | Monthly and yearly toggle: pharmacy BDT 700 / 7,000, independent clinic BDT 1,200 / 12,000, multi-branch *Custom*, patients free (yearly is ten months of monthly) |

**ROI estimator model.** All inputs are hard-coded planning assumptions, not measurements: 26 working days per month, 8% of monthly patients avoid a repeat test, BDT 850 saved per avoided test, and 12% of patients retained in follow-up. The copy labels it an illustrative planning model. It is separate from the in-app **Healthcare Impact** screen, which says *Not measured yet* where no data exists.

`routes/login.tsx` renders `PatientAuthCard` (patient and doctor sign-in and registration) next to the **Quick role demo** shortcuts.

## 13. Theme

`useSaathiTheme(defaultTheme)` in `lib/theme.ts` returns `{ theme, toggleTheme }`.

- The choice is stored in `localStorage` under `saathi.dashboard-theme` and shared by the landing page and the dashboard, so it carries across navigation. Both default to `light`.
- On mount it reads the saved value (falling back to the default) and toggles the `dark` class on `<html>`. The landing page and `HospitalShell` also put `dark` on their own wrapper element.
- Tokens are OKLCH variables in `styles.css`. The palette is clinical teal in both themes.
- `UserAvatar` renders deterministic initials (a hash of the name picks one of five soft tones) in lists, the passport and the role home.

## 14. Appointment analytics

`reports-pages.tsx` builds `PeakCharts` from appointments through `buildTimeAnalytics`: cancelled, rejected and rescheduled items are excluded; hours are bucketed Morning (before 12), Afternoon (12 to 16) and Evening (16 onward); days are counted by weekday from the local date. It renders two Recharts bar charts, **Peak booking hours** and **Busiest days of week**, on the admin and reception reports and on a doctor's **My Statistics**.

## Security posture

| Area | Prototype today | Needed before real data |
| --- | --- | --- |
| Authentication | Phone-only sign-in and role shortcuts | Real auth, sessions, MFA for staff, OTP for patients |
| Doctor identity | BMDC number accepted as free text | Verify against the BMDC register before enabling clinical access |
| Third-party requests | Google Fonts at page load | Self-host the fonts so no visitor data leaves the app |
| Storage | Browser `localStorage`, fictional data | Encrypted database, backups |
| Consent | Enforced in client code and view logic | Enforced server-side on every request, plus database row-level security |
| Audit | `accessLog` in the store, written by the scanner screen only | Append-only, tamper-evident server log |
| Passport ID | Derived from the patient id for demo stability | Random opaque id with a check digit |
| QR | Carries only the passport id | Same, plus rate-limited lookups |
| Compliance | Not assessed | Confirm Bangladesh health-data and privacy obligations |

Because every rule runs in the user's own browser, **a user can read and edit all data through DevTools**. That is acceptable for a labelled demo with fictional data, and it is the central reason the target design moves the policy decision server-side.

## Evolution path to a real backend

The service functions were written so that each can become a request handler:

| Prototype | Target (`ARCHITECTURE-TARGET.md`) |
| --- | --- |
| Command function (`createReferral`) | API endpoint behind a policy enforcement point |
| `activeConsent` / `consentState` | A pure `decide(request, grants, now)` function, same inputs, plus row-level security |
| `BookingError` | Typed 4xx errors, 409 for illegal state transitions |
| `mutate()` with several collections | One database transaction plus an outbox for notifications |
| `runReminders()` sweep | Scheduler plus SMS worker, same deterministic ids as idempotency keys |
| `accessLog` | Hash-chained append-only audit table |
| `network.test.ts` | Carried over as the behavioural contract |
