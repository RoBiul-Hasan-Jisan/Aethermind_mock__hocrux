# Competition review (self-assessment)

Aligned with the Round 1 pitch deck (*Saathi_Pitch_Deck.pdf*, 7 slides). Where this file and the deck differ, the deck is the source of truth and this file should be corrected.

## Problem–solution fit

Care in Bangladesh does not follow the patient. Specialists are far away, records are scattered across paper and phone photos, referrals get lost, and pharmacies are disconnected. Saathi gives each patient a portable, consent-controlled **Care Passport**, a referral path between independent clinics, **CareLoop** follow-up tracking, and a **Medicine Finder** that shows whether a medicine is likely available.

## Market and validation

**Business model.** Clinic (BDT 1,200/month), pharmacy (BDT 700/month), specialist, and multi-branch subscriptions; optional premium analytics; free patient access (break-even at ~48 paying clinics based on pilot planning assumptions).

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

## SDG alignment

**SDG 3, Target 3.8** (access to quality essential health-care services and to safe, effective, affordable essential medicines). Saathi widens specialist access outside Dhaka and shows where medicines are available. Indicators to track: referrals completed outside Dhaka, repeat tests avoided, follow-ups closed, time to find an essential medicine, pharmacies reporting fresh stock. These are targets to measure, not results.

## Known gaps

- No real QR scanning, no real reminders (simulated).
- No backend, database or AI/ML yet; nothing in the AI plan is implemented.
- Bangla translation covers headings, actions and statuses but not every sentence; it needs review by a native speaker.
- No primary market validation yet (see above).
- Run `npm run lint`, `npm test` and `npm run build` before each submission; do not claim they pass without running them.
