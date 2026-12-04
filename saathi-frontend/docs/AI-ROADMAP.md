# Future AI (planned for the build window, after Dec 11, 12:00 PM)

**Nothing in this repository implements AI.** This file only describes what we intend to build later. AI supports healthcare professionals; a clinician always decides.

| # | System | Real data and processing | Evaluation | Safety controls |
|---|---|---|---|---|
| 1 | Clinical document digitisation (OCR) | Scanned prescriptions and lab reports in English and Bangla; text detection, field extraction, validation rules | Field-level accuracy on a labelled held-out set; error rate per field type | Staff confirm every field before it enters a record; original image always kept |
| 2 | Appointment no-show prediction | Historical attendance, lead time, reminders sent, visit type | AUC, calibration, precision at the reminder threshold; compared with a simple baseline | Used only to prioritise reminders, never to refuse or delay care; shown to staff, not patients |
| 3 | Medicine demand forecasting | Real pharmacy sales and stock records | Forecast error (MAPE) against a naive baseline | Suggests restock quantities; the pharmacist decides |
| 4 | Bangla clinical information extraction | De-identified Bangla notes; entity extraction for symptoms, medicines, durations | Entity-level precision/recall on annotated notes | Extracted items are suggestions with source text highlighted |
| 5 | History summarisation for authorised doctors | Only records the patient has consented to share | Clinician review of factual accuracy and omissions | Only runs on consented records; every sentence links to its source entry; no diagnosis or treatment advice |

Not a prompt wrapper: each item needs data processing, an evaluation plan with a baseline, application logic inside the workflow, and the controls above.

## Build plan (matches pitch deck slide 6)

| Days (Dec 11–20) | Work |
| --- | --- |
| 1–3 | Backend, database, auth, consent model |
| 4–7 | OCR and extraction, referral flow live |
| 8–10 | Forecasting, reminders, testing, demo polish |

Main AI feature: Bangla + English document OCR. Supporting: medicine demand forecasting, no-show prediction, consent-only history summaries. Commits on at least 8 of 10 days; AI tools and APIs are listed in the root README.
