# Aethermind — Round 1 Static Frontend Mockup

> **Hackathon rule 5.3 compliance:** this repository contains a **static frontend UI mockup only**
> (allowed Nov 25 – Dec 5, 2026). It has **no backend, no database, no API integration and no AI/ML code**.
> All data is hard-coded sample data; the AI screens have been removed entirely.
> Real backend, database, API and AI work starts only after **Dec 11, 2026, 12:00 PM**.

# Saathi Hospital Demo — Step-by-Step Plan

One hospital app, four roles (Admin, Reception, Doctor, Patient), all reading and writing the **same shared data**.
Frontend only. All data is hard-coded sample data held in memory. No backend, no database.

Limitation: it works in one browser only. It does not sync across devices and has no real security.
Medicine names are demo data. Doctors enter and approve real treatment decisions.

---



---

## STEP 1 — Foundation 

**What it does**
- Shared store for all roles, in-memory sample data (`services/hospital/store.ts`).
- Types for the whole system (`types/hospital.ts`).
- Seed data: 5 departments, 6 doctors, 5 patients, 2 receptionists, medicines, lab tests, sample appointments.
- Login page with "Enter as Admin / Receptionist / Doctor / Patient".
- Top-bar role and user switcher, Reset demo, Sign out.
- Role-based sidebar.
- Admin CRUD for Doctors, Patients, Receptionists, Departments, Medicines and Lab Tests. Records are deactivated, not deleted.
- Admin Activity Log (who did what, and when).

**How to check**
- [ ] `/login` shows 4 role buttons.
- [ ] Admin → Doctors → Add doctor. It appears in the list and in the Activity Log.
- [ ] Deactivate a doctor. The row fades and the status shows Inactive.
- [ ] Switch role to Patient. The sidebar changes.
- [ ] Refresh the page. Your changes are still there.
- [ ] Reset demo restores the sample data.

---

## STEP 2 — Appointment system 

**What it does**
- Patient: Find Doctors (department filter, schedule, serials left) and Book a serial.
- A booking is saved as Pending with no serial. Reception, admin and the doctor are notified.
- Reception: Appointment Requests → Confirm (assign serial), Reject, Reschedule, Cancel, No-show.
- Reception: Patient Registration (search by ID, phone or name), Book for patient, Walk-in.
- Reception: OPD Queue & Check-in, Call next serial.
- Doctor: My Appointments (Today / Upcoming / Completed) and Waiting Queue.
- Patient: My Appointments cards with serial, queue position, Cancel and Request reschedule.
- Reception/Admin: Doctor Schedules (read-only).
- Status flow: Pending → Confirmed → Checked In → Waiting → In Consultation → Completed, plus Rejected, Cancelled, Rescheduled, No Show.

**How to check**
- [ ] Patient books a serial → status Pending, serial "—".
- [ ] Doctor sees it labelled Pending.
- [ ] Reception confirms → patient sees Confirmed with a serial and time.
- [ ] Reception → OPD Queue → Check in → patient card shows "N patients ahead".
- [ ] Call next → patient card shows "You are with the doctor now".
- [ ] Mark completed → shows under the Doctor's Completed tab.
- [ ] Patient requests reschedule → reception approves → old one shows Rescheduled, a new confirmed one appears.
- [ ] Admin → Appointments shows every booking.

---

## STEP 3 — Doctor workspace 

**Screens added (Doctor)**
- Patient Records (search, open one patient).
- Consultation (opens when the doctor calls the next patient).
- Prescriptions.
- Lab Orders.
- Reports.
- Follow-ups.

**What it does**
1. Patient record view with a full timeline: previous visits, prescriptions, lab reports, allergies, current medications and vitals.
2. Consultation form with:
   - Chief complaint, symptoms and duration, medical history, physical examination.
   - Vitals: blood pressure, temperature, pulse, oxygen saturation, weight.
   - Diagnosis, clinical notes, treatment plan, follow-up date.
3. Digital prescription builder:
   - Fields: Medicine, Strength, Dosage, Frequency, Duration, Instructions, Notes.
   - Add multiple medicines. Edit while in Draft. Finalize.
   - After finalizing it is locked. Changes are made by a tracked correction.
4. Lab and diagnostic orders:
   - Types: blood, urine, X-ray, ECG, ultrasound, CT, MRI, other.
   - Each order has test, reason, priority, date and status.
5. The doctor can view uploaded results and add a clinical comment.
6. Follow-up appointments are scheduled from the consultation.
7. "Call next" now opens the consultation workspace. The temporary "Mark completed" button is replaced by "Complete consultation".
8. Reception cannot open clinical notes. Admin can view.

**How to check**
- [ ] Call next → consultation opens with the patient's allergies and vitals.
- [ ] Save diagnosis and notes. Complete consultation → appointment becomes Completed.
- [ ] Add 2 medicines → Finalize → editing is locked.
- [ ] Order 2 lab tests → they appear under Lab Orders with status "Ordered".
- [ ] Patient record shows the new visit in its timeline.
- [ ] Reception cannot see clinical notes.

---

## STEP 4 — Patient portal

**Screens added (Patient)**
- Prescriptions.
- Lab Reports.
- Medical History (health timeline).
- Profile.

**What it does**
- View finalized prescriptions with doctor instructions and follow-up recommendations.
- View recommended medicines and lab tests.
- View or download lab reports. Patients see only their own.
- Chronological health timeline, for example:
  1. Appointment confirmed
  2. Consultation completed
  3. Prescription created
  4. Lab tests recommended
  5. Lab reports uploaded
  6. Follow-up recommended
- Follow-up recommendation with a "Book next appointment" button.
- Create or update profile: contact details, allergies, current medications.
- Notifications panel on the dashboard (appointment and report updates).

**How to check**
- [ ] After the doctor finalizes a prescription, the patient sees it.
- [ ] Draft prescriptions are NOT visible to the patient.
- [ ] Health timeline lists events in date order.
- [ ] Patient A cannot see Patient B's records. Switch user to confirm.
- [ ] Follow-up button opens booking with the same doctor.
- [ ] Profile edits show up in the Admin Patients list.

---

## STEP 5 — Hospital operations

**Screens added**
- Admin and Reception: Lab Management, Pharmacy, Billing, Notification Center.
- Admin: Reports, Settings.

**What it does**
- **Laboratory:** track Ordered → Sample collected → Processing → Report uploaded → Verified → Delivered. Reports are uploaded by Admin or Reception. The doctor and patient see the result when it is delivered.
- **Pharmacy:** prescribed medicines with stock, dispensing status and low-stock alerts. Stock drops when dispensed.
- **Billing:** consultation fee, lab and medicine bills. Payment status Unpaid / Partial / Paid, outstanding balance, payment records.
- **Notification center:** bell icon with unread count for appointment confirmations, schedule changes, report availability, payments and follow-up reminders. Admin can send announcements.
- **Reports (admin):** patient statistics, appointments, revenue, doctor performance, test activity. Reception sees operational views. Doctors see their own numbers.
- Permissions table from the spec is enforced across roles.

**How to check**
- [ ] Doctor orders a test → it appears in Lab Management → move it through each stage.
- [ ] Upload a report → patient and doctor are notified.
- [ ] Prescribe a medicine → Pharmacy shows it → dispense → stock decreases.
- [ ] Low-stock medicine shows an alert.
- [ ] An invoice is created for the visit → record a partial payment → balance is correct.
- [ ] Bell icon shows unread notifications for each role.
- [ ] Reports show real numbers from the shared data.

---

## STEP 6 — Printing and polish

**What it does**
- Printable prescription, lab report, appointment slip and payment receipt.
- Responsive layouts for phone and tablet.
- Empty states and loading states on every screen.
- Realistic demo data.
- Final end-to-end test of the full scenario.

**How to check (full scenario)**
- [ ] Register a patient
- [ ] Book a doctor's serial
- [ ] Reception confirms
- [ ] Check in
- [ ] Doctor consults
- [ ] Create a digital prescription
- [ ] Order lab tests
- [ ] Upload reports
- [ ] Patient views everything
- [ ] Doctor reviews reports and schedules follow-up

---


## Connected-ecosystem modules (static prototype)

Sample data and in-memory state only (`src/services/hospital/network.ts`). Switch roles from the login page or top bar to follow one patient journey:

| Module | Where |
|---|---|
| Care Passport, Privacy & Permissions, voice prototype | Patient: `/patient/passport`, `/patient/privacy`, `/patient/voice` |
| Care Passport Scanner (consent-gated) | Doctor: `/doctor/scanner` |
| Referral Network | Doctor/Reception `/…/referrals`, Doctor `/doctor/network`, Patient `/patient/referrals`, Admin `/admin/referrals` |
| CareLoop | Patient/Doctor/Reception/Admin `/…/careloop` |
| Medicine Finder | Patient `/patient/medicines`, Pharmacist `/pharmacist/availability` & `/pharmacist/requests`, Admin `/admin/medicine-network` |
| Impact Dashboard, Plans & Pricing | Admin `/admin/impact`, `/admin/pricing` |

Demo journey: Doctor scans a passport → Patient approves access → Doctor creates a referral → Specialist clinic accepts and schedules → referral completed → CareLoop adds a follow-up.
