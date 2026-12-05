# Motion specification

Motion is used to show how care moves between people. All of it is CSS or SVG, with no animation library, and all of it stops under `prefers-reduced-motion: reduce`.

| Moment | Behaviour | Duration | File |
| --- | --- | --- | --- |
| Boot intro | Care loop draws, four care points appear, the logo settles, then a curtain wipe reveals the page. Shown once per session; "Skip intro" is always available. | 2.3 s (0.56 s reduced) | `components/brand/logo-intro.tsx` |
| Hero | A dot travels the care loop; the clinic card flips to "Accepted by Shapla" after 2.6 s. | Loop 6 s | `components/landing/cinematic-hero.tsx` |
| Scroll reveal | Content below the fold rises 26 px and fades in, 70 ms stagger, max 6 steps. Content already on screen is never hidden. | 0.7 s | `components/motion/reveal.tsx` |
| Care network | Spokes draw when the diagram enters view; the selected role's links carry a moving dash. | 1.1 s draw, 0.9 s dash | `components/landing/care-network.tsx` |
| CareLoop stepper | Each stage enters with a short rise; the evidence highlight follows the selected field. | 0.4–0.6 s | `components/careloop/*` |
| Intelligence Lab map | Dashed signal flows along the pipeline; links next to the selected step are thicker. | 1.1 s loop | `routes/intelligence.tsx` |
| Guided tour | The guide character glides to each target and a spotlight cuts out the element. | 0.5 s | `components/guide/tour-guide.tsx` |
| Dashboards | Page blocks enter with a 12 px rise, 60 ms stagger. | 0.45 s | `components/motion/reveal.tsx` |

Easing is `cubic-bezier(.2,.8,.2,1)` for entrances and linear for continuous flows.
