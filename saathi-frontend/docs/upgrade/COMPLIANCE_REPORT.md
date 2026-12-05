# Round 1 compliance report

Checked against the Aethermind 2026 Round 1 rules on 5 December 2026. Round 1 allows a static frontend mockup or interactive wireframe only.

## What the prototype contains

| Rule | Status | Evidence |
| --- | --- | --- |
| No backend, server logic or database | Met | The app is a TanStack Start frontend. Nitro serves the built pages; there are no API routes, server functions or database connections. |
| No real authentication | Met | "Sign in" picks a demo role and stores it in the browser's `localStorage` (`saathi.session.v1`). No password check, no token, no server. |
| No AI inference, OCR, RAG, speech recognition or clinical decision engine | Met | CareLoop, `/judge-demo` and `/intelligence` show fixed, pre-written states. Every AI step is labelled "illustrative" or "Proposed architecture, not implemented in Round 1". No model is called and no model weights are shipped. |
| No external product APIs | Met | The only network requests are the page's own files, Google Fonts, and Vercel's static hosting. Checked by the QA script, which fails on any other outgoing request. |
| AI and external tools disclosed | Met | README, section "AI and third-party tools". |
| AI-generated media labelled | Met | The logo and hero image are labelled AI-generated in the README. The pitch video is real screen recordings with a synthetic text-to-speech voice, disclosed in the README and the YouTube description. |
| No invented interviews, statistics, pilots, customers or partners | Met | Every statistic on the site has a published source (see `RESEARCH_EVIDENCE.md`). Business numbers are labelled planning assumptions. Patient, clinic and staff names are fictional. |
| Git history untouched | Met | No rebases, force pushes or date changes. Work is on branch `feat/round1-careloop-judge-demo` (PR #6). |

## Grey area to raise with the organisers

The dashboards keep demo data in `localStorage` through a client-side store (`src/services/hospital/store.ts`). It supports adding, editing and removing sample records, permission checks between demo roles and booking rules. It is not a backend: nothing leaves the browser and clearing site data resets it. It is, however, more behaviour than a static wireframe. We have kept it, documented it here, and would remove or freeze it if the organisers ask.

## Actions only the team can take

- Make the GitHub repository public before submission (we do not have admin access).
- Merge PR #6 into `main`.
- Submit the official form. Nothing was submitted on the team's behalf.
