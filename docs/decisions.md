# Technical decisions

Each entry gives the context, the choice, and what it costs. Alternatives are listed as not chosen; they are options considered against the code as it stands, not a history of past debates.

## 1. A frontend-only prototype with an in-browser store

**Context.** Round 1 needs a clickable demonstration of a multi-role network, in days, hosted as a static link.
**Decision.** One shared state tree in `localStorage`, read with `useSyncExternalStore`, written only through `mutate()`.
**Gain.** An action by one role instantly appears for another, which is the whole story of the product. Zero infrastructure.
**Cost.** No real multi-user sync, no security boundary: all data is editable in DevTools. This is why every claim in the UI is labelled *Prototype* or *Sample data*.
**Not chosen.** Redux or Zustand (extra dependency for one object); a mock API layer (more moving parts without a real server behind it).

## 2. Business rules as plain functions in `services/`

**Decision.** Consent, referral transitions, CareLoop and freshness are functions that validate and throw `BookingError`, with no React in them.
**Gain.** Unit-testable without rendering (`network.test.ts` runs the full referral journey). Each function maps one-to-one to a future endpoint, so the tests become the behavioural contract.
**Cost.** Rules that gate *display* (for example who may read a referral summary) still live in screens, so they are not covered by the service tests.

## 3. Consent is data; its meaning is derived

**Decision.** `consentState()` computes `expired` from `expiresAt` at read time. Nothing flips a status on a timer.
**Gain.** No background job, no stale `active` row, and the logic is a pure function that is easy to test with an injected day.
**Cost.** Every reader must go through `consentState` or `activeConsent`; reading `status` directly would miss expiry.

## 4. Referral as an explicit, guarded state machine

**Decision.** Each transition is its own command with a precondition on the current status, and appends a `ReferralEvent`.
**Gain.** Illegal moves fail loudly; the event list is a readable history for the patient timeline.
**Cost / open point.** `scheduleReferral` also accepts `sent`, which lets a clinic skip *accept*. Tighten the guard if strict ordering is a product requirement.

## 5. Honest data: freshness and labelling

**Decision.** A stock line is confirmed only if updated in the last 24 hours; otherwise *Unverified, call to confirm*. Unmeasured impact numbers say *Not measured yet*; illustrative charts say *Illustrative*.
**Why.** In a health context a confident wrong answer (medicine "in stock") is worse than an honest unknown. The rule is encoded once (`isFresh`) so no screen can forget it.

## 6. Passport id derived from the patient id (for now)

**Decision.** `passportId()` is a deterministic function of the patient id with a two-letter check.
**Gain.** Stable QR codes across resets, which a demo needs.
**Cost.** Anyone who knows the patient id can compute the passport id. The target design uses a random opaque id, and the QR still carries only that id.

## 7. Soft delete and append-only history

**Decision.** Admin removal sets `active = false`; referral history and the activity log only grow.
**Gain.** Nothing a clinician relied on disappears. Matches how real health records are treated.
**Cost.** Lists must filter on `active`.

## 8. Saved state merged over a fresh seed

**Decision.** `{ ...buildHospitalSeed(), ...saved }` on hydrate.
**Gain.** A newly added collection shows up with seed data instead of crashing on a browser holding older data.
**Cost.** A removed or renamed field lingers in old saved state; **Reset demo** is the escape hatch. New fields should be optional or defaulted.

## 9. Client-only routes behind an SSR shell

**Decision.** TanStack Start with Nitro, but every role route sets `ssr: false`; `server.ts` converts h3's swallowed 500 into a real HTML error page, and `start.ts` keeps CSRF middleware.
**Why.** The data source is `localStorage`, which does not exist on the server, so server rendering would only produce a mismatch. Keeping Start means the move to server functions and a real API needs no framework change.
**Cost.** No server-rendered content for crawlers on role pages (irrelevant for an authenticated app).

## 10. Role navigation as data

**Decision.** `hospitalNav: Record<Role, HNavItem[]>`, with optional `perm` for reception items and a `group` for sidebar headings.
**Gain.** One place to see and test what each role can reach; the route-matching test mirrors it.
**Cost.** Hiding a link is not authorization. Route guards in `HospitalShell` and `require*` in services help, but all of it is client-side.

## 11. A minimal i18n with English as the key

**Decision.** `t("English text")` returns Bangla if present, else the same English. A DOM walker converts digits.
**Gain.** No library, no key bookkeeping, and an untranslated screen never breaks. Bangla can be added screen by screen.
**Cost.** Changing an English sentence silently orphans its translation, and translation coverage is partial (headings, actions, statuses). A native-speaker review is still needed.

## 12. Strict TypeScript

**Decision.** `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`.
**Gain.** Index access and optional fields cannot be assumed present; whole classes of undefined bugs are caught at compile time.
**Cost.** Verbose optional typing (`field?: T | undefined`) and non-null assertions in tests.

## 13. Idempotent reminders by deterministic id

**Decision.** `runReminders()` builds ids like `rem-fu-<consultationId>` and skips ids already present.
**Why.** With no server clock, the sweep runs on app open and every 30 minutes; deterministic ids make repeated runs safe. The same ids become idempotency keys for a real scheduler.

## 14. One theme key shared by the landing page and the dashboard

**Decision.** `useSaathiTheme` stores one value in `saathi.dashboard-theme`; both surfaces default to light.
**Gain.** Switching to dark on the landing page carries into the app, and the hook is small enough to test in isolation (`theme.test.tsx`).
**Cost.** Two places (the `<html>` class and a wrapper class) must stay in sync, and **Reset demo** deliberately does not reset the theme.

## 15. Phone-only demo accounts

**Decision.** Patients sign in with a phone number; doctors with a phone or BMDC number. Registration creates a record through the same `crud.create` path as admin CRUD. Phones match on their last 10 digits.
**Gain.** A visitor can create an identity in seconds, which suits a judged demo, and the Care Passport works for the new patient immediately.
**Cost.** Anyone who knows a phone number can sign in as that person, and a BMDC number is accepted without verification. A new doctor also has no clinic link, so cannot refer. Both are acceptable only because every record is fictional; the target design needs real authentication and registry verification.

## 16. A landing page that doubles as a product demo

**Decision.** The public page contains an auto-playing walkthrough, a sandbox and an ROI estimator, all driven by local component state rather than the store.
**Gain.** A reviewer understands the product before signing in, and the sandbox can never corrupt demo data.
**Cost.** The sandbox and the ROI figures are separate from the real domain logic, so they can drift from it. The ROI estimator uses fixed assumptions and must stay labelled as illustrative, consistent with the *Not measured yet* rule used elsewhere.

## 17. Web fonts from a CDN

**Decision.** Inter and Plus Jakarta Sans are requested from Google Fonts; Noto Sans Bengali stays bundled.
**Gain.** No font files to ship for the two Latin families, and fast iteration on the new teal design.
**Cost.** A third-party request on every first load, no offline fidelity, and an inconsistency with the privacy-first story. See [testing: known issues](testing.md#4-third-party-font-request).
