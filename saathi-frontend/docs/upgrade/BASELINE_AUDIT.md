# Baseline audit (before this upgrade)

Recorded from the deployed prototype before the CareLoop work. Screenshots: `qa/baseline/`.

| Area | Finding |
| --- | --- |
| Story | The landing page listed features but did not follow one patient through a full follow-up. |
| Judge path | No short, self-running walkthrough; judges had to log in to dashboards to see anything. |
| AI explanation | No page explained which steps would use AI, which use plain code, and where people decide. |
| Consistency | Repeated lab test priced at BDT 850 in one place and BDT 900 in another; the README pointed to an old deployment URL and had a placeholder for the video tool. |
| Bangla | New sections and the guided tour stayed in English when Bangla was selected. |
| Accessibility | Lighthouse flagged low-contrast stat numbers, malformed definition lists and a skipped heading level. |
| Tests | The unit test suite failed to start on Node 25 because of a `localStorage` probe. |
