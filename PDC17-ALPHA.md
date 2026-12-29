# DartVibesNL 17.0 Alpha — PDC Live Centre

## Included
- Added a dedicated PDC Live Centre with tabs for Live, Programma, Uitslagen, Rankings and Spelers.
- Added match-card and player-card layouts, including optional player portraits from Wikimedia Commons with source and open-license attribution.
- Prepared presentation fields for 3-dart average, 9-dart average, highest finish, 180s, 140+, 100+, checkout percentage, minimum darts per leg and leg timeline.
- Added responsive black-and-gold styling.
- Added direct links to official PDC live scores, tournament calendar / Tournament Hubs and rankings.

## Free-mode status
This alpha uses no external data API, paid subscription, API key or provider workflow. It does not automatically import live scores, the complete match schedule, rankings or match statistics into DartVibesNL. The official PDC pages open separately and remain the source for current information.

The interface displays a clear empty state when verified match data is unavailable. It must not show invented scores, rankings or statistics.

## Player portraits
Portrait lookup uses Wikimedia Commons. Only results with a recognized open license are eligible, and the image source, photographer and license are displayed where available. If no suitable image is found, the player initials are shown.

## Next safe steps
1. Keep the official PDC links clear and easy to reach.
2. Test the interface on mobile and desktop.
3. Only add automatic data if a suitable, free, permitted source becomes available and its coverage is verified.
4. Verify all match-stat definitions and source data before displaying them as facts.

## Publication
Changes remain on `dev/17.0-pdc-live-centre`. The main branch and published website have not been changed.
