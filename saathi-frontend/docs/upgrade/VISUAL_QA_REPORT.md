# QA report (5 December 2026)

All checks ran against the production build. The final pass ran on https://saathi-hocrux.vercel.app.

## Automated suites

| Suite | Scope | Result |
| --- | --- | --- |
| Responsive and interaction QA (Playwright) | 11 routes × 7 widths (320, 375, 390, 768, 1024, 1440, 1920 px) with reduced motion. CareLoop stepper, evidence highlight and accept, care network, guided tour keys, Bangla toggle, Intelligence Lab, back/forward, 404, every internal link | 185 / 185 pass |
| Route crawler (Playwright) | 83 routes (public pages plus every dashboard route for six roles) at 390 and 1440 px; clicks up to 12 buttons per page at 1440 | 0 page errors, 0 console errors. 3 overflow findings on `/judge-demo` at 390 px, fixed and re-verified |
| Bangla hydration check | `/`, `/login`, `/intelligence`, `/judge-demo`, `/doctor`, `/doctor/patients`, loaded fresh in Bangla | 0 errors, no English left in main content |
| Unit tests (Vitest) | 62 tests | 62 pass |
| TypeScript | `tsc --noEmit` | 0 errors |
| ESLint (changed files) | | 0 errors, 7 warnings (dev-only hot-reload notices and one deliberate effect dependency) |

## Lighthouse 12, live site, landing page

| | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Desktop | 93 | 100 | 96 | 100 |
| Mobile (simulated slow 4G) | 71–76 | 100 | 96 | 100 |

Baseline before this round: desktop 96 / 89 / 96 / 100, mobile 75 / 89 / 96 / 100.

## Bugs found and fixed in this round

1. React hydration error (#418) whenever a page other than `/` loaded in Bangla. The Bangla text and digit converters rewrote server-rendered text before React had hydrated it. They now wait until React has committed each node.
2. Horizontal overflow at 320–390 px on `/login` (header and both grid columns), on `/intelligence` (header) and on `/judge-demo` (scene rail).
3. On mobile, the floating guide and assistant buttons covered the judge-demo controls. They are now hidden on that page.
4. The judge-demo scene rail did not follow the current scene on mobile.
5. Step codes such as "P0" became "P০" in Bangla. Digits attached to Latin letters now stay as they are.
6. Intelligence Lab map: names were cut off and the right-hand turn was clipped.
7. The hero headline started invisible, which delayed the largest paint on mobile. It now slides in without fading.
8. Test setup crashed on Node 25; heading order, list markup and contrast issues flagged by Lighthouse.

## Not covered

Safari/WebKit could not be installed on this machine, so testing used Chromium only. No testing on physical devices.
