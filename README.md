# Nigeria Energy Tracker

The website at nigeriaenergytracker.com. A multi-page static site built with [Astro](https://astro.build) and deployed by Netlify from the `main` branch.

## Pages

| Address | File |
| --- | --- |
| `/` | `src/pages/index.astro` |
| `/rankings/` | `src/pages/rankings.astro` |
| `/states/` (map and grid) | `src/pages/states/index.astro` |
| `/states/<state>/` (one per state, 37 in all) | `src/pages/states/[slug].astro` |
| `/highlights/` | `src/pages/highlights.astro` |
| `/report/` | `src/pages/report.astro` |
| `/methodology/` (not in the menu, hidden from search engines) | `src/pages/methodology.astro` |

Links shared before the site had separate pages (`/#rankings`, `/#explore`, `/#pulse`, `/#launch`, `/methodology.html`) are redirected.

## Updating content

- **Scores:** `src/data/states.json`. Each state has its five pillar scores, its total and its clean mobility score. Ranks, ties and every page are worked out from this file. If a score changes, run `python3 data-source/og_states.py` to redraw that state's link-preview image (see below).
- **On the Wire:** `src/data/wire.json`. One entry per item: tag, text, link and source name. The first three show on the home page.
- **Report launch:** in `src/data/site.js`, set `reportLive` to `true` and check `micrositeUrl`. The Report page and the home page then link to the report microsite instead of showing "Report coming soon".
- **Menu, pillar names, site settings:** `src/data/site.js`.

Rule for ranks: states with the same score share a rank and are listed A to Z. No order is invented inside a tie.

## Working on it

```
npm install
npm run dev      # local preview
npm run build    # builds the site into dist/
```

Netlify runs `npm run build` and publishes `dist/` (see `netlify.toml`).

## Map and images

- State shapes: `src/data/map.json`, generated from geoBoundaries (www.geoboundaries.org), data from GRID3 (data.grid3.org), CC BY 4.0. The original generator and its output are kept in `data-source/`.
- Link-preview images: `public/og/<state>.png`, one per state, drawn by `data-source/og_states.py` (needs Python, Playwright and the Instrument Sans font installed).
