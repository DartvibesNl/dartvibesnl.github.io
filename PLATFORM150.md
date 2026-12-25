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
| A7 World Ranking | local standings from manually entered tournament only; no cash, prizes, purchases or online matchmaking | local prototype; global verified rankings not available; needs authenticated backend, privacy review, anti-cheat and moderation |

No save migration required. New key `dartvibesnl-platform15-<profile>` is included in existing raw Foundation backup; existing scores/coach/career stay unchanged. Product data is user-entered and may be incomplete. Unknown is not zero. No real GPT enabled. Original 14.3 coach remains.
