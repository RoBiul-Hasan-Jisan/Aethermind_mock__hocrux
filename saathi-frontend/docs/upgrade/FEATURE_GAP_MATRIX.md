# Feature gap matrix

What the brief asked for, and where it stands in the Round 1 prototype.

| Requested | Status | Where |
| --- | --- | --- |
| Landing story: hero, problem evidence, patient journey, CareLoop, ecosystem, referral, intelligence, business, privacy/SDG, judge CTA | Done | `/` |
| Guided tour that walks the whole site, in English and Bangla | Done (19 steps) | Guide button bottom-left; `src/components/guide/tour-guide.tsx` |
| Separate 90–120 s judge experience with restart, pause, previous, next, skip, exit, no login | Done (8 scenes, 14 s each) | `/judge-demo` |
| Multi-panel CareLoop with evidence-linked review | Done | `#careloop` on `/`, scene 4 of `/judge-demo` |
| Intelligence Lab flow visualisation, plus a mobile alternative | Done: animated map from 1024 px up, step list on all sizes | `/intelligence` |
| Care network: what each role does, sees and needs consent for | Done | `#network` on `/` |
| Clinic ROI estimate with stated assumptions | Done | `#business` on `/` |
| Bangla across new sections | Done; hydration-safe since this round | `src/lib/i18n-careloop.ts`, `src/lib/bn-text.tsx` |
| Reduced-motion support | Done | All new animation is disabled under `prefers-reduced-motion` |
| Dashboard navigation regrouping | Not done | Deferred: the dashboards belong to teammates and are on `main`; changing them now risks merge conflicts before the deadline. |
| GSAP | Not used | CSS and SVG animation covered the needs without adding a dependency. |
| Real AI, OCR, speech, backend | Not allowed in Round 1 | Planned for 11–20 December; see README roadmap. |
