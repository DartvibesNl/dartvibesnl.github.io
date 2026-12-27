# DartVibesNL 15.2 — Professional Update

Development branch only. Baseline: published 15.1 commit e18080886c4d1d09de6f3382a7d623fe64cc85a8. No new save schema or public ranking. No modification of main during Alpha 1.

## Alpha 1: searchable routes, feedback, connection resilience
- Reuse existing global search and game routes. Exact title / prefix / token / alias ranking, deduplicated route IDs, direct shortcuts to previously missing coach, camera, online, career, material, feedback, DNA and sponsor routes. Enter opens the top result; empty and unknown-query states are explicit. More offers one easy-mode search entry; existing training filter stays separate.
- Reuse the legacy feedback entry instead of collecting scores automatically. Structured category + description + optional expected outcome, preview and manual copy. Optional only: viewport size and online/offline state. No storage, invite tokens, profile, names, full URL, or user agent added automatically. Nothing is transmitted by the app. No private contact information or public ticket system.
- Keep an unsent online score draft only in room memory, same host revision; clear on score submission or revision change. Never resend an uncertain score and retain existing approved guest/reconnect protocol. Simulated transport coverage, not two physical networks.
- Camera zoom requests continue to settle even when the device temporarily stops reporting native zoom capability. Preserve immediate preview and rear-only selection; invalidate calibration when actual native zoom changes. No promise of automatic accurate scores on in-the-wild camera.
- Improve sponsor product story and possible supervised collaborations. No real partners, public contact, reach claims or payment flow; existing fictional demo remains isolated.
- Existing optional GPT adapter remains server-only, off in public GitHub Pages. Tightened synthetic smoke gate: only a successful model-sourced answer counts, not a safety fallback. Real GPT activation requires an appropriate reviewed backend and authorized provider configuration; do not copy credentials into front-end or GitHub.
- Performance: reuse already deferred specialist UI, keep global search rendered result count bounded; no unmeasured speed claim. Full native device testing and measured startup optimization continue in later alpha.
- Local: 181 Node regression tests and 11,764 strict coach conversation turns pass; complete three-browser and actual 15.1 → 15.2 native Chromium upgrade matrix scheduled on this branch. No live publication during Alpha 1.
