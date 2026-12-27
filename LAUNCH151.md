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
