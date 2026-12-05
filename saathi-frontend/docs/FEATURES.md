# Saathi feature list

Everything below is **built in the Round 1 prototype** unless marked *Planned*. All data is fictional sample data stored in the browser. Simulated parts are labelled **Prototype** or **Sample data** in the UI.

## Connected-care network (the core idea)

| Feature | What it does | Who uses it |
| --- | --- | --- |
| **Care Passport** | Portable patient identity with QR code, emergency card and care timeline. The QR holds only a passport ID | Patient |
| **Care Passport Scanner** | Look up a patient by passport. Shows the emergency card if allowed; a locked record offers *Ask the patient to approve* | Doctor |
| **Privacy & Permissions** | Approve, time-limit or withdraw access per clinic and per scope (history, prescriptions, labs). Emergency-card-via-QR switch. Full access history | Patient |
| **Referral Network** | Doctor refers to a specialist. Patient approves sharing, specialist accepts, books, consults and sends a summary back. Timeline updates | Patient, Doctor |
| **Specialist Network** | Directory of connected clinics and specialists in Chattogram areas | Doctor, Patient |
| **CareLoop** | Overdue or missed follow-ups, reminders, mark done, schedule a reminder | Patient, Doctor, Reception, Admin |
| **Medicine Finder** | Search which pharmacies likely have a medicine. Lines older than 24 h show **Unverified, call to confirm**. *Ask pharmacy* sends a request | Patient |
| **Pharmacist network tools** | Medicine Availability, Patient Requests (reply), Stock Updates with freshness | Pharmacist |
| **Admin network views** | Clinic Network, Referral Analytics (status only, no clinical notes), CareLoop Management, Medicine Network | Admin |
| **Healthcare Impact** | Metrics calculated from sample records. Unmeasured figures show **Not measured yet**; the trend chart is labelled **Illustrative** | Admin |
| **Plans & Pricing** | Four subscription tiers. Shows the pilot planning assumptions: clinic BDT 1,200/month, pharmacy BDT 700/month; other tiers *to be validated* | Admin |

## Clinic workflow layer (day-to-day screens the network connects)

| Area | Features |
| --- | --- |
| Appointments | Requests, booking, check-in, OPD queue and waiting queue, calendar, doctor schedules, serial spreading across visiting hours |
| Clinical | Consultation page, prescriptions, lab orders, patient medical history (clinic's own internal record), follow-up management |
| Lab | Lab orders, processing, report upload, lab test catalogue |
| Pharmacy | Medicine catalogue, inventory, dispensing prescriptions |
| Billing | Invoices, payments, balances, patient bills |
| Reports | Admin and reception reports, doctor statistics |
| Admin | Doctors, patients, receptionists, lab technicians, pharmacists, departments, notifications, activity log, settings |
| Notifications | Per-role notification centre |

## Roles

| Role | Sees |
| --- | --- |
| Patient | Dashboard with *My care journey*, Find Doctors, appointments, prescriptions, lab reports, history, bills, Care Passport, referrals, CareLoop, Medicine Finder, Privacy & Permissions |
| Doctor | Appointments, queue, records, prescriptions, lab orders, follow-ups, Scanner, Referral Management, Specialist Network, CareLoop |
| Reception | Requests, appointments, calendar, registration, queue, schedules, billing, reports, CareLoop. Lab and pharmacy only if the admin switches them on |
| Lab | Dashboard, lab orders |
| Pharmacist | Inventory, availability, patient requests, stock updates |
| Admin | Everything operational plus the Care network group |

## Accessibility and UX

- English and বাংলা UI (Bangla digits supported), Large text mode, light and dark tokens
- Floating Saathi Care Guide with bilingual sample questions and prepared frontend replies (no AI or backend)
- Role-based navigation: each role sees only what it may use
- Print and download helpers for clinical documents
- 5-minute demo guide in the app and in the README
- **Reset demo** restores sample data

## Planned (not built; Dec 11–20 build window)

| Feature | Notes |
| --- | --- |
| Bangla + English document OCR | Main AI feature: paper prescriptions and reports become structured Care Passport entries; staff confirm every field |
| Bangla clinical information extraction | Suggestions with source text highlighted |
| Medicine demand forecasting | For pharmacies; the pharmacist decides |
| Appointment no-show prediction | Only prioritises reminders; never refuses care |
| Consent-only history summaries | For authorised doctors; every sentence links to its source |
| Real backend, database, auth, audit log | Server-side consent engine |
| SMS reminders | Replaces simulated reminders |

See [`AI-ROADMAP.md`](AI-ROADMAP.md) and [`ARCHITECTURE.md`](ARCHITECTURE.md).
