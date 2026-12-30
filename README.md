# Achievement Hunter

Enter any GitHub username and see which **profile achievements** you've earned and which you're
missing - each with a concrete, tested way to earn it (the Pull Shark / Quickdraw / YOLO / Pair
Extraordinaire / Galaxy Brain / Starstruck / Public Sponsor playbook, including the gotchas like
self-answered Discussions not counting for Galaxy Brain).

## How it works
GitHub achievements only live in the `?tab=achievements` profile HTML (no API, and the page isn't
CORS-readable from the browser). A Cloudflare Pages Function (`functions/api/achievements.js`) fetches
that page server-side, scrapes the earned achievement names, adds CORS, and caches 5 min. The frontend
compares them against the list of currently-obtainable achievements and shows how to earn the rest.

No API key required.

## Deploy
GitHub Action -> Cloudflare Pages project `achievement-hunter` on push to `master`
(secrets `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`).

Live: https://gh-achievement-hunter.pages.dev

## Licence

Copyright (c) 2026 Cludes. All rights reserved. This project is not open source: you may read the code and run it privately for yourself, but you may not copy, re-host, rebrand or reuse any part of it without written permission. Third-party material stays under its owners' terms. See [LICENSE](LICENSE) for the full terms.
