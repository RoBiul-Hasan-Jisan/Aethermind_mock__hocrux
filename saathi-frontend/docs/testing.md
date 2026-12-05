# Testing

## Running the tests

```bash
cd saathi-frontend
npm test                 # vitest run (once)
npm run test:watch       # watch mode
npx vitest run src/services/hospital/network.test.ts   # one file
```

Stack: Vitest, Testing Library, jsdom. `src/test/setup.ts` provides the browser APIs jsdom lacks (`scrollTo`, `matchMedia`).

## What is covered

59 tests in 4 files.

| File | Tests | Covers |
| --- | --- | --- |
| `src/services/hospital/network.test.ts` | 11 | Passport lookup, consent approve / decline / revoke / expiry, the full referral journey, rejection, CareLoop overdue rules, stock freshness |
| `src/lib/hospital-scheduling.test.ts` | 2 | Serial and slot calculation |
| `src/lib/theme.test.tsx` | 2 | `useSaathiTheme`: persists the choice to `saathi.dashboard-theme` and toggles the `dark` class |
| `src/test/app-routing.test.tsx` | 44 | Every role route and nav path resolves, including `/doctor/consult/$id` and the not-found fallback |

The domain tests run against the real store with the real seed, so they double as a check that the demo data supports the journeys the product claims.

## What is not covered

| Gap | Risk |
| --- | --- |
| `appointments`, `clinical`, `billing`, `operations`, `permissions` services | Booking limits, prescription amendment and payment rules have no automated check |
| Accounts (`selfRegisterPatient`, `selfRegisterDoctor`, sign-in lookups) | Phone matching, duplicate checks and BMDC handling are untested |
| Landing page, sandbox, ROI estimator, live walkthrough | Pure presentation with hard-coded numbers; nothing guards them |
| Component rendering and interaction | The consent gate on referral summaries (`canReadSummary`) is a view-layer rule with no test |
| End-to-end browser flow | Role switching and cross-tab sync are verified by hand only |
| Accessibility | No automated axe or keyboard checks |
| Coverage reporting | Not configured |

Suggested next tests, in order of value: the `scheduleReferral` guard (decide whether `sent` is allowed, then pin it), `canReadSummary` with active, expired and revoked consent, account registration (duplicate phone, 10-digit tail match, BMDC upper-casing), and appointment serial limits.

## Writing a test

Domain rules need no rendering. Call the command, then read state back.

```ts
import { beforeEach, expect, it } from "vitest";
import { getHospital, resetHospitalData, setSession } from "@/services/hospital/store";
import { createReferral, acceptReferral } from "@/services/hospital/network";

beforeEach(() => resetHospitalData());

it("creates a referral for a linked doctor", () => {
  setSession({ role: "doctor", userId: "doc-01" });
  const ref = createReferral({ /* patientId, toClinicId, toSpecialty, reason, urgency, summary */ });
  expect(getHospital().referrals.find((r) => r.id === ref.id)?.status).toBe("sent");
});
```

Conventions: reset the store in `beforeEach`; pass an explicit day to date-dependent helpers (`consentState(c, "2026-12-04")`) instead of faking the clock; add a route to `app-routing.test.tsx` whenever you add a route file.

## Verification log

Run on 2026-12-04, Node 22, with the updated project (dependencies unchanged, 515 packages from `npm ci`).

| Check | Result |
| --- | --- |
| `npm test` | **59 / 59 pass** in 4 files |
| `npm run build` | Succeeds |
| `npm start` | Listens on `http://localhost:3000/`; `/` and `/login` return 200 |
| `npm run lint` | About 2,300 errors, all `prettier/prettier`, plus 18 warnings |
| ESLint with `prettier/prettier` off | **0 errors**, 18 warnings |

## Known issues

### 1. Lint and formatting

The code does not follow `.prettierrc` (`printWidth` 100), so ESLint, which runs Prettier as a rule, reports every long line. The errors are auto-fixable:

```bash
npm run format        # rewrites most files; commit it on its own
npm run lint
```

Do this as a **separate formatting-only commit** so it does not bury real changes in review. After that, add `npm run lint` to CI.

### 2. Referral ordering

`scheduleReferral` accepts `sent` as well as `accepted`, so the *accept* step can be skipped, while the error text says to accept first. Decide intent, adjust the guard or the message, and add a test.

### 3. Unused font import

`src/styles.css` still imports Bricolage Grotesque (and `package.json` still depends on it), but the design tokens now use Plus Jakarta Sans and Inter. Remove the import and the dependency to drop the unused font files from the build.

### 4. Third-party font request

Inter and Plus Jakarta Sans are loaded from Google Fonts in `src/routes/__root.tsx`. This conflicts with a strict "no external requests" claim. Self-host them through Fontsource, as Noto Sans Bengali already is, if that claim matters for the pitch or for privacy.

### 5. "BMDC-verified" wording

The login page metadata describes doctors as BMDC-verified, but the code only checks that the number is present and unique. Reword it, or add a real check when a backend exists.

### 6. Design documentation is stale

`saathi-frontend/DESIGN.md` still describes Geist fonts, a "Saathi Clinic AI" name and a `PRD.md` that is not in the repository. Update it to match the current teal design system.

## Suggested CI

```yaml
- run: npm ci
- run: npm run lint
- run: npm test
- run: npm run build
```
