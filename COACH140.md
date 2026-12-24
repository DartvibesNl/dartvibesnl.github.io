# DartVibesNL 14.0 — Coach Alpha 1

- One chat inside the existing local Personal Coach; no changes to match engines, saves or plans.
- Deterministic Dutch conversation with explicit topic/stage, clarification for low throws vs entry angle, material comparison suggestions, real statistics when available and existing exercise links. No generative model or technique diagnosis.
- Last 12 conversation pairs in a dedicated localStorage key `dartvibesnl-coachchat14-<profile>`; validates schema and keeps invalid data until explicitly cleared. Foundation raw backup includes the key; no IndexedDB schema migration. No network/API keys. Clearing targets only the active conversation.
- User text is rendered with textContent, not HTML. Mobile layout has a scrollable transcript and large input. Existing coach, training and performance reports remain unchanged.
- Unit tests cover context, missing data, profile isolation, backup, clearing and bounded storage. Branch-only GitHub Actions run old regression suites and new coach browser tests on Chromium, Firefox and WebKit.
- Limitations: fixed intents in Dutch, not free-form LLM reasoning; no automated material experiments or video analysis yet. The local browser binary is unavailable in this workspace; native browser verification is delegated to the branch CI.

## Alpha 1b — Tournament follow-up

- One local, profile-scoped tournament with date, tentative/confirmed status, outcome, and reported training focus. Older chats read without migration writes.
- Preparation uses the existing statistics coach. If no date is given, the next day asks whether the tournament happened, not assuming it did. Explicit dates, rescheduling and cancellation are supported.
- The first coach visit after the date shows a follow-up question with response choices; no notifications or background tasks. It asks for the main difficulty, then proposes a plan using existing drills.
- Explicit confirmation is required to replace a saved plan; evidence is labeled self-reported. The existing progress tracker stays authoritative. Automatic focus uses current recorded statistics.
- One event at a time; a new tournament replaces the completed or cancelled event. Chat reset also clears the event, not saved training plans. No real LLM or automatic tournament scoring.

## Alpha 1c — Offline darts knowledge

- 28+ rule, equipment, training and terminology topics plus targeted handlers for measurements, scoring, statistics, tournament organizations and checkout calculations. Verified information cites NDB, DRA, WDF (2018 board specification), DARTSLIVE, ADO and other relevant references directly in the chat. No live rankings; unsupported questions fall back to the existing coaching logic.
- Steel-tip measurements distinguish board face to oche, bull height and diagonal; electronic DARTSLIVE distances are separately labeled.
- Checkout questions invoke the authoritative game checkout calculator (including custom routes) and verify the returned route length, score and final double/bull before showing it. No duplicated route engine.
- Whitelisted source IDs are stored optionally on coach messages, compatible with earlier chat/tournament saves. No fetched code or source HTML; only static links.
- Tests cover Dutch questions and common typo, board rules, game mode definitions, custom routes, unknown responses, safe persisted sources and unaffected tournament/coach memory. Browser integration checks real calculator and source links.

## Alpha 1d — Game rulebook and recommendations

- Build 72 searchable game routes/variants and tools from the actual current legacy menu, unified modes, arcade catalog and club games plus verified standalone routes. Coverage test checks every current family ID and both new catalog categories. The obsolete perfect-leg route is excluded, and duplicate legacy clock routes are represented by unified Around the Clock.
- Added verified rule supplements where older summaries omit details or disagree with the engine, e.g. Bob's 27 includes bull, Pressure Training adjusts the next target, 99 Darts has input variants, and standalone WK currently runs 128 players/seven rounds. Existing games and score logic are unchanged.
- Coach explains named games, compares two games, recommends existing exercises for a training goal, and provides an expandable searchable/filterable rulebook with direct route buttons. Current custom training parameters still depend on the user's actual settings.
- Existing checkout, tournament and personal coaching take priority for relevant requests. No new game engine, network service or generative AI.

## Alpha 2 — Coach Lab

- Progress: comparable recorded 501 legs in two 30-day periods, weighted average and recorded doubles; minimum sample thresholds of five legs and twenty double attempts per period. Undated legs are excluded.
- Match Review: selects actual recorded games/legs, distinguishes scoring and finishing turns where complete logs exist, preserves unknown values, and does not infer a player's intended target.
- Adaptive training uses the existing personalized Coach and plan engine, with user confirmation before replacement.
- Equipment A/B compares equal dart counts and a single declared change using manually entered target hits; no automatic technique diagnosis, camera measurements or causal claims.
- Tournament Journey archives the completed self-reported reflection on request, reusing existing event follow-up rather than duplicating it. Only one active event is supported.
- Notebook holds up to 50 explicit local notes per player profile, plus 30 tests and latest Academy quiz result. Chat can propose a note, but cannot save it without confirmation. Existing score and career saves are untouched.
- Academy quiz: 12 questions, explanations, local latest result. All five lab tabs reuse existing game routes.
- Added deterministic unit tests and expanded browser integration, including waiting for the asynchronously rendered game rulebook. Local regression suite: 80 passing tests. Browser checks run in branch CI; no main release.
- The coach is still an offline intent-based system, not an unrestricted language model. Manual A/B experiments cannot diagnose equipment or throwing technique.

## Alpha 3 — Conversational Intelligence

- Adds a local contextual router without a new save schema: persisted active training topic and recent conversation pairs supply context for short follow-ups. No network, external API key or unrestricted LLM.
- Recognizes contrasting self-reported strengths and problems, selected double targets, common Dutch misspellings, short progress feedback, drill rationale, alternative exercises, and available time. Multiple ambiguous goals prompt a choice.
- Explicit requests to use saved goals read the existing Notebook, and distinguish observed statistics from the player's own statements.
- Checkout follow-ups reuse the existing verified checkout calculator and the immediately preceding calculator response (including after reload); topic changes do not reuse an old score. Singular Dutch pijl is supported.
- Existing tournament, game rulebook, knowledge, and health guard routes retain priority. No scores or notes are silently saved. Profiles and save format are unchanged.
- Five new unit tests plus expanded cross-browser interaction tests. Local suite: 85 passing. Alpha 2's previous CI completed successfully; Alpha 3 requires its own CI.
- Limitations: supported Dutch phrasing only; not a generative language model or motion-analysis tool. No inference of technique or medical causes from scores.

## Alpha 4 — Coach Accuracy

- Answers personal First 9 and 180-count questions using the existing statistics engine. First 9 includes only legs with verified opening visits; 180-count explicitly reports complete visit-log coverage, excludes other modes, and distinguishes missing data from measured zero.
- Explains standard three-dart bogeys, including the arithmetic behind 169. No additional checkout engine.
- Recognizes self-reported repeated misses in 1/5, asks whether 20 was the intended target and suggests an existing drill without diagnosing technique.
- Adds an optional validated exercise ID to the existing profile-scoped chat save. Old saves load without migration; alternatives, follow-up explanations and time-budget prompts keep the current exercise. New topic clears unrelated drill context. Alternatives cycle through actual existing routes only.
- Adds direct regression cases for the five issues discovered in the exploratory 32-question audit, including reload and incomplete statistics; 88 local tests pass. Browser tests extended, pending CI.

## 14.1 Alpha 1 — Self-reported averages and conversational practice
- Handles natural statements such as "Ik gooi 55 gemiddeld", Dutch decimals and short follow-up answers (match/training, number of legs, desired average). Explains reported change without inferring a trend or cause.
- Stores optional validated report context with the existing profile-scoped chat; it never creates or modifies actual score records. Old chats remain readable. Distinguishes recorded stats from what a player tells the coach.
- Can ask the player's focus and recommend actual existing exercises. Generic statistical definitions, checkout calculations, health guard and tournament handling retain priority.
- Four new unit tests plus browser integration for the exact reported problem and reload. 95 local tests pass. No generative model or unrestricted conversation.

## 14.1 Alpha 2 — Everyday coaching reports
- Recognizes natural match outcomes, self-reported doubles (misses, hit/attempt counts and percentages), finishes, scored 180s and good/bad sessions. Asks focused questions and offers existing drills.
- Stores validated, optional reflection context in the existing player-scoped chat. No live match records or existing career saves are changed. Old chats remain readable.
- Checks explicit one-to-three-dart double-out routes; distinguishes personal reports from recorded data. Future scheduled tournaments do not get replaced by unrelated match outcomes.
- Adds five regression tests and browser interactions including reload. Offline pattern-based system, not an unrestricted language model.
