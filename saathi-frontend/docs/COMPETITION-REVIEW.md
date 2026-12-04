# Competition review (self-assessment)

Aligned with the Round 1 pitch deck (*Saathi_Pitch_Deck.pdf*, 7 slides). Where this file and the deck differ, the deck is the source of truth and this file should be corrected.

## Problem–solution fit

Care in Bangladesh does not follow the patient. Specialists are far away, records are scattered across paper and phone photos, referrals get lost, and pharmacies are disconnected. Saathi gives each patient a portable, consent-controlled **Care Passport**, a referral path between independent clinics, **CareLoop** follow-up tracking, and a **Medicine Finder** that shows whether a medicine is likely available.

## Market and validation

Desk research (accessed 04 Dec 2026):

| Figure | Value | Source |
| --- | --- | --- |
| Registered Chattogram facilities | 516 listings (177 private hospitals/clinics + 339 diagnostic centres) | DGHS Facility Registry |
| Private hospitals/clinics, national | 2,909 | DGHS Health Bulletin 2024 |
| Allopathic pharmacies, national | 199,257 | BBS Statistical Yearbook 2024, Table 13.30 |
| Two-segment theoretical ceiling at proposed prices | BDT 171.56 crore/year | Calculated: (2,909 × 1,200 + 199,257 × 700) × 12 |

The ceiling is **not a forecast**. **Primary interviews have not been conducted.** Next step: interview 15–20 clinic owners, specialists and pharmacists in Chattogram to validate consent, referral workflows, stock-sharing and willingness to pay. Replace every sample number with what we learn, and cite it.

## Business model

Free for patients; clinics and pharmacies pay.

| Item | Value | Status |
| --- | --- | --- |
| Clinic subscription | BDT 1,200/month | Pilot planning assumption, benchmarked against Daktary clinic plans |
| Pharmacy subscription | BDT 700/month | Pilot planning assumption, benchmarked against MitiMed pharmacy plans |
| Specialist, multi-branch tiers | Higher tier, price to be validated | Not yet priced |
| Optional premium analytics | Optional | Not yet priced |
| Variable cost | BDT 350 per active clinic/month | Estimate |
| Fixed cost | BDT 40,000/month | Estimate |
| Break-even | 48 paying clinics | `40,000 / (1,200 − 350) = 47.06`, rounded up; pharmacy contribution excluded |

All prices are **planning assumptions, not validated prices**. The *Plans & Pricing* screen in the prototype shows the same assumptions and labels them as such.

## Technical feasibility

The prototype is React with sample data (frontend built). A real build needs authentication, a database with per-patient consent records, an audit log, encrypted storage, SMS/notification delivery and a pharmacy update channel. These are standard components, planned for the Dec 11–20 window (see [`ARCHITECTURE.md`](ARCHITECTURE.md) and [`AI-ROADMAP.md`](AI-ROADMAP.md)). Bangladesh health-data and privacy obligations must be checked before using real data.

**Business model.** Clinic, specialist, multi-branch and pharmacy subscriptions; optional premium analytics; free patient access. No prices are claimed.

**SDG alignment (claimed, to be evidenced).** SDG 3 (health and well-being, access to continuous care), SDG 10 (reduced inequalities, specialist access outside big hospitals), SDG 9 (digital infrastructure for small providers).

**Known gaps.** No real QR scanning; no real reminders; Bangla translation covers headings, actions and statuses but not every sentence and should be reviewed by a native speaker; the code was checked for syntax and its logic was exercised with a small test harness, but `npm run build` and the browser UI have not been run in this environment.
