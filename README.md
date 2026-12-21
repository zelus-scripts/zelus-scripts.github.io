# Zelus Scripts

Official showcase for [Zelus Scripts](https://zelus-scripts.github.io) — FiveM NUI with live interactive theme and SFX demos.

This repository is a **static GitHub Pages site**. There is no backend, database, API key, or GitHub Actions workflow. GitHub Pages can deploy straight from the `main` branch root.

## Live site

After Pages is enabled for this repo (Settings → Pages → Deploy from branch `main` / root):

- Site: https://zelus-scripts.github.io
- Billing demo: https://zelus-scripts.github.io/demos/billing/index.html?dev=1
- Scoreboard demo: https://zelus-scripts.github.io/demos/scoreboard/index.html?dev=1

`.nojekyll` is committed so Pages serves every asset, including folders that start with `_` if they are added later.

## Layout

```
index.html                 Landing page
.nojekyll                  Disable Jekyll processing
assets/brand/              Logo and banner
assets/css/site.css        Showcase styles
assets/js/site.js          Nav, demo switcher, iframe scaling, optional video
assets/fonts/              Local Inter / Chakra Petch / JetBrains Mono / Rajdhani
assets/videos/             Optional self-hosted MP4 previews
demos/billing/             Production Zelus Billing NUI (?dev=1 browser preview)
demos/scoreboard/          Production Zelus Scoreboard NUI (browser preview)
```

## Local preview

```bash
python3 -m http.server 8080
```

Open http://localhost:8080

Both demos populate mock GTA RP data automatically in a normal browser. Billing also accepts `?dev=1` (and optional `theme=` / `tab=`). Scoreboard browser preview starts whenever `GetParentResourceName` is missing; `?dev=1` is still the documented fullscreen URL.

## Self-hosted MP4 preview (no YouTube)

You can drop a Billing preview video in later without changing the page layout:

1. Copy the file to `assets/videos/zelus-billing-preview.mp4`
2. Edit `assets/videos/config.json` and set `"billingPreview": true`
3. Commit both files to `main`

The landing page reads that config and only then injects a `<video>` player on the Billing card. While the flag is `false`, the player stays hidden and the missing MP4 is never requested.

Keep the MP4 reasonably small for Pages (H.264 + AAC, 1080p or 720p). Do not commit huge source files.

## Tebex

Billing checkout is not live yet. The storefront button is a labeled placeholder (`#tebex-billing`) until a real Tebex URL exists.

## Links

- Discord: https://discord.gg/t4nxtuydHY
- GitHub org: https://github.com/zelus-scripts
- Free scoreboard: https://github.com/zelus-scripts/zelus_scoreboard
