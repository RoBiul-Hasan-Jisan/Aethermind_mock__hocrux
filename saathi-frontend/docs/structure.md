# Project structure

## Repository layout

```
.
├── LICENSE                         MIT
├── README.md                       Entry point
└── saathi-frontend/                The application (the only package)
    ├── DESIGN.md                   Brand, tokens, UI rules
    ├── docs/                       All documentation
    │   ├── system-design.md        Engineering guides (as built)
    │   ├── structure.md            (this file)
    │   ├── installation.md
    │   ├── usage.md
    │   ├── api.md
    │   ├── testing.md
    │   ├── decisions.md
    │   ├── assets/                 hero.svg · product-flow.svg · er-core.svg · er-core.dot
    │   ├── PRODUCT.md · FEATURES.md
    │   ├── ARCHITECTURE.md         Short overview (earlier document)
    │   ├── ARCHITECTURE-TARGET.md  Backend and AI design (planned)
    │   └── AI-ROADMAP.md · COMPETITION-REVIEW.md
    ├── public/                     favicon.png · favicon.svg · robots.txt
    ├── components.json             shadcn/ui configuration
    ├── eslint.config.js · .prettierrc · .prettierignore
    ├── tsconfig.json · vite.config.ts · vitest.config.ts
    ├── package.json · package-lock.json
    └── src/
        ├── routes/                 File-based routes
        ├── components/
        │   ├── ui/                 46 shadcn/Radix primitives
        │   ├── common/             page.tsx · badges.tsx · table-tools.tsx · user-avatar.tsx
        │   ├── brand/              logo.tsx
        │   ├── hospital/           Clinic workflow screens and the app shell
        │   └── network/            Care Passport, referral, CareLoop, medicine, impact, live-walkthrough
        ├── services/hospital/      Store, seed data, domain rules
        ├── lib/                    Pure helpers, i18n, navigation, print, theme (tests sit beside code)
        ├── types/                  hospital.ts · network.ts
        ├── hooks/                  use-mobile.tsx
        ├── assets/                 saathi-logo.png
        ├── test/                   app-routing.test.tsx · setup.ts (more tests sit next to their code)
        ├── router.tsx              Router factory (QueryClient in context)
        ├── routeTree.gen.ts        GENERATED, do not edit
        ├── server.ts               Nitro/SSR entry with error normalisation
        ├── start.ts                TanStack Start middleware (errors, CSRF)
        └── styles.css              Design tokens, light and dark
```

## Folder responsibilities

### `src/routes/`

One file per role and per section group. Role routes are thin switchboards.

| File | URL | Notes |
| --- | --- | --- |
| `index.tsx` | `/` | Landing page: live walkthrough, product sandbox, ROI estimator, business model, role shortcuts (about 800 lines; candidates to split into section components) |
| `login.tsx` | `/login` | `PatientAuthCard` (patient and doctor sign-in and registration) plus Quick role demo |
| `{role}.index.tsx` | `/admin`, `/doctor`, `/patient`, `/reception`, `/lab`, `/pharmacist` | Role dashboard |
| `{role}.$section.tsx` | `/patient/passport`, `/admin/impact`, … | A `switch (section)` that renders a screen, with a "Not found" fallback |
| `doctor.consult.$id.tsx` | `/doctor/consult/:id` | Consultation for an appointment |
| `doctor.patient.$id.tsx` | `/doctor/patient/:id` | A patient's history |
| `__root.tsx` | n/a | Document shell, providers, 404 and error components |

All of them set `ssr: false`. Do not hand-edit `routeTree.gen.ts`; the TanStack plugin regenerates it on `dev` and `build`.

### `src/components/`

| Folder | Holds | Must not contain |
| --- | --- | --- |
| `ui/` | Radix/shadcn wrappers (button, dialog, table, sidebar, chart, …) | Domain terms, store access |
| `common/` | `PageContainer`, `PageHeader`, `Panel`, status badges, table tools, `UserAvatar` (deterministic initials) | Role-specific logic |
| `hospital/` | Day-to-day screens: appointments, queue, consultation, billing, lab, reports, profiles, and `hospital-shell.tsx` | Business rules (call `services/` instead) |
| `network/` | Care Passport, Privacy, referrals, CareLoop, Medicine Finder, impact, demo guide, accessibility controls | Direct `localStorage` access |

Large screens are grouped per module (for example `referral-pages.tsx`, `passport-pages.tsx`) and export one page component per route section.

### `src/services/hospital/`

| File | Responsibility |
| --- | --- |
| `store.ts` | State tree, `mutate`, `useHospital`, session, activity log, generic `crud` |
| `seed.ts`, `seed-extra.ts`, `network-seed.ts` | Fictional data builders |
| `network.ts` | Passport, consent, referral machine, CareLoop, Medicine Finder |
| `appointments.ts` | `appointmentService`: book, confirm, reject, cancel, reschedule, check in, serials |
| `clinical.ts` | `clinicalService`: consultations, prescriptions (draft, finalize, amend), lab orders |
| `billing.ts` | Invoices and payments |
| `operations.ts` | `labService`, `pharmacyService`, announcements |
| `permissions.ts` | Reception capability switches and `require*` guards |
| `staff.ts` | Doctor and staff updates |
| `accounts.ts` | Patient and doctor sign-in lookup and self-registration (including BMDC number), staff registration |
| `reminders.ts`, `notifications.ts` | Idempotent reminder sweep, read state |
| `errors.ts` | `BookingError` |

### `src/lib/`

Pure or presentation helpers. `theme.ts` (`useSaathiTheme`), `hospital-scheduling.ts` (serial and slot math), `hospital-timeline.ts` (builds the patient's care timeline), `hospital-nav.ts` (role navigation as data), `i18n.ts` (`t()` and the Bangla dictionary), `bn-digits.tsx`, `format.ts`, `hospital-print.ts`, `hospital-download.ts`, `error-capture.ts` and `error-page.ts` (SSR error handling).

### `src/types/`

`hospital.ts` for the clinic workflow, `network.ts` for the connected-care network. Keep them dependency-free.

## Layer rules

1. **Downward imports only**: routes → screens → services → store/lib → types.
2. **Rules live in services.** A screen collects input, calls one command, and renders the thrown `BookingError` message.
3. **Services write only through `mutate()`** (or `crud`), never by mutating state directly.
4. **`lib/` is pure.** No store access, so it stays trivially testable.
5. **No component touches `localStorage`.** The store and i18n own persistence.

## Where does new code go?

| You are adding | Put it in |
| --- | --- |
| A new field on an existing record | `types/` first, then the seed, then the command that sets it. Saved browsers merge over the seed, so make the field optional or defaulted |
| A new business rule | A function in `services/hospital/`, with a test in a sibling `*.test.ts` |
| A new screen for a role | A page component in `components/hospital/` or `components/network/`, a `case` in `routes/{role}.$section.tsx`, and an entry in `hospitalNav` |
| A new role route test | Add the path to the list in `src/test/app-routing.test.tsx` |
| A new shared widget | `components/common/` (domain-aware) or `components/ui/` (primitive) |
| A new Bangla string | `lib/i18n.ts` dictionary, keyed by the English text |
| A new color | Both theme blocks in `styles.css`, registered in `@theme inline`. See `DESIGN.md` |

## Naming and conventions

- Files are `kebab-case`; screens end in `-pages.tsx` when they export several routes' pages.
- Ids use readable prefixes: `PT-1001` (patients), `REF-001`, `CON-001`, `CT-…`, `ACC-…`, `MR-…`.
- Path alias `@/` maps to `src/`.
- Formatting is defined by `.prettierrc` (`printWidth` 100, double quotes, trailing commas). Much of the existing code predates enforcement; see [testing.md](testing.md#1-lint-and-formatting).
- TypeScript runs with `strict`, `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`: index access returns `T | undefined`, and optional properties are written `?: T | undefined`.
