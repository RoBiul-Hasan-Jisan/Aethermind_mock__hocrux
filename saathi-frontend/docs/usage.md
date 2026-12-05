# Usage guide

For people exploring or demonstrating the prototype. Assumes it is already running ([installation](installation.md)). Everything here is fictional sample data.

## How the demo works

- Start on the landing page (`/`). Scroll the **Live product walkthrough**, the **product sandbox** (static sample UI, it does not change data), the **clinic ROI estimator** and the business model. Choose **Login** to sign in, register, or use a **Quick role demo** shortcut. Each role opens its own dashboard.
- The top bar has two dropdowns, **role** and **user**, so you can switch people without signing out. Switching role redirects you to that role's home.
- **All roles share one data set in one browser.** An action as one role is visible to the others immediately, which is how you see a referral travel from doctor to patient to specialist.
- **Reset demo** (top bar) restores the seed at any time.
- **EN / বাংলা** switches language and digits. **Large text** enlarges type. The **theme** button toggles light and dark, and the choice is shared by the landing page and the dashboard. All three persist.
- **Demo guide** (top bar) jumps straight to a step of the walkthrough below.

### Who is who

The default user for each role, and the people you will meet in the walkthrough:

| Role | Default user | Also useful |
| --- | --- | --- |
| Patient | Demo Patient (`PT-1001`) | Ayesha Siddika (`PT-1002`), Karim Uddin (`PT-1003`) and eight more |
| Doctor | Dr. Farzana Rahman, Saathi Community Clinic | Dr. Sarah Ahmed (Port City Heart Centre, cardiology); Dr. Tahmina Akter (Chattogram Neuro & Spine Clinic) |
| Reception | Nusrat Sultana | Jamal Hossain |
| Lab | first lab technician | n/a |
| Pharmacist | Saathi Partner Pharmacy (Pahartali) | n/a |
| Admin | Admin | n/a |

Seeded situation: Demo Patient has a **pending Neurology request** (`CON-002`) and a Neurology referral in state `sent` (`REF-002`) to Dr. Tahmina Akter's clinic. A cardiology referral for Ayesha Siddika (`REF-005`) is waiting at Port City Heart Centre.

## Creating an account

Open **Login**. Accounts exist only in this browser and have **no password or OTP**.

| | Patient | Doctor |
| --- | --- | --- |
| Sign in | Phone number | Phone number **or** BMDC registration number |
| Register with | Name, phone, age, gender, blood group (email optional) | Name, phone, BMDC registration number, department, qualification (email optional) |
| Result | A new patient id is shown in a toast; open the Care Passport to see its `SCP-…` id | A new doctor, shown as `Dr. <name>`, fee BDT 800, working Sunday to Thursday, 09:00 to 17:00 |

Phones match on their last 10 digits, so `+880 1800-000011` and `01800000011` are the same number. The **BMDC number is not verified** against any registry; it only has to be present and unique.

A newly registered doctor is not linked to a clinic, so *New referral* will say **Your doctor profile is not linked to a clinic in the network**. Use one of the seeded doctors for the referral demo.

## 5-minute demo

1. **Patient → My Care Passport.** See the QR code (it encodes only the passport id, for example `SCP-1001-…`), the emergency card and the care timeline. **Paper Rx OCR (Preview)** opens a dialog with a sample prescription and a *Simulated extraction output*: there is no real OCR yet. Turn the emergency-card switch off and on later to see its effect on scanning.
2. **Patient → Privacy & Permissions.** The Neurology request is waiting. Choose how long to allow (**7, 30 or 90 days**, default 30) and **Approve**. Review the access history. A permission can be withdrawn here at any time.
3. **Doctor (Dr. Farzana Rahman) → Care Passport Scanner.** There is no camera: type a passport id (for example `SCP-1001-XX`) and press **Simulate scan**, or click one of the sample patients at the desk. With the emergency switch on you see the emergency card only. For a locked record choose **Ask the patient to approve**. Then open **Referral Management → New referral**, pick a patient, a clinic and a specialty, write a reason and a short summary, and send.
4. **Specialist.** Switch user to **Dr. Sarah Ahmed** (Port City Heart Centre) or **Dr. Tahmina Akter** (Neuro & Spine). Open Referral Management. **Accept** the referral, **book** a date, **record the consultation** with an outcome note and a follow-up interval, then **Send summary back & close**. Switch back to the patient: the timeline and notifications have updated.
5. **CareLoop (Reception or Doctor).** See overdue and missed items, send a reminder, or press **Done**. Reminders appear in the patient's notifications (in-app only, no SMS).
6. **Patient → Medicine Finder.** Search by medicine **or generic name**, optionally with the **Verified < 24h** filter. Lines last confirmed more than 24 hours ago say **Unverified, call to confirm**. Press **Ask pharmacy**. Then switch to **Pharmacist → Patient Requests**, answer it, and check **Stock Updates** to refresh a line's confirmation time.
7. **Admin.** Open **Reports** for the **Peak booking hours** and **Busiest days of week** charts (a doctor sees the same under **My Statistics**), then explore **Healthcare Impact**, **Referral Analytics**, **Clinic Network**, **Medicine Network** and **Plans & Pricing**. Note what admins cannot see: clinical notes.

## What each role can do

| Role | Main screens |
| --- | --- |
| Patient | Dashboard with *My care journey*, Find Doctors, appointments, prescriptions, lab reports, history, bills, Care Passport, Privacy & Permissions, My Referrals, My CareLoop, Medicine Finder |
| Doctor | Appointments, queue, consultation, prescriptions, lab orders, follow-ups, My Statistics, Care Passport Scanner, Referral Management, Specialist Network, CareLoop |
| Reception | Requests, appointments, calendar, registration, queue, schedules, reports, CareLoop. Billing, Laboratory and Pharmacy appear only when the admin has switched them on for that receptionist |
| Lab | Dashboard, lab orders (ordered → sample collected → processing → report uploaded → verified → delivered) |
| Pharmacist | Inventory, availability, patient requests, stock updates |
| Admin | All operational screens plus the **Care network** group: Clinic Network, Referral Analytics, CareLoop Management, Medicine Network, Healthcare Impact, Plans & Pricing |

Admins can switch individual reception capabilities (appointments, registration, billing, lab, pharmacy) on or off per receptionist, and the sidebar updates accordingly. In the seed, **Nusrat Sultana** has everything on, while **Jamal Hossain** has billing and lab off. Switch between them to see the sidebar change.

## Behaviour to expect

| Topic | Behaviour |
| --- | --- |
| Consent expiry | An approved permission lapses by date. There is no timer; screens compute expiry when they render |
| Withdrawing consent | Takes effect on the next render. The receiving clinic loses access to the referral summary |
| Duplicate requests | Asking the same clinic twice returns the existing open request. The same open medicine request cannot be submitted twice |
| Referral to clinics 04 to 07 | These are directory entries with no linked doctor, so no one can act on those referrals from the UI |
| Reminders | A sweep runs when the app opens, every 30 minutes and on **Send due reminders now**. Each reminder is sent once |
| Stock freshness | A line is confirmed only if updated in the last 24 hours |
| Impact numbers | Computed from sample records. Waiting time and duplicate tests avoided say **Not measured yet**; the weekly trend is labelled **Illustrative** |
| Pricing | Only the pilot assumptions are shown (clinic BDT 1,200, pharmacy BDT 700 per month), labelled as not validated |
| QR scanning, Paper Rx OCR and voice input | Simulated and labelled as such (*Simulate scan*, *Preview*, *Simulated extraction output*) |
| Clinic ROI estimator (landing page) | Illustrative only. It multiplies the slider by fixed assumptions (26 days, 8% repeat tests avoided, BDT 850 per test, 12% follow-ups retained), unlike the in-app *Healthcare Impact* screen |
| Pricing on the landing page | Pharmacy BDT 700 and clinic BDT 1,200 per month (BDT 7,000 and 12,000 per year); multi-branch is *Custom*. Planning assumptions, not validated |
| Sharing between browsers | Not supported. State lives in each browser's `localStorage` |

## Common messages and what they mean

Domain rules throw a `BookingError`; the screen shows its message as a toast.

| Message | Meaning and fix |
| --- | --- |
| Choose what you are asking to see. | A consent request needs at least one scope |
| This request is no longer waiting for a decision. | Already approved or declined; a decision applies once |
| Only a signed-in doctor can create a referral. | Switch to a doctor |
| Your doctor profile is not linked to a clinic in the network. | The doctor has no clinic. Seeded doctors are all linked |
| Choose a different clinic from your own. | Referring to your own clinic is blocked |
| Write the reason for the referral. / Write a short summary to share with the specialist. | Both fields are required |
| Only a new referral can be accepted. | The referral has already moved on |
| Give a short reason so the patient can choose another specialist. | A decline needs a reason |
| Accept the referral before booking the appointment. / Pick today or a later date. | Booking needs a valid state and a non-past date |
| Book the appointment first. / Write a short outcome note for the referring doctor. | Consultation needs a scheduled referral and a note |
| Record the consultation first. | Completing needs a consulted referral |
| You already have an open request for this medicine at this pharmacy. | Wait for the pharmacy's answer |
| This request is already answered. | A pharmacy answers an open request once |
| You do not have permission to … | A reception capability is switched off; ask an admin |
| Please enter the full name. / Please enter the doctor's full name. | Registration needs a name |
| Please enter a valid phone number. | At least 7 digits are needed |
| A patient with this phone number already exists. / A doctor with this phone or BMDC number already exists. | Sign in instead |
| Please enter a valid BMDC registration number. | The field is empty |
| No patient account with that phone number. Create an account instead. | Unknown phone at patient sign-in |
| No doctor account found for this phone or BMDC number. | Unknown phone or BMDC at doctor sign-in |
| Please select a blood group. / Please enter a valid age. | Required on patient registration |

## Tips for presenting

- Open two windows (for example patient and doctor) in the **same browser profile**. A `storage` event keeps the data in sync between tabs, so you can show both sides live. Each tab keeps its own signed-in role until reload; a reload adopts the session saved by the last tab that wrote.
- Use **Reset demo** between runs so the pending Neurology request is back. It also removes accounts you registered, but keeps your theme and language.
- Say it plainly when asked: this is a prototype, the data is fictional, and AI is planned, not built.
