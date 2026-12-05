# Service API

Saathi has **no HTTP API**. The public interface of the application is the in-process domain layer in `src/services/hospital/`. Screens call these functions; they validate, then write through `mutate()`. This page is the contract a future backend must honour (see [architecture: evolution path](system-design.md#evolution-path-to-a-real-backend)).

## Conventions

| Topic | Rule |
| --- | --- |
| Commands | Functions that change state. They validate first and throw `BookingError` before any write |
| Queries | Pure helpers taking state as an argument (`activeConsent(consents, …)`) or selectors via `useHospital` |
| Errors | `BookingError extends Error`; the message is user-safe and shown as a toast (`errMsg`) |
| Writes | One `mutate()` per command, replacing the touched collections together |
| Caller identity | Read from `getSession()`; there is no token |
| Ids | `uid(prefix)` gives `PREFIX-XXXXXX`; referrals are sequential `REF-001` |
| Time | `yyyy-MM-dd` for days, ISO strings for instants |
| Side effects | Notifications and an activity-log entry are created inside the same `mutate()` |

```ts
try {
  const ref = createReferral({ patientId, toClinicId, toSpecialty, reason, urgency, summary });
} catch (e) {
  toast.error(errMsg(e)); // BookingError message
}
```

## Identity and consent (`network.ts`)

| Function | Returns | Preconditions and behaviour |
| --- | --- | --- |
| `passportId(patientId)` | `string` | Deterministic `SCP-<digits>-<2 letters>` |
| `patientByPassport(patients, code)` | `HPatient \| undefined` | Trims, upper-cases, strips `saathi://passport/`; matches a passport id or a patient id |
| `requestConsent({ patientId, clinicId, requestedBy, scopes, purpose, referralId? })` | `Consent` | Needs 1+ scope; returns an existing `requested` consent for the same patient and clinic |
| `respondConsent(id, approve, days = 30)` | `void` | Only while `requested`; sets `expiresAt` on approval; updates the linked referral and care task |
| `revokeConsent(id)` | `void` | Only while `active` |
| `consentState(c, day?)` | `ConsentStatus` | Derives `expired` from `expiresAt` |
| `activeConsent(consents, patientId, clinicId, scope, day?)` | `Consent \| undefined` | The access question |
| `setEmergencyQr(patientId, on)` / `emergencyQrOn(state, patientId)` | `void` / `boolean` | Default is **on** when no preference exists |
| `recordAccess({ patientId, clinicId, actor, action, via })` | `void` | Appends to `accessLog`; `via` is `QR scan`, `Patient consent` or `Emergency card` |
| `clinicOfDoctor(clinics, doctorId)` / `clinicName(clinics, id)` | `Clinic \| undefined` / `string` | Lookup helpers |

## Referrals (`network.ts`)

| Function | From status | Throws when |
| --- | --- | --- |
| `createReferral(input)` | n/a | Not a doctor; doctor has no clinic; target is own clinic; empty reason or summary |
| `acceptReferral(id)` | `sent` | Any other status |
| `rejectReferral(id, reason)` | `sent`, `accepted` | Other status; empty reason |
| `scheduleReferral(id, date)` | `accepted`, `sent` | Other status; empty or past date |
| `recordConsultation(id, note, followUpDays)` | `scheduled` | Other status; empty note |
| `completeReferral(id)` | `consulted` | Other status |

`createReferral` returns the `Referral`. All transitions append a `ReferralEvent`. `REFERRAL_LABEL` maps statuses to display text.

## CareLoop (`network.ts`)

| Function | Notes |
| --- | --- |
| `addCareTask({ patientId, kind, title, detail?, due, owner? })` | Needs a title and a due date; notifies the patient. `kind`: `follow-up`, `medication`, `lab-report`, `referral`, `appointment` |
| `setCareTaskStatus(id, status)` | `scheduled`, `done` or `missed` |
| `taskIsOverdue(task, day?)` | `scheduled` and past due only |
| `sendReminder(patientId, title, body)` | In-app notification only; **no SMS** |

## Medicine Finder (`network.ts`)

| Function | Notes |
| --- | --- |
| `isFresh(listing, nowMs?)`, `hoursSince`, `agoLabel` | 24-hour freshness rule (internal `FRESH_HOURS` constant) |
| `updateStockListing(pharmacyId, medicineId, status)` | Upsert; stamps `updatedAt`. Status: `in-stock`, `low`, `out` |
| `verifyPharmacy(pharmacyId)` | Re-stamps every line of one pharmacy |
| `submitMedRequest({ patientId, medicineId, pharmacyId, note })` | Unknown medicine or duplicate open request throws |
| `answerMedRequest(id, answerStatus, response)` | Open requests only; reply text required |

## Clinic workflow services

| Service | Methods |
| --- | --- |
| `appointmentService` | `book`, `confirm(id, serial?)`, `reject`, `cancel`, `requestReschedule(id, date)`, `reschedule(id, date, serial?)`, `checkIn`, `setStatus`, `changeSerial`, `callNext(doctorId, date)` |
| `clinicalService` | `saveConsultation`, `complete`, `createDraft`, `updateDraft`, `discardDraft`, `finalize`, `amend`, `orderTest`, `addComment` |
| `billingService` | `addLine`, `moveInvoice`, `voidIfUnpaid`, `addManualCharge`, `recordPayment(invoiceId, amount, method)` |
| `labService` | `advance(id, resultText?)` moves an order along `LAB_FLOW` |
| `pharmacyService` | `dispense(rxId, qtys)`, `restock(medicineId, qty)` |
| `staffService` | `updateDoctor`, `setDoctorActive`, `updateOwnProfile` |
| accounts | `findPatientByPhone` (matches last 10 digits), `selfRegisterPatient`, `registerPatientByStaff`, `findDoctorByPhoneOrBmdc`, `selfRegisterDoctor` |
| `runReminders(today?)` | Returns the number of new reminders; idempotent by id |

Appointment rules visible in the code: patients may book only for themselves and not as walk-ins; the date cannot be in the past; the doctor must be active, work that weekday and have serials left; only `pending` requests can be confirmed; a serial must be within `maxSerials` and unused.

## Permissions (`permissions.ts`)

```ts
type Permission = "canManageBilling" | "canUploadLabReports" | "canManagePharmacy"
                | "canRegisterPatients" | "canManageAppointments";
can(p)                      // admin: always; reception: per switch; others: false
requirePermission(p, what)  // throws BookingError "You do not have permission to <what>."
requireAppointmentManager(allowDoctor?)
requireLabAccess()
requirePharmacyAccess()
```

Reception switches default to **on** when absent from older saved data, except where the seed sets them explicitly.

## Accounts (`accounts.ts`)

Demo accounts: there are no passwords.

```ts
interface NewPatient { name; phone; age: number; gender; bloodGroup; email; address? }
interface NewDoctor  { name; phone; bmdcNumber; departmentId; qualification; email? }
```

| Function | Behaviour |
| --- | --- |
| `findPatientByPhone(phone)` | Active patient whose phone matches on the last 10 digits; needs at least 7 digits |
| `selfRegisterPatient(input)` | Throws if the name is empty, the phone has fewer than 7 digits, or the phone already exists |
| `registerPatientByStaff(input)` | Same, and needs the reception `canRegisterPatients` switch |
| `findDoctorByPhoneOrBmdc(query)` | Active doctor matched by phone tail or exact BMDC number (case-insensitive) |
| `selfRegisterDoctor(input)` | Throws if the name or BMDC number is empty, the phone is short, or the phone or BMDC number already exists. Prefixes the name with `Dr.`, upper-cases the BMDC number, defaults the department to the first, qualification to `MBBS`, fee to BDT 800, working days to indexes 0 to 4 (Sunday to Thursday, from `getDay()`), 09:00 to 17:00 and 20 serials |

A self-registered doctor has no clinic link, so `createReferral` rejects them until the doctor is added to a clinic's `doctorIds`. The BMDC number is **not verified**.

## Theme hook (`lib/theme.ts`)

`useSaathiTheme(defaultTheme: "light" | "dark")` returns `{ theme, toggleTheme }`, persists to `saathi.dashboard-theme` and toggles the `dark` class on `<html>`.

## Store API (`store.ts`)

| Export | Purpose |
| --- | --- |
| `useHospital(selector)` / `getHospital()` | Reactive and imperative state reads |
| `mutate(fn)` | Apply a patch, persist, notify |
| `crud.create / update / setActive` | Generic admin CRUD with soft delete |
| `useSession`, `getSession`, `setSession`, `defaultUserFor`, `userLabel` | Session and role switching |
| `logActivity(action, entity, id, detail)` | Builds an activity `LogEntry` |
| `hydrateHospital()`, `resetHospitalData()` | Lifecycle |
