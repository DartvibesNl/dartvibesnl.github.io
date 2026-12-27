# DartVibesNL 15.0 — Simple Platform alpha roadmap

All work is based on tested 14.3 Alpha 5. Main stays untouched. Keep one entry point and reuse established score, career, backup, TV pairing and tournament game engines. Do not copy external product databases, invent prices/specifications, or enable public accounts.

| Alpha | Scope | Status in this development snapshot |
|---|---|---|
| A1 Simple Navigation | Home expandable "Meer darttools", tools grouped in one short hub, advanced Performance Lab collapsible, same game entry/input routes | implemented first slice; full site usability review remains |
| A2 Equipment Lab | Manually maintained local catalog, owned/test/wishlist/tested, brand/name/weight/grip filters, price/weight/grip/brand sorting, up to 3 sets with user-selected comparable fields, source and date | implemented local slice; no imported manufacturer catalog, no live prices, no inferred grip grades and no automatic historical setup attribution |
| A3 Match Intelligence | Verified 501 logs: first vs last leg AVG only with reliable within-match order, finish opportunities | implemented read-only slice; pressure, intended routes, opponent context and comebacks require verified additional data. Existing Tactical Lab, Coach and DNA retained |
| A4 Tournament Center | private local round robin 2–16 players, board/wave schedule, manual valid results and standings, correction | implemented local slice; existing tournament games are linked, not replaced. Knockout phase, live shared input/QR, exports and multi-organizer access later |
| A5 Match Stats Live | weighted average, first nine, recorded doubles, highest finish, cumulative visit bands, current legs/sets; existing match reports retained | implemented X01 local slice; complete historic coverage varies |
| A6 Multi-Screen | build on current same-device TV and invite-based peer TV; show summary stats | implemented optional metrics on existing display transport; real two-device/network and camera validation still needed; no public stream or new chat |
| Later: World Ranking | Deferred at the owner’s request until there is an active player community | Excluded from the 15.0 Alpha menu. Local tournament standings remain in Tournament Center. |

No save migration required. New key `dartvibesnl-platform15-<profile>` is included in existing raw Foundation backup; existing scores/coach/career stay unchanged. Product data is user-entered and may be incomplete. Unknown is not zero. No real GPT enabled. Original 14.3 coach remains.

Alpha follow-up: removed the redundant ranking tab; distinct CSS class for Live Stats so the camera button remains uniquely selectable; new browser regression checks the local standings without a global ranking tab. No data migration.

## Alpha 3 — Simple controls
- Numeric keypad: clear and backspace have distinct accessible labels; identical score-entry logic, including hold-to-remainder, remains intact.
- Match preparation: input method is in the basic game settings; advanced controls remain available under More settings.
- Profile: specialist match settings and appearance editors are grouped in collapsed sections. Controls retain their identities, handlers and stored values.
- Equipment: optional specifications are grouped separately; brand, model, weight, grip, price and list remain visible.
- Regression tests cover the keypad, disclosure and material form; native browser testing remains required. No main publication.

## Alpha 4 — overlap audit and camera
| Idea | Existing owner | Alpha 4 / follow-up |
|---|---|---|
| Replay Intelligence | Coach Lab match review, legacy Replay | Added verified turn list with score/rest/darts; no guessed routes. |
| Tournament preparation | Coach conversation tournament journey | Already supports date, later follow-up and training suggestions; day-by-day calendar remains a follow-up. |
| Equipment Testing | Coach Lab A/B test, Equipment catalog | Direct link to existing test; exact repeated tests weighted by dart count. No duplicate data store. |
| Adaptive Training | Coach plan and progress review | Already adapts suggestions to recent measured results; automatic difficulty adjustments per drill remain later. |
| Smart Rivals | Ghost Mode, bot profiles and calibrated bot engine | Existing playable replay ghosts, no duplicated engine; learned bots remain later. |
| Player Evolution | Player DNA history, compare, period settings | Already implemented. |
| Academy | Hub lessons and Coach quiz | Already implemented; expanding curriculum later. |
| Records Museum | Performance Lab records, home records, Wrapped | Existing data; dedicated record timeline later. |
| Broadcast Studio | TV sync / live X01 statistics | Existing feature; real two-device validation later. |
| Custom Game Creator | Creator / Mijn trainingen | Existing creator; general arbitrary game engine later. |
| Dart Journal | Coach Notebook | Search and category filter added to existing local store. |
| Personal Dashboard | Home and dashboard preferences | Existing settings; modular widgets later. |

Camera: request facingMode exact environment (no front-camera selector or fallback); explicitly reject a known front camera. Zoom 1, 1.5, 2, 2.5 and 3 immediately; native track constraints where supported, visual fallback otherwise. Native zoom changes require fresh calibration because the camera geometry changes. Preview-only zoom preserves calibration and uses full original detection image. No automatic score booking. Strict rear selection may prevent desktop webcams from working. Tests use synthetic streams, not physical phones. Main unchanged.

## Alpha 5 — personal development
- Tournament calendar uses the one existing coach event, preserves preparation focus and builds an optional, bounded final-week schedule, including rest days and links to the existing games. No separate calendar data store or notifications.
- Adaptive coaching evaluates recent validated Road to 10 sessions with the same 10-point goal, selects a target (20/19) only using sufficient evidence or alternates for data coverage, and pre-fills the existing game setup without overriding active training. Also suggests an exact 121 starting target where at least five recorded attempts show room for improvement; the user sets that starting target. No inferred hit rate, no change to game rules or score engines.
- Record timeline within existing Performance Lab records category: date-grouped improvements to best 501 leg/highest finish and milestones for verified 180 visits. Unknown/future dates and simulated legs excluded; historic coverage is reported. The selected display period filters the all-time dated progression.
- Updated tests for calendar, recommendations, record progression and browser routes. No new storage keys; one optional preparation focus field is backward-compatible.

## Alpha 6 — Smart Rivals, academy and home
- Fixed the Alpha 5 browser regression: Road to 10 target selector now has an unambiguous accessible label.
- Smart Rivals offers several level presets from the existing 20–90 bot range, using at least five valid recent 501 legs; a clearly labelled default is used otherwise. Reuses normal match preparation, does not overwrite or launch a save. Ghost remains the exact historical replay mode; no new learned bot engine.
- Academy extends the existing six indexed lessons to fourteen with category filters, tracked completion and a direct link to the existing coach quiz. Old completion indices are unchanged.
- Home configuration is profile-specific, permits hiding/reordering tiles and adding optional shortcuts, and uses the existing record visibility control. The main 501 shortcut and main navigation remain available. No public ranking.

## Release candidate 1 — launch finish (Alpha 7–9 combined)
- Optional Start hier guide links to existing 501, training, Coach, installation and backup; no forced dialog or automatic permission request.
- Result card reuses match report and live X01 statistics, with a privacy-first preview, optional player names, PNG export and text copy. Incomplete/archive coverage is clearly labelled; no invented checkout or average.
- Live Stats links to existing local and QR-connected TV modes. Online joins validate links/codes immediately and support Enter and optional clipboard paste; private approval and connection protocol are unchanged.
- Coach recognizes short follow-up questions about the selected drill and time-limited training without a known focus. The offline coach is still not equivalent to a configured GPT backend.
- Local tests: 150 passed; strict coach audit 11,764 turns, zero exceptions. Browser regression workflow required before release. Physical rear-camera zoom/dart detection and actual two-device signaling remain manual checks. No global ranking or main deployment.

## Release candidate 2 — clarity and completeness
- Chat is first; detailed privacy and memory information remain available on demand. Example questions close after the first successful send. Blank messages get an explicit hint, while status feedback survives ordinary focus refreshes.
- Expanded casual greetings and acknowledgement variants. Short follow-ups about the selected drill now include concrete instructions from existing game rules, with no different scoring engine or automatic plan writes.
- Restore 180 count on the match result card when every included player-leg has a recorded counter. Missing/invalid counters are unknown rather than zero. No changes to the archive, scores, or migration.
- Local tests: 152 passed. Strict conversation audit: 11,764 turns, zero exceptions. Remote GPT remains disabled until safe production activation. No main publication.

## 15.0 RC4 — eenvoud & ontwikkeltools
- Replay opent de bestaande opgeslagen chronologische X01-beurten rechtstreeks; ontbrekende logs blijven onbekend.
- Training op maat opent het bestaande adaptieve Coach Lab, met het bestaande plan en oefeningkeuze. Favoriete training is direct bereikbaar vanaf Start hier.
- Player DNA toont volgende mijlpalen op de bestaande schaal (geen tweede ratingsysteem).
- Toernooi Center bevat een privé, lokaal evenementenlogboek; bestaande pouleplanning toont voortgang en de volgende wedstrijd. Versie 1-saves zonder evenementen blijven leesbaar.
- Wrapped ondersteunt ook een seizoen van 1 juli t/m 30 juni, inclusief vergelijking met vorig seizoen.
- Demonstratie gebruikt uitsluitend fictieve gegevens in een dialoog, zonder writes naar het spelersprofiel; geen live GPT- of camerademonstratie.
- Cloudsync blijft niet actief: de bestaande lokale back-up dekt alleen de eerder ondersteunde onderdelen en is geen complete synchronisatie. Geen openbare wereldranglijst toegevoegd.
- Lokale tests: 155 geslaagd en 11.764 coach-auditbeurten zonder fouten. Playwright lokaal kon niet starten door een ontbrekend Chromium-binary; de ontwikkelbranch-CI moet alle drie browsers verifiëren.

## 15.0 RC5 — Easy automatisch
Zie PRODUCT-AUDIT155.md voor de audit per groep spelmodi en functie. Easy is de standaard per profiel, Advanced optioneel en onthouden, eerdere expliciete thuisindeling blijft behouden. Focus op minder dubbele schermen: hoofdtegels, oude statistieken, oude coachbediening, specialistische tools en carrièreopties. Handmatige treffers en dubbelmatrix krijgen eigen labels. Herstel carrière-editor tab. Geen score- of savemigratie. Lokale tests: 156 geslaagd, 11.764 coach-auditbeurten zonder fouten; browser-CI volgt.

## 15.0 RC6 — ontwikkeluitbreidingen
- **Werpvideo Lab:** selecteer een eigen lokale video, vertraag, stap ±0,1 seconde, markeer loslaatmomenten en vergelijk intervallen. Optionele lokale pixeldifferentiëring in maximaal acht seconden geeft bewegingstijdstippen als suggesties; geen getraind posemodel, automatische worpherkenning of lichaams-/techniekdiagnose. Geen video-upload of opslag; object-URL wordt bij sluiten ingetrokken.
- **Persoonlijke finishes:** calculator en bestaande alternatieve routes tonen alleen geldige kortste double-out routes met ten minste tien expliciet geregistreerde eigen X01-doelpogingen op de laatste dubbel. Geen afgeleide doelen uit totaalscores, geen team- of onbekende regeldata, geen autonome wijziging aan checkoutvoorkeuren. Nieuwe JDC/Double Trouble-tellingen sluiten de tweede speler uit; oude gemengde dubbeldata wordt niet gebruikt voor deze aanbeveling.
- **Trainingsstatistieken:** selectie per spel boven de oorspronkelijke opgeslagen resultaten. Geen combinatie van score, darts, doelen en percentages in één AVG. Oude detaildekking is beperkt.
- **Game Creator:** bestaande scoringcreator uitgebreid met minimaal/exact doel, instelbare plus- en minpunten, geldige beurtscores, undo vóór definitief opslaan; eigen oude games houden dezelfde +1/0-regel. Checkout en doelvak blijven in Mijn trainingen.
- **Toernooi Center:** opgeslagen lokale poulestand op groot scherm; afgeronde poule kan 2/4/8 geplaatsten voorbereiden in bestaande knock-outengine (geen automatische overschrijving, gelijke kwalificatiegrens vereist handmatige beslissing). Geen externe live broadcast of echte wedstrijdstatistieken verzonnen.
- **Autoscore:** stabiliteitsdiagnostiek en één automatische hercontrole bij een onzekere kandidaat; handmatige scorebevestiging, 1–3× en bestaande heatmapregels intact. Nog fysieke tests vereist voor nauwkeurigheid en zoom.
- Tests: 161 lokale tests, 11.764 coach-auditbeurten zonder fouten; nieuwe browserchecks op werpvideo-ingang, creator, TV-overzicht en eerdere spelregressies. RC5 was volledig groen in Chromium/Firefox/WebKit. RC6 staat alleen op de ontwikkelbranch.
