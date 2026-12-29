# PDC Live Centre — data setup

## Front-end
The PDC Centre reads two same-origin JSON files:
- \`data/pdc-live.json\`: today's matches, live score, rankings and match statistics.
- \`data/pdc-calendar.json\`: covered matches from the current/recent PDC competition seasons, including full season schedules where Sportradar has published them.

The browser never receives an API key. Player portraits are searched at Wikimedia Commons and only accepted when the returned file has a recognizable open licence (CC BY / CC BY-SA / CC0 / Public Domain). The UI shows the author, licence and source link beside the image. If no suitable portrait is found, it uses initials instead of an unlicensed image.

## Provider
The included workflow uses the Sportradar Darts API. The provider documents:
- Seasons and Season Summaries for full competition-season schedules and match lists.\n- Daily Summaries for daily schedules, status, scores and match statistics.
- Sport Event Summary for live match details.
- Sport Event Timeline for individual dart events.
- Rankings for current PDC Order of Merit data.

Coverage varies by event/package. The UI leaves unavailable values blank rather than inventing them. 9-dart average and minimum darts per leg are derived only when the timeline includes enough dart events and leg/game-shot markers.

## Required repository configuration
A repository owner must add the secret \`SPORTRADAR_API_KEY\` in GitHub repository Settings → Secrets and variables → Actions. Optionally set the repository variable \`SPORTRADAR_ACCESS_LEVEL\` to \`trial\` or \`production\`. Do not put keys in HTML, JavaScript, or public files.

The API is a B2B service and its documentation says requests should be made from a server, not directly from a browser. The live workflow runs every five minutes, which is a near-live static-site sync, not second-by-second push. True low-latency updates require a separately hosted backend and an enabled push-feed package.

## Workflow behavior
- \`Refresh PDC live data\`: every five minutes, fetches yesterday's and today's match summaries and enriches live/recent matches with timelines. Completed timelines are cached to avoid repeated API calls.
- \`Refresh PDC calendar\`: daily, discovers current/recent PDC seasons and downloads their season summaries. If no suitable season schedules are returned, it falls back to a 30-day daily-summary window.
- Scheduled GitHub Actions workflows only run from the repository's default branch. These workflows are staged on the development branch and will start on a schedule only after they are reviewed and merged into the default branch. They can be manually dispatched from the development branch for testing.

## Important limits
- The calendar includes only seasons and events available through the selected Sportradar coverage. Newly announced or disabled seasons may not appear until the provider publishes them.
- The PDC/Sportradar coverage matrix determines which events and statistics are actually available.
- The API key and a suitable product entitlement are required; this code does not create an account or subscription.
- PDC photos are not scraped or copied. Commons portraits include visible author/licence/source attribution.
