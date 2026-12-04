# Saathi product notes

**Idea:** not a hospital management system, but a connected healthcare ecosystem. One patient identity connects clinics, specialists, laboratories and pharmacies.

## One journey, one identity (patient id → Care Passport id)

Register → Care Passport → clinic visit → doctor reviews history → referral → patient chooses specialist → patient-approved sharing → consultation → reports and notes added → CareLoop follow-up → reminders → journey tracked to completion. The *My care journey* panel on the patient dashboard is computed from the same data, so it moves as other roles act.

## Modules and where they live

| Module | Patient | Doctor | Reception | Admin | Pharmacist |
|---|---|---|---|---|---|
| Care Passport | My Care Passport, Privacy & Permissions | Care Passport Scanner | — | — | — |
| Referral Network | My Referrals (+ connected specialists) | Referral Management, Specialist Network | — | Clinic Network, Referral Analytics | — |
| CareLoop | My CareLoop | CareLoop | CareLoop | CareLoop Management | — |
| Medicine Finder | Medicine Finder | — | — | Medicine Network | Availability, Patient Requests, Stock Updates |
| Impact | — | — | — | Healthcare Impact, Plans & Pricing | — |

Existing screens (appointments, queue, billing, lab, prescriptions, profile) are kept. Navigation shows only what each role may use.

## Privacy rules built into the prototype

- The QR holds only the passport id.
- Staff who scan see the **emergency card** only if the patient left that switch on.
- The full record opens only through an active, unexpired permission for that clinic, limited to the scopes the patient allowed (history, prescriptions, labs).
- Requests, approvals, withdrawals and every access are listed under Privacy & Permissions.
- Administrators see referral status but not clinical summaries. Reception sees reminders, not notes.
- Clinical content is hidden from a receiving clinic until the patient approves.
- *Patient Medical History* (doctor) is the clinic's own internal record, kept from the earlier app. The consented, cross-clinic view is the Scanner.

## Honesty rules

- Medicine lines are "confirmed" only if updated within 24 hours; otherwise **Unverified, call to confirm**. No substitution advice.
- Impact numbers are computed from sample records. Waiting time and duplicate tests avoided are shown as **Not measured yet**. The weekly trend chart is labelled **Illustrative**.
- Pricing shows only the pilot planning assumptions from the pitch deck (clinic BDT 1,200/month, pharmacy BDT 700/month), labelled "Pilot assumption, not validated". Other tiers show "to be validated".
- Voice input and QR scanning are simulated and labelled.

## Data model (frontend only)

`clinics`, `consents`, `accessLog`, `passportPrefs`, `referrals` (with event history), `careTasks`, `pharmacies`, `stockListings`, `medRequests` — added to the existing store and keyed by `patientId`.


See also: [`ARCHITECTURE.md`](ARCHITECTURE.md) for how it is built and [`FEATURES.md`](FEATURES.md) for every feature.
