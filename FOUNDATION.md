# DartVibesNL 13.0 — Data & Statistics Foundation

Status: development-only; not deployed. The 12.2 storage remains the source of truth.
Open **Statistieken → Data Foundation (Alpha 1)** (opens a new tab) or foundation.html.
Use an isolated preview origin and synthetic fixtures before using personal saves.
No server, account, API key or external runtime dependency is needed.

## How to use
1. Download a private Foundation backup of the current legacy localStorage.
2. Select "Controleer lokale gegevens" to preview counts, without changing either storage.
3. Select "Maak schaduwkopie" to write a new atomic snapshot to IndexedDB.
4. Choose a Foundation JSON backup to validate it; explicitly confirm restore to replace only the shadow snapshot.
5. The ordinary app continues using the original storage. A new copy must be created after further playing.

## Data contract
- Database DartVibesNLFoundation, schema 1. Stores: raw, profiles, matches, legs, visits, darts, trainingSessions, careerSaves, careerResults, recovery, settings, conflicts, metadata.
- Local DartVibesNL keys (dartvibesnl-* and dvNN-*) are preserved byte-for-byte; unrelated origin storage is ignored. Separate IndexedDB audio remains untouched and is not included in the JSON backup.
- Projection reads local profile inventory and active profile. Unknown/orphan/account namespaces are preserved raw and not attributed to the wrong profile.
- Profile ID plus old leg ID is the primary identity. Matching summary/detail rows merge; disagreements and repeated IDs in one source are quarantined. No old rows are removed from localStorage.
- A match group is not automatically a completed match; completion is recorded only when the legacy data explicitly says so.
- Legacy segments can become dart records; no exact x/y positions are invented. Zero unknown double-attempt counts map to null. Other unclear/invalid fields are not treated as accurate.
- Old training rows often lack unique run IDs, or reuse the game ID. Their snapshot identity is source plus array position; they are not a safe cross-source unique aggregate. No speculative merges.
- Career results remain separate and unclassified, as old career logs do not reliably distinguish real and digital results. Full career data, ghosts, preferences, backup/recovery and custom game state remain in raw storage. Dedicated normalized equipment, coach plans, and live-write adapters are deferred.
- One readwrite transaction replaces all Foundation stores, including metadata. On abort the old shadow snapshot should stay intact. No automatic migration or fallback writes to legacy.
- A backup is not a full app restore: only these raw localStorage keys are exported and restoring them into legacy is deliberately not implemented. A shadow restore is a non-destructive test; retain a private exported backup if you want to keep a historical state.
- All actions are local; no telemetry, upload or logging of names/records.
- The snapshot covers the current localStorage of the current origin; a separate preview origin cannot read the live origin's saves. Never copy a real user's saves into a public repo.

## Test instructions
Node 22+ (tested with Node 24):
    node --test tests/*.test.mjs
    node --test *.mjs

For native browser tests, install Playwright locally in a test checkout and its Chromium browser, or set CHROMIUM_PATH to an installed executable:
    npm install --no-save playwright
    npx playwright install chromium
    node tests/foundation.browser.mjs

The browser test serves the branch temporarily on localhost and uses a fresh browser context with synthetic data. It tests native IndexedDB, migration/re-migration, transaction rollback, backup/restore, source preservation, reload and seven viewport widths. It never uses actual user saves.

## Verified in development
- 15 new Node tests: 10 migration/validation and 5 database control-flow tests using a transaction double.
- All four existing test files passed (9 reported top-level Node tests, including their internal simulations; bot95 ran 45,000 501 legs).
- Alpha 1 native Chromium browser tests passed in GitHub Actions run 51190899335 on Ubuntu 24.04 (synthetic saves, native IndexedDB, rollback, restore, export and seven viewport sizes). Real quota failure, Safari/Firefox compatibility, responsive full-app layout and personal-save migration remain release gates.
- Existing app JS, statistics, bots, gameplay and career code unchanged. Only a link in index.html and additive Foundation cache entries/new dev cache version are integrated. No release to main.

## Alpha 2 — Statistics Foundation (initial implementation)
- Open Statistics Foundation from the Data Foundation page. It reads a single committed shadow snapshot, never modifies it or legacy saves. Refresh rereads the snapshot; source changes require explicit re-migration.
- One pure statistics engine: weighted three-dart average, known leg-win percentage, best won leg, highest recorded possible finish, first-nine average, recorded double hit rate, 180s and score distribution. Leg wins are not match wins.
- Only individual 501 histories with known comparable rules. Old base 501/solo modes have implicit straight-in/double-out; unified X01 requires explicit rules and individual/team metadata. Older Alpha 1 copies must be recreated to include this metadata. PVP legacy team ambiguity and career-unclassified records are excluded. No claim that local history proves physical throws.
- Missing or conflicting values remain unknown; first nine and distribution require a reconciled complete visit sequence. Double rate is over recorded attempts only, not necessarily every real attempt. Coverage is shown, so partial logs are not treated as universal.
- Schema version stays at 1; newly projected legs have additive rule and team metadata. Legacy data remains authoritative. No auto-copy, no new runtime packages and no bot, training, career or scoring engine changes. No exact heatmap, simulated career stats, automatic live integration or claims about training totals.
- Test coverage: existing Alpha 1 and regression tests, eight new statistics tests, expanded native Chromium checks for the statistics preview and unchanged source storage. See the branch-only foundation-checks workflow for actual CI results. No deployment.

## Foundation Lab — next development increment
- Statistics: 7/30/90/365-day filters, previous equal-length period, weighted trend buckets. Unknown dates excluded only from dated reports; dates parsed as calendar dates without UTC timezone conversion. Duplicate identities rejected before filtering.
- Performance Lab: complete-visit coverage, 60+/100+ rates, busts, leg-average spread, early vs later full scoring visits above 170; training records are not claimed to be unique sessions. No inferred dart coordinates.
- Personal Coach: local transparent rules, selected or evidence-based focus, existing drill names and suggested practice variety. It does not claim machine learning, predict physical ability or force a schedule; no remote API.
- Career preview: validated saves from the shadow snapshot, existing ranking/qualification/calendar logic, isolated digital match preview through digital82. No new career engine, no writes to the original slot, no result in personal statistics; preview supports individual fixtures only. Full career rules, game flows, UI and existing save slots remain unchanged.
- Camera Lab: optional hook on existing AutoScore detector; separate profile-scoped, explicitly confirmed point observations, no score booking. Calibration converts image pixels into board-relative millimetres. Wire-ambiguous, corrected, manual miss and out-of-board points are excluded. Camera detector is existing pixel-difference heuristics, not a trained AI model; physical calibration, lighting, occlusion and accuracy need real-device testing. Heatmap only renders these camera observations; old scores and simulation coordinates cannot enter it. This is a separate preview, not automatic production match tracking. Camera records are included in the existing raw backup and shadow copy on explicit re-migration; real saves are not uploaded.
- Added six engine tests and extended Chromium test for filters, coach, simulated preview with no career changes, synthetic camera heatmap and camera page loading. Actual camera permission/detection is deliberately not requested in CI. No changes to legacy game.js or production deployment.

## 13.0 Beta 1 — Integration
- Main app gets a Performance Lab panel on the existing Statistics tab and Personal Coach on the existing coach panel and training menu. No new primary navigation tab. Same weighted engine, live read-only projection of known active guest-profile namespaces; no automatic migration or replacement of old history. Legacy statistics tabs remain available for compatibility.
- Coach buttons open existing game IDs (Bob's 27, 121, solo, Road to 10, scoring, Big Fish). Training suggestions are optional and rule-based; no model, paid API, or compulsory training schedule.
- Existing career UI already supports real input, digital arena and quick simulation; newly saved player results now carry physical-entry or digital origin, NPC simulation separate. Old results remain unknown; no guessing or rewriting old saves. Dashboard reports counts by source. Existing career modes, qualification/ranking logic and save slots untouched.
- Main AutoScore's optional confirmed capture attaches actual calibrated coordinates to the booked individual numeric straight-in visit only when key, score and dart count match, excluding busts, wire ambiguity, manual corrections, teams and scenario matches. No extra storage writes: the original visit save and undo path handle it; correcting a visit removes the camera attachment. Standalone camera lab remains available. Completed match visit observations appear in the live or migrated heatmap; old scores and simulation coordinates cannot be used. This is still experimental heuristic camera detection, not a trained AI model; actual camera hardware accuracy is unverified.
- Added five automated integration tests plus native Chromium main-app smoke checks with synthetic fixture data. Physical-camera tests, Safari/Firefox, full real-hardware and every legacy game interaction remain release gates. No main deployment.
