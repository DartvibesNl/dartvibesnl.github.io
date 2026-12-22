# DartVibesNL 13.0 Alpha 1 — Data Foundation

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
- Native Playwright check attempted: Chromium launcher exists but its binary is absent in this execution environment. Browser tests are supplied but NOT passed or verified. Real quota failure, browser compatibility, responsive full-app layout and personal-save migration remain release gates.
- Existing app JS, statistics, bots, gameplay and career code unchanged. Only a link in index.html and additive Foundation cache entries/new dev cache version are integrated. No release to main.
