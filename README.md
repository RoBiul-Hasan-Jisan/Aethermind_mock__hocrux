<div align="center">

# Saathi

### Every clinic connected. Every patient remembered. Every journey completed.

A connected healthcare platform prototype for Bangladesh, built for **Aethermind 2026 · Round 1**.

![Status](https://img.shields.io/badge/status-static%20prototype-0d9488)
![Frontend](https://img.shields.io/badge/frontend-React%2019%20%2B%20TanStack%20Start-1f2937)
![Data](https://img.shields.io/badge/data-sample%20only-f59e0b)
![Backend](https://img.shields.io/badge/backend-none-lightgrey)

</div>

---

## Overview

Saathi is **not** a hospital management system. It is a connected healthcare ecosystem where one patient identity links clinics, specialists, laboratories and pharmacies.

Today, a patient's history is scattered across clinics, paper files and phone photos. Referrals get lost, tests are repeated, and nobody checks whether the patient actually completed the journey. Saathi connects these pieces around a single **Care Passport**, with the patient in control of who sees what.

> **Prototype notice.** This repository is a clickable frontend prototype. There is no backend, no database, no API integration and no AI/ML. All people, clinics and numbers are fictional and live in your browser's `localStorage`. Anything simulated is labelled **Prototype** or **Sample data** in the interface.

## Aethermind 2026 submission

| Item | Details |
| --- | --- |
| Category | 2.2 Medical & Healthcare |
| Problems addressed | Few specialist doctors outside Dhaka; disconnected pharmacies and emergency supply |
| UN SDG target | Target 3.8 (access to quality essential health-care services and safe, effective, affordable essential medicines) |
| Team | **Team Hocrux** (East Delta University) · A K M Asifuzzaman, Robiul Hasan Jisan, Muhammad Abdullah Al Jamee, Efti Hasan |
| Live prototype | https://saathi-frontend-two.vercel.app |
| Pitch deck | Google Drive PDF (link added in official Round 1 submission form) |
| Video pitch | YouTube (link added in official Round 1 submission form) |

## Core modules

| Module | What it does |
| --- | --- |
| **Care Passport** | One portable patient identity with a QR code, an emergency card and a care timeline. The QR carries only a passport ID. |
| **Privacy & Permissions** | Patients approve, time-limit and withdraw access per clinic and per scope (history, prescriptions, labs). Every access is logged. |
| **Referral Network** | A doctor refers a patient to a specialist. The patient approves sharing, the specialist accepts, books, consults and sends a summary back. |
| **CareLoop** | Follow-up tracking for overdue and missed items, with reminders and mark-as-done. |
| **Medicine Finder** | Patients search medicine availability across pharmacies. Stock older than 24 h is shown as **Unverified, call to confirm**. |
| **Healthcare Impact** | Admin analytics computed from sample records. Unmeasured figures are marked **Not measured yet**. |

The clinic workflow screens (appointments, queue, billing, lab, prescriptions, profiles) form the day-to-day layer that the network modules connect, and navigation shows only what each role may use.


## Roles

| Role | Focus |
| --- | --- |
| Patient | Care Passport, privacy controls, referrals, CareLoop, Medicine Finder |
| Doctor | Passport scanner, consultations, referral management, specialist network |
| Reception | Appointments, queue, reminders |
| Lab | Lab orders and reports |
| Pharmacist | Stock updates, availability, patient requests |
| Admin | Clinic network, referral analytics, medicine network, impact, plans & pricing (admins see referral status, never clinical notes) |

## Tech stack

- **Framework:** React 19, TanStack Start and TanStack Router (file-based routing)
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4, shadcn/ui-style components on Radix primitives, OKLCH design tokens (light and dark)
- **Data and forms:** TanStack Query, React Hook Form, Zod
- **Charts and visuals:** Recharts, `qrcode.react`, Lucide icons
- **Tooling:** Vite, Vitest, ESLint, Prettier
- **Look and feel:** modern clinical health-tech UI (clean off-white canvas, hairline borders, soft layered elevation, clinical teal accents, deterministic initials avatars) with English and বাংলা typography (`Plus Jakarta Sans` + `Inter` + `Noto Sans Bengali`) and a Large text accessibility mode.
- **SSR shell note:** `src/server.ts` is strictly the TanStack Start SSR entry point for rendering the static frontend prototype — there is **no** backend API, database, or AI/ML code in this Round 1 repository.
- **Languages in the UI:** English and বাংলা, with a Large text mode

## Getting started

**Requirements:** Node.js 20 or newer and npm.

```bash
# 1. Clone the repository
git clone https://github.com/RoBiul-Hasan-Jisan/Aethermind_mock__hocrux.git
cd Aethermind_mock__hocrux

# 2. Install and run the frontend
cd saathi-frontend
npm install
npm run dev
```

Open the URL that Vite prints (usually `http://localhost:3000`).

The route tree (`src/routeTree.gen.ts`) is generated by the TanStack plugin on `dev` or `build`; do not edit it by hand.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run preview` | Preview the build locally |
| `npm test` | Run logic and route-matching tests |
| `npm run lint` | Lint the project |
| `npm run format` | Format with Prettier |

## Try it: 5-minute demo

On the landing page (`/`), explore the auto-playing **Live Product Walkthrough**, **Interactive Sandbox**, **Clinic ROI Estimator**, and **Business Model** cards. Click **Login** in the top bar to sign in or register as a **Patient** (name, phone, age, blood group) or **Doctor** (with **BMDC registration number**), or pick any of the 6 role shortcuts. Use the **Demo guide** button in the top bar to jump straight to any step—data syncs across browser tabs via `localStorage`, and **Reset demo** restores everything.

1. **Patient** (*Demo Patient*): open *My Care Passport* to see the QR code, medical alert strip, **Paper Rx OCR (Preview)**, and care timeline.
2. **Patient → Privacy & Permissions**: approve the neurology request (7/30/90 days) and review the access history.
3. **Doctor**: in *Care Passport Scanner*, scan a QR in the viewfinder, open a locked record, and choose *Ask the patient to approve*. Check *My Statistics* for **Peak booking hours** and **Busiest days** charts.
4. **Receiving specialist**: switch to *Dr. Sarah Ahmed* (Port City Heart Centre). Accept the referral, book, record the consultation, then *Send summary back & close*. The patient timeline updates.
5. **CareLoop** (Reception or Doctor): filter by *Needs attention*, send reminders, mark done.
6. **Patient → Medicine Finder**: search by brand or **generic molecule**, filter by *Verified < 24h*, tap *Ask pharmacy*, then reply from **Pharmacist → Patient Requests**.
7. **Admin**: explore *Reports* (with peak hours & busiest day charts), *Healthcare Impact*, *Referral Analytics*, *Clinic Network*, *Medicine Network* and *Plans & Pricing*.

Also try the **EN / বাংলা** switch and **Large text** in the top bar.

## AI and third-party tools

Listed as required by Aethermind rule 7.2.

| Item | Use |
| --- | --- |
| AI coding assistants | Claude, ChatGPT, and Antigravity (code scaffolding, TypeScript refactoring, UI polish, and i18n review) |
| AI-generated media | None — all icons are Lucide vector icons and QR codes are generated deterministically via `qrcode.react`. |
| AI/ML in the product | None in this Round 1 prototype |
| External APIs | None |
| Open-source libraries | React, TanStack Start / Router / Query, Tailwind CSS, Radix UI, shadcn/ui-style components, React Hook Form, Zod, Recharts, qrcode.react, Lucide, Vite, Vitest |
| Fonts | Plus Jakarta Sans, Inter, Noto Sans Bengali |

## Privacy by design

- The QR code holds only the passport ID.
- Scanning shows the **emergency card** only if the patient left that switch on.
- The full record opens only through an active, unexpired permission for that clinic, limited to the scopes the patient allowed.
- Clinical content stays hidden from a receiving clinic until the patient approves.
- Admins see referral status, not clinical summaries. Reception sees reminders, not notes.

## Project structure

```
.
├── README.md                  You are here
└── saathi-frontend/
    ├── docs/                  Architecture, features, product, AI roadmap, competition review
    ├── public/                Favicon and static files
    └── src/
        ├── components/
        │   ├── ui/            Base UI components (shadcn/Radix)
        │   ├── common/        Shared page layout, badges, table tools
        │   ├── hospital/      Role dashboards and clinic screens
        │   └── network/       Passport, referral, CareLoop, medicine, impact
        ├── routes/            File-based routes (one per role and section)
        ├── services/hospital/ In-browser store, seed data, business logic
        ├── lib/               Helpers: i18n, formatting, scheduling, printing
        ├── types/             Shared TypeScript types
        └── styles.css         Design tokens (light and dark)
```

## Documentation

| Document | Contents |
| --- | --- |
| [`ARCHITECTURE.md`](saathi-frontend/docs/ARCHITECTURE.md) | What is built vs planned, layers, domain model, rules enforced in code, target backend and AI architecture |
| [`ARCHITECTURE-TARGET.md`](saathi-frontend/docs/ARCHITECTURE-TARGET.md) | Target design: consent engine, tamper-evident audit, offline-first, OCR pipeline, threat model, 10-day scope |
| [`FEATURES.md`](saathi-frontend/docs/FEATURES.md) | Every feature by module and role, plus planned features |
| [`PRODUCT.md`](saathi-frontend/docs/PRODUCT.md) | Vision, modules, roles, the connected patient journey, data model |
| [`DESIGN.md`](saathi-frontend/DESIGN.md) | Brand, layout, typography, color tokens, UI rules |
| [`AI-ROADMAP.md`](saathi-frontend/docs/AI-ROADMAP.md) | AI planned for after Dec 11, 12:00 PM (nothing implemented yet) |
| [`COMPETITION-REVIEW.md`](saathi-frontend/docs/COMPETITION-REVIEW.md) | Problem-solution fit, market research, pilot pricing (clinic BDT 1,200 / pharmacy BDT 700 per month, assumptions), break-even, SDG 3.8, gaps |

## Business model (planning assumptions, not validated)

Free for patients; clinics and pharmacies pay. Pilot assumptions: clinic BDT 1,200/month, pharmacy BDT 700/month; about BDT 350 variable cost per active clinic/month and BDT 40,000 fixed monthly cost give a break-even of 48 paying clinics. Primary interviews with clinic owners, specialists and pharmacists are the next step. Details: [`COMPETITION-REVIEW.md`](saathi-frontend/docs/COMPETITION-REVIEW.md).

## Roadmap

Planned for the build window (Dec 11, 12:00 PM to Dec 20, 11:59 PM): days 1–3 backend, database, auth, consent model; days 4–7 OCR and extraction, referral flow live; days 8–10 forecasting, reminders, testing, demo polish. None of this exists in the repository today.

- Clinical document digitisation: Bangla and English OCR for paper prescriptions and reports, feeding the Care Passport (our main AI feature)
- Bangla clinical information extraction
- Medicine demand forecasting
- Appointment no-show prediction
- Consent-only history summarisation for authorised doctors
- Real backend, database and authentication

AI supports healthcare professionals. A clinician always decides.

## Contributing

1. Create a branch from `main`.
2. Keep changes consistent with [`DESIGN.md`](saathi-frontend/DESIGN.md): semantic tokens, shared components, accessible labels.
3. Run `npm run lint` and `npm test` before opening a pull request.
4. Keep every demo record clearly labelled as sample data. Never add real patient names or numbers.

## License

Released under the [MIT License](LICENSE).

---

<div align="center">
Built for Aethermind 2026 · All data is fictional
</div>
