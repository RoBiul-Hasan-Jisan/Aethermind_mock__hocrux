# Compliance with Aethermind code rules (section 5.3)

| Rule | Status in this repo |
|---|---|
| Public repo created on or after **Nov 25, 2026** | **You must check this.** Create a fresh GitHub repository and push this folder as its first commit. A repo created earlier is disqualified. |
| Round 1: static frontend mockup / interactive wireframe only | Yes. React UI with sample data in `localStorage`. |
| No backend logic, schemas, API integrations before Dec 11, 12:00 PM | None included. The earlier `saathi-backend/` (Express, MongoDB, Firebase), live-mode client code (`api.ts`, `live*.ts`), the Supabase dependency and the end-to-end script were removed. |
| No AI/ML implementations before Dec 11, 12:00 PM | None included. The earlier rule-based triage, digitiser, no-show and stock-forecast screens were removed. `docs/AI-ROADMAP.md` is text only. |
| No existing startup product, old project or bulk-uploaded pre-written code in the Dec 11–20 build window | **Open risk, see below.** |

## Open risk: the UI shell is reused

The sign-in page, role dashboards, appointments, billing, lab and pharmacy screens come from the earlier Saathi Clinic AI project. They are frontend-only, but section 5.3 is titled "No Old Projects and Pre-Built Code". Ask the organisers in writing whether a reused frontend shell is allowed for the Round 1 mockup. If it is not, the safest answer is to keep only what was built new for this round:

- `src/types/network.ts`
- `src/services/hospital/network*.ts` (+ `network.test.ts`)
- `src/components/network/*`
- new routes and nav entries

and rebuild the shell fresh. Keep the original project in a separate private repo and do not copy backend or AI code from it during the build window.

## Before you submit

- [ ] New public repo, created on/after Nov 25, 2026
- [ ] No `node_modules`, `.env`, keys or backend folders committed
- [ ] `npm run build` passes on your machine
- [ ] Prototype labels still visible; no real patient names or numbers anywhere
