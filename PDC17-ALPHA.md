# DartVibesNL 17.0 Alpha 1 — PDC Live Centre

## Included in this alpha
- Replaced the fixed World Championship prediction bracket with a clean PDC Centre foundation.
- Added Live, Programme, Results and Rankings views.
- Added the requested match-stat fields to the presentation model: 3-dart average, 9-dart average, highest finish, 180s, 140+, 100+, checkout percentage and minimum darts per leg.
- Added player-profile presentation requirements: face portrait, name, country flag and ranking position.
- Added responsive black-and-gold styling.
- Kept the work on `dev/17.0-pdc-live-centre`; the main branch and published site were not changed.

## Live-data blocker
The UI deliberately shows an unconnected state instead of fabricated live scores. A production feed needs an authorized provider and server-side credentials. Sportradar documents PDC darts coverage, live summaries, competitor rankings and match statistics; its API requires authentication. The exact feed/contract must be confirmed before integration.

The 9-dart average and minimum darts per leg / dart-by-dart replay need sufficiently detailed throw or leg-timeline data. They must only be displayed when the chosen provider actually supplies the underlying data.

## Next integration steps
1. Confirm a permitted data provider and coverage for Majors and every European Tour event.
2. Confirm that the feed includes live score, completed results, player images/IDs, ranking position and detailed throw/leg data.
3. Add a server-side adapter and store credentials as server secrets; never expose API keys in browser JavaScript.
4. Map provider data into one normalized match/player/stat model.
5. Add refresh/push updates, stale-data indicators, caching and tests for missing or delayed fields.
6. Verify all event coverage and match-stat definitions before enabling the live badge.

## Current limitation
This alpha is the interface foundation, not a connected live-score service. No sample scores or rankings are presented as real data.
