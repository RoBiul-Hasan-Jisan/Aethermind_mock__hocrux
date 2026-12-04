# Competition review (self-assessment)

**Problem-solution fit.** Patients move between small clinics, specialists, labs and pharmacies, and their history does not follow them. Saathi gives each patient a portable, consent-controlled record, a referral path between independent clinics, follow-up tracking, and a way to ask whether a medicine is likely available.

**Market validation (to do, not done).** No interviews or surveys are included. Before Demo Day: talk to clinic owners, specialists and pharmacists in Chattogram; record what they would pay for, what they refuse to share, and how referrals work today. Replace every sample number with what you learn, and cite it.

**Technical feasibility.** The prototype is React with sample data. A real build needs: authentication, a database with per-patient consent records, an audit log, encrypted storage, SMS/notification delivery, and a pharmacy update channel. These are standard components, to be built in the Dec 11–20 window. Bangladesh health-data and privacy obligations must be checked before using real data.

**Business model.** Clinic (BDT 1,200/month), pharmacy (BDT 700/month), specialist, and multi-branch subscriptions; optional premium analytics; free patient access (break-even at ~48 paying clinics based on pilot planning assumptions).

**SDG alignment (claimed, to be evidenced).** SDG 3 (health and well-being, access to continuous care), SDG 10 (reduced inequalities, specialist access outside big hospitals), SDG 9 (digital infrastructure for small providers).

**Known gaps.** No real QR scanning; no real reminders; Bangla translation covers headings, actions and statuses but not every sentence and should be reviewed by a native speaker; the code was checked for syntax and its logic was exercised with a small test harness, but `npm run build` and the browser UI have not been run in this environment.
