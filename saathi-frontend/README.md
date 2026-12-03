# Saathi Hospital Demo (frontend only)

One hospital app with six role dashboards — Admin, Reception, Doctor, Patient, Lab Technician, Pharmacist — all
reading and writing the same shared data. No backend and no database: all data is hard-coded sample data held in memory (nothing is saved; a refresh restores it).
(The original single-clinic dashboard this project started from has been removed; its old docs are in docs/legacy-clinic.)

## Run
    npm install
    npm run dev          # open /login and choose a role
    npm test                          # unit + workflow tests (vitest)
The route file src/routeTree.gen.ts is generated automatically by `npm run dev` / `npm run build`.

Sign in: patients use their phone number or create an account (demo patient: +880 1800-000011).
Staff pick a role on the login page. Top bar: switch role / user, notification bell, "Reset demo", Sign out.

## Roles
- **Admin** – everything: doctors, patients, receptionists (with per-feature permission switches), lab technicians,
  pharmacists, departments, medicines, lab tests, appointments + calendar, billing (payments, extra charges/discounts),
  reports, announcements, activity log, settings.
- **Reception** – registration, requests, calendar, queue/check-in, change serial, billing, lab/pharmacy (if permitted).
- **Doctor** – dashboard, queue, consultations, prescriptions, lab orders, follow-ups, own profile.
- **Patient** – find doctors, book, appointments, prescriptions, lab reports, history, bills, profile.
- **Lab Technician** – lab orders through every stage, report upload.
- **Pharmacist** – dispense prescriptions, inventory and restock.

## Try the full scenario
1. Reception → Patient Registration → Register patient.
2. Patient (switch user) → Find Doctors → Book a serial  → status Pending.
3. Reception → Appointment Requests → Confirm (serial assigned) → patient sees it.
4. Reception → OPD Queue → Check in.
5. Doctor → Waiting Queue → Call next → consultation opens. Diagnosis, vitals, prescription (Finalize), lab order, follow-up date → Complete.
6. Reception/Admin → Laboratory → move the test to "Upload report". Pharmacy → Dispense. Billing → Take payment.
7. Patient → Prescriptions, Lab Reports, Medical History, Bills (Print buttons everywhere).
8. Doctor → Lab Orders → comment on the report. Follow-ups → Book follow-up.

## Printing
Prescription, lab report, appointment slip and receipt/invoice open the browser print dialog.
Choose "Save as PDF" there to get a file.

## Limits (by design)
Same-browser demo only: no multi-device sync, no real authentication, no production medical-data protection.
Medicine names are sample data; real treatment decisions belong to the doctor.
