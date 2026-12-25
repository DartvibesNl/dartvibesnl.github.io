# DartVibesNL 14.3 Alpha 3 — Conversation audit

Subject: Alpha 3 code (local 8dc9cba, GitHub 87c44435f2ca73beb742208a2f96330d20875b73).
Run: `node tests/coach-conversation-audit.mjs`. Prints a JSON report, including semantic failures, rather than suppressing them or pretending they are passing regressions. For expected baseline regressions run `node --test tests/*.test.mjs *.mjs`.

## Results
| Check | Passed | Total |
|---|---:|---:|
| Compound dialogues (8 broad replies × 6 settings × 6 durations × 8 symptoms) | 1920 | 2304 |
| Independent natural-language scenarios | 40 | 53 |
| Input/state/profile/history invariant combinations | 126 | 126 |
| Mocked language-model integration checks | 11 | 11 |
| Existing automated tests | 129 | 129 |

The exploratory audit made 10,996 coach-turn attempts, including intentionally invalid inputs. No unexpected exception occurred. 384 failed matrix combinations share **one** routing defect: the phrase “thuis en op toernooien” starts a tournament instead of answering the active assessment. The 13 failed targeted scenarios are not necessarily 13 independent root causes. Audit tests are not part of the green regression command until they are addressed.

## Findings (prioritized)
| Priority | Example | Observed |
|---|---|---|
| P1 | “Thuis en op toernooien” in a scope question | Starts a new tournament, loses the assessment (384 matrix combinations) |
| P1 | “Wat kun je doen als je zenuwachtig bent tijdens toernooien?” | Starts a tournament instead of answering general advice |
| P1 | “Ik gooi -5 gemiddeld” | Incorrectly treats negative input as positive 5 |
| P1 | “Ik gooi 55 gemiddeld en wil naar 60” | Remembers the current average but misses the stated goal |
| P1 | “Nee ik bedoel 54” after a 55-average report | Does not apply the correction |
| P1 | “Beide samen” as the answer to whether average is combined | Does not recognize combined basis; current typed state lacks a combined option |
| P1 | “Ik ben moe na het trainen” | Offers more training instead of acknowledging fatigue and suggesting a pause |
| P2 | Long account of declining consistency and missed 20s | Returns definition of a leg, not coaching advice |
| P2 | “Ik wil beter worden in dubbels” | Generic focus question instead of using explicitly stated focus |
| P2 | “Ik wil constanter worden” | Generic fallback |
| P2 | “Ging echt kut” following planned tournament | Does not classify the result as negative |
| P2 | “Waarom?” after reporting a loss | Generic fallback instead of a contextual question based on missing evidence |
| P3 | “halloow” / “goedemorge” | Unrecognized greetings (two scenarios) |

## Passing areas and scope
- Many variations of “alles”, uncertainty, training/match context, time period, scoring/doubles/finishing/rhythm, context resumption, drills and short follow-ups.
- Typical decimal averages, standalone goals, known numerical facts and valid checkout routes, tournament scheduling/cancellation, rule definitions, equipment, stored preferences, stopping and pain-priority handling.
- Input-length bounds, malformed text ingestion (not execution), profile isolation, history preservation, save/reload round trips; local fixture data only.
- Simulated model transport, disabled-by-default setup, moderation routing with mocks, outage handling, quota, oversized/malformed output, context and prevention of overriding authoritative arithmetic.

## Limitations
No finite matrix covers arbitrary natural language. The mock provider does not demonstrate the quality, actual safety behavior or availability of a live GPT model. Alpha 3 is still disconnected from a production AI server; no production conversations or credentials were used. All three GitHub browser jobs for the unchanged Alpha 3 runtime completed successfully in workflow 51690181315. This audit adds only test and documentation files; no runtime modifications and no publication to main.

## Alpha 4 remediation
All identified Alpha 3 audit gaps were fixed with scoped tournament intent, informal greetings, signed average validation, distinct target/current values, correction and combined basis support, separate practice/match self-reports, explicit training goal recognition, narrative routing, context-aware follow-up, and fatigue priority. The audit now supports `--strict` and runs in CI on the development branch. Expected baseline: 2,304/2,304 matrix combinations, 53/53 targeted scenarios, 126/126 invariants, 11/11 simulated AI checks and 134/134 regression tests. This is coverage of the defined cases, not a guarantee of all possible utterances. No actual player text is sent to an AI service while testing.

A server-only synthetic smoke check is provided in `backend/coach-smoke.mjs`: two fixed, anonymous test prompts, no player histories or profile data. The check is closed by default and was exercised using a mock. The actual provider remains unconfigured, and no new public service or external billing has been activated. A real production connection still requires administrator-reviewed hosting, authentication, appropriate retention/consent controls and an authorized model configuration.

## Private integration verification
- Alpha 4's previous regression workflow 51693294928 completed successfully on Chromium, Firefox and WebKit.
- The loopback server can now be instantiated with an isolated service in tests, independently of environment credentials. Its default service remains disabled. No public deployment address, hosting changes or real model keys were introduced.
- HTTP integration tests exercise the actual client, local server, mocked Responses API transport, disabled state, wrong Host and Origin, invalid content types, invalid/oversized bodies, quota, provider outage, blocked server source/config paths and no-store/no wildcard CORS. All 136 local regression tests pass. The strict conversation audit remains 2,304/2,304 matrix, 53/53 targeted, 126/126 invariants and 11/11 simulated checks.
- Added a real-browser loopback test (only fixed synthetic inputs, external browser traffic blocked) to the three-engine CI matrix. It checks opt-in refusal/acceptance, contextual message transport, local checkout facts, provider outage fallback and opt-in reset on reload. Local Chromium binary is missing, so the new browser test requires CI confirmation.
- This is not a live GPT connection: the provider is mocked, no actual player chat is transferred, and no new service is publicly deployed. Production remains disabled pending an authorized, reviewed, authenticated backend.

## Alpha 5 — initial question survives a factual detour
- Chromium's real loopback browser test (workflow 51694103696) exposed a missing persisted initial focus: "Ik gooi echt slecht" followed by a checkout question and "Alles" fell back to a general prompt rather than resuming the assessment.
- Added a validated optional focus phase for the initial bad-form reflection. It is independent of AI prose, preserved by factual detours and greetings, and supports broad/uncertain or specific answers, explicit reset, and save/reload. Existing saved chat schema version remains compatible. Cache updated.
- Added targeted regression covering model prose, a checkout detour, save/reload, "Alles", uncertainty, specific focus and reset. The browser test additionally checks that the choice stays visible after the detour. The HTTP browser test is now run earlier in CI for faster feedback.
- Local tests: 137/137; strict audit unchanged at 2,304/2,304 combinations, 53/53 scenarios, 126/126 invariants, 11/11 simulated checks. New three-engine confirmation pending. No production model or live-site activation.
