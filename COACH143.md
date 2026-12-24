# DartVibesNL 14.3 — Coach Dialogue Alpha 1
## What changed
- A bounded, typed context state (scope, duration, symptom, review) coexists with the existing tournament, reported-average, reflection, memory, knowledge and game engines. Old chat version 1 loads without migration; optional state is checked and isolated by profile. Scores, career and plans are not written by the dialogue.
- Answers like everything, both, no idea, none, yes/no, informal phrasing and multiple problem areas can be resolved against the actual previous question. A general form problem advances through four stages, including an explicit unknown choice; a repeated uncertain answer does not repeat the same question indefinitely.
- Distinguish whether the issue occurs at practice or matches, recent vs longer, low scoring vs reaching a finish but missing doubles vs route choice vs rhythm. Suggest a short existing exercise, not a diagnosis. If uncertain, offer a choice of existing scoring/double/finish tests.
- Rephrase the active question, recap the agreed focus, suggest a different exercise, or use that focus for an explicitly requested existing training plan. A new topic clears the assessment. Health-related messages take precedence. No automated plan save, notifications or external data.
- Tournament debrief has one additional clarifying probe: if the user still cannot identify a focus, give an explicit balanced proposal; if they tell whether they reached a finish, route to scoring or doubles. Preserve scheduling, cancellation, and existing confirmation.
- Contextual answer buttons under the chat; typing still works. Updated cache version and regression workflow. No changes to gameplay mechanics or stored scores.
## Verification
- 119 local unit/regression test cases passed, including multiple multi-turn scenarios, spelling/colloquial variants, tournament ambiguity, explicit stats and maths, reload, profile isolation, safety, and plan focus.
- Browser suite additionally checks typed and clicked answers, reload, no infinite repetition, 4 viewport widths, and direct exercise links.
- Offline deterministic system. It cannot understand every arbitrary sentence or give generative model answers. No remote model, API keys, or network transmission. Main remains unchanged until tested and approved for release.

## Alpha 2 — natural multi-turn conversation
- Dart-specific spelling and informal phrasing support, including “alles eig”, “ik mis alles”, “kweenie”, “ik gooi kut”, “dubbells” and related variants.
- Capture scope, duration and training problem from one compound reply; respect negative/positive contrasts and allow a correction without resetting the conversation.
- Preserve the assessment when a factual query or other explicit read-only action interrupts the dialogue; resume explicitly using “Waar waren we?” or “Ga verder”.
- Distinguish feedback about progress from feedback about the reason, then offer a different exercise, repeat the selected exercise, or stop. Existing optional review state is backwards compatible; no match data or training plan is automatically written.
- New regression and browser coverage. Still a local rule-based coach, not an unrestricted language model.

## Alpha 3 — optional language model connection (not live)
- Separate server-only Responses API adapter, bounded chat history, trusted local game/score actions, input/output moderation, timeout, global preview quotas and fail-closed mode. No tools or score/plan writes are available to the model.
- Online mode explicitly opt-in per session and profile; visible status, pending feedback, validated reply, cancellation and offline fallback. Deterministic calculations, factual routes, numeric reports, tournament state and explicit mutations remain local. AI-written prose is labelled; rule state is retained independently.
- Public GitHub Pages remains offline: the production backend address is intentionally unset. The local preview binds exclusively to loopback; model access defaults to disabled. Do not expose this preview as a public proxy.
- No real model credentials or actual user conversations were sent while developing/testing. Provider and browser integration tests use synthetic responses.
- Production activation is a separate task: an adult-operated, authenticated server with per-user quotas, reviewed teen safety/privacy and consent requirements, appropriate retention controls and cost limits must be ready before enabling. The existing public site cannot safely run the model directly, and no secret may appear in the JavaScript or Git history. Turning off response storage alone does not establish zero data retention. Safety filters are defense in depth, not a guarantee.
