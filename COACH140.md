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
