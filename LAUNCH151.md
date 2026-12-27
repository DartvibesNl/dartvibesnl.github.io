# DartVibesNL 15.1 Launch Ready — Alpha 1

Baseline: published RC6 commit 3be3a8ceaa70bade9d11111492337e02a6fd6b5f. New development branch; main unchanged.

## Changes and audit findings
- Local play previously exposed search only in the extended game catalogue; a direct search now opens existing game routes using common Dutch/English names (501, Tactics, Halve-It, Around the Clock, etc.). No new game state or engine.
- Training search previously matched literal title and ID only. Shared, accent-insensitive token matching understands common aliases and category names; an explicit clear button resets filters. Category tabs support keyboard arrows/Home/End and a single tab stop. Returning through the existing lab back route restores the search when applicable.
- Expanded catalogue uses the same matching helper, retaining existing family and favorites controls. Search results are only presentation; no new localStorage keys or migration.
- Keep Easy automatic, existing match setups, score keyboards, saves, bots, stats, training and career routes. Updated cache name and existing asset versions.
- Current UX audit: existing input path is not a single engine across all modes (X01 numeric, Cricket/Clock segment input, older drills and mini-game dialogs). Preserve that semantic distinction. Broader input and fullscreen work must be tested per mode, not by replacing rules with a universal score field.
- Settings already use four grouped pages and advanced disclosures; avoid another settings system. Stats, material and tournaments use their existing local data. Existing camera vision is calibrated local detection, not a fully validated multi-camera system.
- Coach already has a server-only OpenAI adapter, moderation, strict opt-in and local fallback. GitHub Pages cannot host the API. Alpha 2 production enablement needs an approved authenticated server, secure configuration, abuse controls and a privacy review; no secrets on the client.
- Alpha 3: physical rear-camera and native zoom testing; continue manual score confirmation when detection is uncertain.
- Alpha 4: actual two-device/network test of private invite and reconnection; no promise of reliability before testing.
- Alpha 5: measured load performance, accessibility and a neutral sponsor information page (no invented partners, endorsements, or public personal data).
- Beta: full gameplay, upgrade and install checks on real devices, including existing save recovery and cache upgrades. No global ranking.

## Verification
Local Node suite: 165 passing, 0 failing. Strict coach audit: 11,764 turns, 0 exceptions/failures. Local Chromium launcher has no installed binary; actual Chromium, Firefox and WebKit verification is delegated to the development branch GitHub Actions matrix, including the new search tests and all pre-existing browser suites. No production release in Alpha 1.

## Alpha 2 — Coach Foundation
- Existing optional OpenAI Responses adapter remains server-only and disabled on GitHub Pages. No public backend, account, API key, external request or billing was configured. Actual GPT model availability has not been verified.
- Send only an allow-listed conversation topic, stage and phase (plus scope/duration/symptom/review-step where known), never the raw saved memory, calendar, profile identifier, notebook or score log. A short answer can refer to the current local coach question without sending old transcript text.
- Recent context is opt-in per session and profile, off by default. If enabled, up to six complete recent pairs with recognizable sensitive content excluded; earlier AI prose is replaced with the canonical local reply to avoid feedback loops. This is a conservative filter, not a guarantee of anonymity. Data sharing still requires informed consent and an authorized operator.
- Client preflight keeps recognizable private information local; server repeats the check. Moderated/blocked replies are explicitly labelled safety responses, not model-generated advice. They preserve previous local state, never offer an action, and remain distinct from actual provider responses.
- Cancel a pending AI reply and use the local answer immediately. No score, plan, memory or save schema changes; local facts and action routing remain authoritative.
- Verified Alpha 1 CI: Chromium, Firefox, WebKit all pass. Alpha 2 local Node suite: 169 passing, strict coach audit 11,764 turns, zero failures/exceptions. Extended mock-provider HTTP/browser tests cover context opt-in/opt-out, cancellation, consent, outage and local arithmetic.
- Remaining before a production GPT connection: adult-authorized hosted backend with real authentication/abuse limits and protected secrets, reviewed privacy/retention and billing limits, real-model evaluation with synthetic prompts. Existing loopback preview must not be exposed publicly. Main untouched.

## Alpha 3 — Camera AutoScore
- Alpha 2 CI finished successfully on all three engines. Alpha 3 reuses the established rear-camera capture, perspective calibration, motion analysis and explicit score confirmation; no new scoring or save engine.
- Direct 1×/2×/3× shortcuts alongside existing intermediate zoom choices. Display fallback is immediate and centers around the known bull (or image center), preserves the original sampled image and calibration. Actual camera constraints are queued, clamped to device capabilities and disallow recording while changing. Actual optical/sensor zoom resets stale geometry and requires fresh calibration. The zoom label distinguishes hardware and display zoom.
- Five-point progress and undo for a misplaced tap; buttons temporarily deactivate when camera or zoom is not ready. Cancelled or stale camera permission requests release returned tracks, and page visibility stops pending or active camera access.
- Standalone Camera Lab introduction shortened; calibration guidance is available on demand. No images are saved or uploaded by recognition; no automatic score booking. Manual corrections and uncertain points remain excluded from camera heatmaps.
- Local tests: 172 passing; strict coach audit 11,764 turns, zero failures. New synthetic browser checks cover quick zoom, calibration undo, native zoom invalidation, rapid changes, and cancellation of pending permission. CI pending. Actual rear camera lenses, native zoom and recognition in real lighting still require device tests; this is not a trained vision model and there is no claimed accuracy percentage.

## Alpha 4 — Online Multiplayer
- Alpha 3 CI completed successfully on Chromium, Firefox and WebKit.
- Existing private invitations, manual host approval, score rules, local friends-league records and spectator feature are retained. The transport being open no longer means scoring is permitted; both sides pause until the approved session has been verified.
- A guest action waits for a new host revision before another action can be entered. If confirmation is lost, the guest reconnects after eight seconds and receives the authoritative score; uncertain scores are never automatically resent. Duplicate equal-revision snapshots on an active connection no longer reset input.
- ICE failure after approval triggers the existing bounded reconnect path. Closing and replacing connections clears pending score timers, and both sides wait for verified authorization before scoring again.
- Extended simulated two-page browser test covers lost acknowledgement, duplicate snapshots and scores, post-approval ICE failure, delayed reconnect authentication and mobile widths. No new networking provider, accounts, room directory, persistent data schema or game rules. Real two-network connectivity and physical-device testing are still outstanding; the existing public signaling/relay is not under DartVibesNL control.

## Alpha 5 — Launch Ready
- Alpha 4 completed green on Chromium, Firefox and WebKit. Main remains at the previously released RC6.
- Home no longer waits for the decorative 720 ms splash animation. The specialist platform UI (14,174 raw bytes before compression) is requested only when opened; the existing gameplay engines and shared analysis modules still load as before. Cancellable loading dialog and profile/active-match guard prevent opening stale screens. No measured real-device time improvement is claimed.
- Coach navigation removes an extra immediate refresh. Performance Lab avoids drawing the trend or heatmap DOM while that analysis is hidden and avoids rebuilding the hidden lab-plan panel; entering the relevant category renders current data. No changes to the report's calculated metrics.
- More darttools groups the existing routes under play/tournaments, training/coach, stats/analysis and equipment/camera; retains all routes, Easy defaults and explicit custom home choices. Narrow screens use readable 44 px training-category buttons in three columns.
- Current-cache exact versioned assets are cache-first after a successful install; HTML and unversioned imports stay network-first with offline fallback, API/write/cross-origin requests bypass the worker. Cache denial does not block online use. No new storage keys or save migration.
- Standalone product/sponsor information page from More; uses the existing logo, truthful description, no partner logos, invented reach figures, personal contact data, payment form, or unconfirmed sponsorship. No external traffic or profile writes. Existing fictional in-app demonstration is unchanged. An approved business contact must be supplied separately before publication as a sponsorship contact page.
- Verified locally: 174 Node tests (including service-worker cache policy with mock fetch/cache), 11,764 strict coach-audit turns with no failures. Browser matrix tests the deferred module, category grouping, sponsor-page viewport sizes and no profile writes; real device performance, service-worker upgrade on installed devices, native camera and two-network WebRTC still need field tests.
- First Alpha 5 browser run passed the new sponsor and deferred-load checks on all three engines, but the existing reopened-material assertion read the checkbox count before the async dialog appeared. The test now waits for the opened dialog and still requires both persisted sets; application behavior unchanged. Fresh CI run required.
