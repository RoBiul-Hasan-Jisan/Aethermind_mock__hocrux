# Saathi: changes in this edition

All AI features are SIMULATED (rules and sample data, no model or network call). A human confirms before anything enters the record.

## Added
- **Bangla / English toggle** (`src/lib/i18n.ts`, `components/hospital/lang-toggle.tsx`): top bar and login page. Translates navigation, role names, shell buttons, login text and the AI screens. Add strings to the `BN` map; missing keys fall back to English.
- **AI symptom check** (Patient > AI Symptom Check): Bangla or English keywords -> department, urgency, doctors, emergency warning, "not a diagnosis" note.
- **AI digitiser** (Doctor and Lab > AI Digitiser): sample prescription and lab-report scan -> editable fields -> Confirm. In the Lab role, Confirm uploads the report to a lab order that is in Processing.
- **No-show risk** (Reception > No-show Risk, and a panel under the OPD queue): explainable score from past no-shows, lead time, status, slot, walk-in.
- **Stock forecast** (Pharmacist > Stock Forecast): days of stock left, estimated per-day use, suggested restock.
- Branding: "Clinic AI" text replaced with "Hospital".

## Not done (needs real input or infrastructure)
- Deployment (Vercel/Netlify), interview results, pricing validation.
- Real backend, authentication, live AI calls (use a serverless function; never put an API key in the frontend).

## Before you demo
These edits were written without being able to run `npm install`, so they are not compiled or tested yet. Run:
`npm install && npm run build && npm test`, then `npm run dev` and click through each new screen.
