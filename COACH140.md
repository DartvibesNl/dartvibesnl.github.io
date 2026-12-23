# DartVibesNL 14.0 — Coach Alpha 1

- One chat inside the existing local Personal Coach; no changes to match engines, saves or plans.
- Deterministic Dutch conversation with explicit topic/stage, clarification for low throws vs entry angle, material comparison suggestions, real statistics when available and existing exercise links. No generative model or technique diagnosis.
- Last 12 conversation pairs in a dedicated localStorage key `dartvibesnl-coachchat14-<profile>`; validates schema and keeps invalid data until explicitly cleared. Foundation raw backup includes the key; no IndexedDB schema migration. No network/API keys. Clearing targets only the active conversation.
- User text is rendered with textContent, not HTML. Mobile layout has a scrollable transcript and large input. Existing coach, training and performance reports remain unchanged.
- Unit tests cover context, missing data, profile isolation, backup, clearing and bounded storage. Branch-only GitHub Actions run old regression suites and new coach browser tests on Chromium, Firefox and WebKit.
- Limitations: fixed intents in Dutch, not free-form LLM reasoning; no automated material experiments or video analysis yet. The local browser binary is unavailable in this workspace; native browser verification is delegated to the branch CI.
