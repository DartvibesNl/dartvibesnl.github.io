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

## Alpha 2: measurable startup, camera geometry and connection checks
- Alpha 1 final CI run 52186898233 passed all three browser engines; main remains 15.1.
- Defer the full coach conversation/development bundle until the existing coach panel is opened, and match AutoScore recognition UI until its disclosure is opened. Existing stats shell, score entry, local data and coach routes remain synchronous. Offline precaching still includes all modules; no camera is started merely by importing its module. In-flight camera import verifies the original match and current disclosure; an import failure leaves score entry and retry usable.
- Static import graph comparison against Alpha 1: 59 to 43 distinct JavaScript files, 1,215,160 to approximately 1,003,124 source bytes (before compression). Chromium comparison against actual released 15.1 records requested script paths and uncompressed bytes using fresh contexts; no wall-clock or physical-device speed guarantee.
- Camera detects changes to native input resolution and invalidates old calibration, stops on unsupported aspect change, and handles sustained loss of ready video with explicit recalibration guidance. Permission and device failures are described without exposing raw error strings; rear-only and manual score confirmation remain unchanged. Add synthetic stream resize test; no actual phone available.
- Existing OpenAI adapter now requires an explicit model-source property from server. Shared redacted server config reports review/key/model presence, not credential values or network success. The synthetic smoke CLI requires explicit live-test intent in addition to operator review and configured credentials. Public Pages remains local coach; no real API call or deployment of a backend made. A reviewed same-origin backend and authorized provider access are necessary before live activation.
- Add a browser test using actual native RTCDataChannel/RTCPeerConnection with local SDP signaling only; no external STUN/TURN or PeerJS service contacted. Test score synchronization and unsent score recovery. This complements simulated tests but is not a two-network field test.
- All 184 Node tests and 11,764 strict coach turns passed locally; full browser CI pending on development branch.

## Alpha 3: local coach conversation & flexible practice

- Extended the existing self-reported average context with an optional normal-level baseline, distinct from current measurement, previous session, target and actual statistics. Accepts short numeric follow-ups and common misspellings; no score history is modified.
- Added a local, profile-scoped session dialogue for explicit training schedules: duration, focus, multi-focus, optional week variation, shorter blocks and rest. Existing saved training plans and games remain authoritative; suggestions do not overwrite a plan.
- Arm, wrist, shoulder and other pain/fatigue reports have priority over tournament and training requests, including immediate follow-up requests. No injury diagnosis or medical treatment; no drill action in those responses.
- Expanded practical advice on blocked targets, board maintenance, bot difficulty, pressure and repeatable observations, while retaining the existing rule knowledge and checkout calculator.
- New optional session context is backward-compatible with existing version-1 coach chats. No GPT activation, no new data upload, no changes to saves or scoring games. Cache revision 152a3 includes the new local module.

## 16.0 Alpha 1 — Personal Coach: player interview

- Optional, profile-local self-reported level, normal average, double percentage and counts, specific troublesome doubles, usual dart time and qualitative review. Existing 501 and training records stay authoritative; no fabricated data or requirement to finish a match before getting advice.
- Straightforward coaching flow: report a difficulty → identify targets (or say “everything” / “don't know”) → usual duration → an optional, bounded practice block using the existing training planner and game catalog. The normal reported duration is not a prescriptive training quota. No automatic changes to the saved statistics-based training plan.
- Follow-up on the next visit: adjust the block, discuss improvement, resume after a factual question, recall the plan, or clear the self-reported context. Pain and fatigue override practice suggestions; tournament reflection retains priority.
- Chat capacity increased from 24 to 80 messages with unchanged profile isolation and bounded online payload. Older conversations load with an empty optional personal context; model activation is not part of this release.
- Cache 160a1 includes the module; new regression and browser scenarios cover self-reported and measured information separately, unknown inputs, profile persistence, and time/target adjustment.
