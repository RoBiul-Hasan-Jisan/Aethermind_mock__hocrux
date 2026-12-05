<div align="center">


<img src="saathi-frontend/docs/assets/hero.svg" alt="Saathi: connected healthcare network for Bangladesh" width="100%"/>

**Every clinic connected. Every patient remembered. Every journey completed.**

![Status](https://img.shields.io/badge/status-clickable%20prototype-0d9488)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TanStack Start](https://img.shields.io/badge/TanStack-Start%20%2B%20Router-1f2937)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Backend](https://img.shields.io/badge/backend-none-lightgrey)
![Data](https://img.shields.io/badge/data-fictional%20only-f59e0b)
![License](https://img.shields.io/badge/license-MIT-16a34a)

[Live prototype](https://saathi-hocrux.vercel.app) · [Judge demo](https://saathi-hocrux.vercel.app/judge-demo) · [Intelligence Lab](https://saathi-hocrux.vercel.app/intelligence) · [Screenshots](#screenshots) · [Quick start](#quick-start) · [Architecture](saathi-frontend/docs/system-design.md) · [Usage guide](saathi-frontend/docs/usage.md)

</div>

> **Prototype notice.** This repository is a clickable frontend prototype built for **Aethermind 2026 · Round 1**. There is no backend, database, external API or AI/ML. All people, clinics and numbers are fictional and live in the browser's `localStorage`. Anything simulated is labelled **Prototype** or **Sample data** in the UI. Every AI step on screen (Bangla transcript, drafted summary, extracted fields) is a pre-written, labelled illustrative state; no model runs. The only third-party request the app makes is for web fonts (Inter and Plus Jakarta Sans from Google Fonts).

---

## Try it in two minutes

| Start here | What you will see |
| --- | --- |
| [**Judge demo**](https://saathi-hocrux.vercel.app/judge-demo) | An eight-scene, self-running walkthrough (about two minutes): the problem, one patient's follow-up from plan to closed referral, pricing, architecture and SDG 3.8. Play, pause, skip; no login. |
| [**Landing page**](https://saathi-hocrux.vercel.app) | The story of one fictional patient, Rokeya. Press **Take the guided tour** for an animated guide that walks the whole site in English or Bangla. |
| [**Intelligence Lab**](https://saathi-hocrux.vercel.app/intelligence) | The proposed AI pipeline: which steps are an AI model, which are plain code, and where a person decides. |
| [**Dashboards**](https://saathi-hocrux.vercel.app/login) | Patient, doctor, reception, lab, pharmacy and admin workspaces with sample data. Pick a role; no password. |

## Screenshots

<table>
<tr>
<td width="50%"><img src="saathi-frontend/docs/assets/screens/01-boot-intro.jpg" alt="Boot intro: the care loop draws around the Saathi logo, linking patient, clinic, specialist and pharmacy"/><br/><sub><b>Boot intro.</b> The care loop links patient, clinic, specialist and pharmacy.</sub></td>
<td width="50%"><img src="saathi-frontend/docs/assets/screens/02-landing-hero.jpg" alt="Landing hero: Care should not end when the appointment does"/><br/><sub><b>Landing hero.</b> A Bangla check-in becomes a reviewed clinic task.</sub></td>
</tr>
<tr>
<td><img src="saathi-frontend/docs/assets/screens/03-careloop.jpg" alt="CareLoop section with sourced problem statistics and the six-step patient journey"/><br/><sub><b>CareLoop.</b> Sourced problem evidence and the six-step journey of one patient.</sub></td>
<td><img src="saathi-frontend/docs/assets/screens/04-care-network.jpg" alt="Care network diagram showing what each role does, sees and needs consent for"/><br/><sub><b>Care network.</b> What each role does, sees, and needs the patient's consent for.</sub></td>
</tr>
<tr>
<td><img src="saathi-frontend/docs/assets/screens/05-judge-demo-evidence.jpg" alt="Judge demo evidence review: selecting a summary line highlights the Bangla words it came from"/><br/><sub><b>Evidence review.</b> Every drafted line points to the Bangla words it came from; a person approves it.</sub></td>
<td><img src="saathi-frontend/docs/assets/screens/06-judge-demo-referral.jpg" alt="Judge demo referral timeline returning to the referring doctor"/><br/><sub><b>Referral closed.</b> The specialist's summary returns to the doctor who referred.</sub></td>
</tr>
<tr>
<td><img src="saathi-frontend/docs/assets/screens/07-intelligence-lab.jpg" alt="Intelligence Lab animated pipeline map with AI, plain-code and human steps"/><br/><sub><b>Intelligence Lab.</b> AI drafts, code runs the workflow, people approve.</sub></td>
<td><img src="saathi-frontend/docs/assets/screens/08-patient-dashboard.jpg" alt="Patient dashboard with care journey progress and Care Passport"/><br/><sub><b>Patient portal.</b> Care Passport, care journey and reminders.</sub></td>
</tr>
<tr>
<td><img src="saathi-frontend/docs/assets/screens/09-doctor-dashboard.jpg" alt="Doctor dashboard with today's patients, reports to review and follow-ups"/><br/><sub><b>Doctor dashboard.</b> Today's queue, reports to review, follow-ups due.</sub></td>
<td>
<img src="saathi-frontend/docs/assets/screens/10-mobile-bangla.jpg" alt="Mobile landing page in Bangla" width="48%"/> <img src="saathi-frontend/docs/assets/screens/11-mobile-judge-demo.jpg" alt="Mobile judge demo, Bangla voice check-in scene" width="48%"/><br/><sub><b>Mobile and Bangla.</b> Every page works from 320 px, in English and Bangla.</sub></td>
</tr>
</table>

---

##  Documentation

| | |
|---|---|
| [ Architecture](saathi-frontend/docs/system-design.md) | System design, state model, consent and referral rules, request flow |
| [ Structure](saathi-frontend/docs/structure.md) | Directory layout, layer rules and where new code goes |
| [ Installation](saathi-frontend/docs/installation.md) | Requirements, setup, scripts, production build, troubleshooting |
| [ Usage guide](saathi-frontend/docs/usage.md) | Roles, the 5-minute demo walkthrough, edge cases |
| [ Service API](saathi-frontend/docs/api.md) | In-process domain API: commands, preconditions, errors, side effects |
| [ Testing](saathi-frontend/docs/testing.md) | What is covered, how to run it, verified status and known issues |
| [ Technical decisions](saathi-frontend/docs/decisions.md) | Trade-offs and the reasoning behind them |

All documentation lives in [`saathi-frontend/docs/`](saathi-frontend/docs). The seven guides above describe the code as built. The product and planning documents sit beside them: [`PRODUCT`](saathi-frontend/docs/PRODUCT.md), [`FEATURES`](saathi-frontend/docs/FEATURES.md), [`ARCHITECTURE`](saathi-frontend/docs/ARCHITECTURE.md) (short overview), [`ARCHITECTURE-TARGET`](saathi-frontend/docs/ARCHITECTURE-TARGET.md) (backend and AI design), [`AI-ROADMAP`](saathi-frontend/docs/AI-ROADMAP.md), [`COMPETITION-REVIEW`](saathi-frontend/docs/COMPETITION-REVIEW.md) and [`DESIGN`](saathi-frontend/DESIGN.md).

---

## Overview

Saathi is **not** a hospital management system. It is a connected healthcare layer in which **one patient identity links independent clinics, specialists, laboratories and pharmacies**, and the patient decides who sees what.

In Bangladesh today, care does not follow the patient. Specialists are far from the patient, records live in paper files and phone photos, referrals get lost, tests are repeated, and nobody checks whether the patient completed the journey.

| Problem | Saathi module |
| --- | --- |
| Specialists are far away | Referral Network, Specialist Network |
| Records are scattered | Care Passport, Privacy & Permissions |
| Referrals get lost | Referral Network, CareLoop |
| Pharmacies are disconnected | Medicine Finder, pharmacist stock updates |

<div align="center">
<img src="saathi-frontend/docs/assets/product-flow.svg" alt="Product flow from registration to a completed care journey" width="100%"/>
</div>

## Core modules

| Module | What it does |
| --- | --- |
| **Care Passport** | Portable patient identity: QR code, emergency card, care timeline. The QR carries only a passport ID. |
| **Privacy & Permissions** | Patients approve, time-limit and withdraw access per clinic and per scope (`history`, `prescriptions`, `labs`). Every access is logged. |
| **Referral Network** | A doctor refers a patient. The patient approves sharing; the specialist accepts, books, consults and sends a summary back. |
| **CareLoop** | Follow-up tracking for overdue and missed items, with reminders and mark-as-done. |
| **Medicine Finder** | Search which pharmacies have a medicine. Stock older than 24 h is shown as **Unverified, call to confirm**. |
| **Healthcare Impact** | Admin analytics from sample records. Unmeasured figures say **Not measured yet**. |

Beneath the network modules sits a full clinic workflow layer (appointments, queue, consultations, prescriptions, lab, pharmacy, billing, reports) that the network connects.

## Roles

| Role | Focus |
| --- | --- |
| Patient | Sign-up or phone sign-in, Care Passport, privacy controls, referrals, CareLoop, Medicine Finder |
| Doctor | Sign-up with a BMDC number, passport scanner, consultations, referral management, specialist network, My Statistics |
| Reception | Appointments, queue, reminders (billing, lab and pharmacy governed by per-receptionist switches) |
| Lab | Lab orders and reports |
| Pharmacist | Stock updates, availability, patient requests |
| Admin | Clinic network, referral analytics, medicine network, impact, plans (status only, never clinical notes) |

## Quick start

Requires **Node.js 20.19+ or 22.12+** and npm.

```bash
git clone https://github.com/RoBiul-Hasan-Jisan/Aethermind_mock__hocrux.git
cd Aethermind_mock__hocrux/saathi-frontend
npm install
npm run dev
```

Open <http://localhost:3000>. Your first visit in a session plays a brief 2-second **Saathi** intro showing **Patients**, **Doctors**, and **Hospitals** connecting in one platform (with a **Skip** button, stored per session so returning to the overview does not repeat it), and route transitions show a compact circular loader. The landing page pairs the interactive **Care Passport** preview (with QR flip) with a 3-step visual **Problem → Solution → Connected Care** strip, an auto-playing **Live product walkthrough**, an interactive **product sandbox**, a **clinic ROI estimator**, and a 1-year / 2-year **business model** comparison. Choose **Login** to register as a patient or a doctor, or use a **Quick role demo** shortcut to enter any of the six roles. Inside the app, the **role** dropdown and searchable **user** selector switch between people, **Demo guide** jumps to a step, and header toggle bars switch between **Light / Dark** themes and **English / বাংলা** (with search-based autocomplete across doctor, patient, clinic and test selectors). State is shared across roles in one browser; **Reset demo** restores the seed data.

The floating **Saathi Care Guide** offers English/Bangla sample questions with prepared frontend replies only; it has no AI or backend connection.

Then follow the [5-minute demo](saathi-frontend/docs/usage.md#5-minute-demo): approve a consent as a patient, refer as a doctor, accept as a specialist, and watch the patient timeline update.

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server on port 3000 |
| `npm run build` | Production build into `.output/` |
| `npm start` | Serve the production build (`node .output/server/index.mjs`) |
| `npm test` | Vitest: domain logic, scheduling, theme hook and route matching |
| `npm run lint` | ESLint (with Prettier as a lint rule) |
| `npm run format` | Prettier write |

Full details: [saathi-frontend/docs/installation.md](saathi-frontend/docs/installation.md).

## Architecture at a glance

```mermaid
flowchart LR
  R[Routes<br/>role.$section] --> C[Screens<br/>components/hospital · network]
  C -->|commands| S[Domain services<br/>services/hospital]
  S -->|mutate| ST[(Shared store<br/>useSyncExternalStore)]
  ST -->|selectors| C
  ST <--> LS[(localStorage)]
  C --> I[i18n EN / বাংলা]
```

- **One shared, immutable state tree** is read through `useHospital(selector)` and changed only through `mutate()`, so an action by one role re-renders every other role's screen.
- **Business rules live in `services/`**, not in components: consent, the referral state machine, CareLoop and stock freshness are plain functions that throw `BookingError` on violations and are unit-tested without rendering.
- **Everything is client-side by design**: role routes set `ssr: false`; the TanStack Start/Nitro server only serves the shell and an error page.

<div align="center">
<img src="saathi-frontend/docs/assets/er-core.svg" alt="Core entity-relationship diagram" width="100%"/>
</div>

Deep dive: [saathi-frontend/docs/system-design.md](saathi-frontend/docs/system-design.md).

## Rules the code enforces

| Area | Rule | Where |
| --- | --- | --- |
| Identity | The QR holds only the passport ID | `passportId()`, `patientByPassport()` |
| Consent | Access needs an active, unexpired grant for that clinic **and** scope; expiry is derived from the date, not a timer | `activeConsent()`, `consentState()` |
| Emergency card | Visible on scan only if the patient left the switch on (default on) | `emergencyQrOn()` |
| Referral | `sent → accepted → scheduled → consulted → completed` (or `rejected` with a reason); only a doctor of a linked clinic can refer, never to their own clinic | `services/hospital/network.ts` |
| CareLoop | Only `scheduled` tasks past their due date are overdue | `taskIsOverdue()` |
| Medicine | A line is *confirmed* only if updated within 24 h; no substitution advice | `isFresh()` |
| Roles | Admins see referral status, never clinical text; reception sees reminders, not notes | views + `permissions.ts` |
| Accounts | **Demo only.** Phone sign-in, no password or OTP. A doctor's BMDC number is stored and checked for uniqueness, **not verified** against any registry | `services/hospital/accounts.ts` |

> The consent gate on clinical content is enforced in the **view layer** in this prototype. A real deployment must enforce it server-side. See [Security posture](saathi-frontend/docs/system-design.md#security-posture).

## Tech stack

| Category | Choice |
| --- | --- |
| Framework | React 19, TanStack Start + Router (file-based routing), Nitro SSR shell |
| Language | TypeScript with `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` |
| UI | Tailwind CSS 4, shadcn/ui-style components on Radix primitives, OKLCH design tokens in a clinical teal palette with a light and dark theme toggle, initials avatars, Lucide icons |
| Data and forms | In-browser store (`useSyncExternalStore` + `localStorage`), TanStack Query, React Hook Form, Zod, date-fns |
| Visuals | Recharts, `qrcode.react` |
| i18n and a11y | English and বাংলা (Bangla digits), Large text mode, Plus Jakarta Sans (headings) + Inter (body) from Google Fonts, Noto Sans Bengali via Fontsource |
| Tooling | Vite 8, Vitest + Testing Library + jsdom, ESLint 9, Prettier |

## Project structure

```
.
├── README.md
├── LICENSE
└── saathi-frontend/
    ├── docs/                     Engineering guides, product and planning docs
    │   └── assets/               hero, product-flow and ER diagrams
    ├── public/
    └── src/
        ├── components/           ui/ · common/ · hospital/ · network/
        ├── routes/               one file per role and section
        ├── services/hospital/    store, seed data, domain rules
        ├── lib/                  i18n, formatting, scheduling, print, nav
        ├── types/                hospital.ts · network.ts
        └── test/                 route-matching tests and setup
```

Layer rules and "where does this go?": [saathi-frontend/docs/structure.md](saathi-frontend/docs/structure.md).

## Aethermind 2026 submission

| Item | Details |
| --- | --- |
| Category | 2.2 Medical & Healthcare |
| Problems addressed | Few specialist doctors outside Dhaka; disconnected pharmacies and emergency supply |
| UN SDG target | 3.8: access to quality essential health-care services and safe, effective, affordable essential medicines |
| Team | **Team Hocrux** (East Delta University): A K M Asifuzzaman, Robiul Hasan Jisan, Muhammad Abdullah Al Jamee, Efti Hasan |
| Live prototype | <https://saathi-hocrux.vercel.app> |
| Pitch deck | Google Drive PDF (link in the official Round 1 submission form) |
| Video pitch | YouTube (link in the official Round 1 submission form) |

### AI and third-party tools

Disclosed as required by Aethermind rule 7.2.

| Item | Use |
| --- | --- |
| AI coding assistants | Claude, ChatGPT and Antigravity: code scaffolding, TypeScript refactoring, UI polish and i18n review. Claude also assisted in drafting this documentation. |
| AI-generated media | The **Saathi logo** and website **hero image** were generated with ChatGPT and are labelled "AI-generated" where they appear. The **pitch video** is not AI-generated footage: it was assembled with ffmpeg from real screen recordings of this prototype (captured with Playwright), one deck slide and an end card. Its **narration is an AI-generated voice** (Kokoro TTS, open-weights model under Apache 2.0, voice "af_heart", run locally), labelled on screen and in the video description. The **background music** is original, synthesised in code for the video. Claude (Anthropic) helped write the narration script, the deck layout and the recording scripts. The video is used only for the Round 1 submission and is not embedded in the website. The README banner (`hero.svg`), `product-flow.svg` and ER diagram were also created with Claude using SVG and Graphviz code. |
| Not AI-generated | Icons are Lucide vectors; QR codes are generated deterministically using `qrcode.react`. |
| AI/ML in the product | None in this Round 1 prototype. CareLoop, the judge demo (`/judge-demo`) and the Intelligence Lab (`/intelligence`) show **predetermined, labelled illustrative states** (fixed sample text and fixed extracted fields). No model runs, no OCR, no speech recognition. |
| External APIs | None. The browser requests Inter and Plus Jakarta Sans from Google Fonts at page load. |
| Open-source libraries | React, TanStack Start / Router / Query, Tailwind CSS, Radix UI, shadcn/ui-style components, React Hook Form, Zod, Recharts, qrcode.react, Lucide, date-fns, Vite and Vitest. |
| Fonts | Plus Jakarta Sans and Inter (Google Fonts CDN), Noto Sans Bengali (Fontsource). |
## Roadmap

Planned for the build window (Dec 11, 12:00 PM to Dec 20, 11:59 PM). **None of this exists in the repository today.**

| Phase | Dates (2026) | Work |
| --- | --- | --- |
| P0 | Dec 11–16 | Backend, database, authentication, server-side consent; follow-up plans and clinic task queue; rules engine for escalation |
| P1 | Dec 17–20 | Bangla message extraction drafts with human review, document OCR with staff confirmation, live referral loop, SMS reminders |
| P2 | After the competition | Voice check-ins, no-show forecasting, evaluation with real clinics |

The same phases appear in the Intelligence Lab (`/intelligence`).

AI supports healthcare professionals; a clinician always decides. Design, evaluation plans and guardrails: [`ARCHITECTURE-TARGET.md`](saathi-frontend/docs/ARCHITECTURE-TARGET.md) and [`AI-ROADMAP.md`](saathi-frontend/docs/AI-ROADMAP.md).

### Business model (planning assumptions, not validated)

Free for patients; clinics and pharmacies pay. The landing page shows pharmacy BDT 700/month (7,000/year), independent clinic BDT 1,200/month (12,000/year) and custom pricing for multi-branch networks. Pilot assumptions: clinic BDT 1,200/month, pharmacy BDT 700/month, about BDT 350 variable cost per active clinic per month and BDT 40,000 fixed monthly cost, giving a break-even of 48 paying clinics. Details and sources: [`COMPETITION-REVIEW.md`](saathi-frontend/docs/COMPETITION-REVIEW.md).

## Contributing

1. Branch from `main`.
2. Put business rules in `services/`, not in components ([structure](saathi-frontend/docs/structure.md#where-does-new-code-go)).
3. Follow [`DESIGN.md`](saathi-frontend/DESIGN.md): semantic tokens, shared components, accessible labels, status never conveyed by color alone.
4. Run `npm test` and `npm run build` before opening a pull request (see [testing](saathi-frontend/docs/testing.md) for current lint status).
5. Keep every demo record clearly labelled as sample data. Never add real patient names or numbers.

## License

Released under the [MIT License](LICENSE).

<div align="center">

Built for Aethermind 2026 · All data is fictional

</div>
