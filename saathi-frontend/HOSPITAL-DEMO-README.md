# Saathi Hospital Demo (frontend only)

One hospital app with four role dashboards — Admin, Reception, Doctor, Patient — all reading and writing the
same shared data. No backend and no database: all data is hard-coded sample data held in memory (nothing is saved; a refresh restores it).

## Run
    npm install
    npm run dev          # open /login and choose a role

Top bar: switch role / user, notification bell, "Reset demo" (restores sample data), Sign out.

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
