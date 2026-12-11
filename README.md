# RealmSuite

RealmSuite is a free Paladins mod launcher for 64-bit Windows. Its eight mods cover the scoreboard, skins and effects,
queueing from the Shooting Range, crosshairs, match stats and kill cam, asset packs, performance and controller settings.

- **Site:** https://pelotrio.github.io/RealmSuite-Releases
- **Download:** [RealmSuite-Setup.exe](https://github.com/Pelotrio/RealmSuite-Releases/releases/latest/download/RealmSuite-Setup.exe),
  the latest release's installer. Run it and press Play; RealmSuite updates itself from then on.
- **Questions and problems:** open an [issue](https://github.com/Pelotrio/RealmSuite-Releases/issues) and say which mod
  and what you did, or ask in the [Discord](https://discord.gg/JsAjQS6cW).

This repository holds the releases and the site. RealmSuite is an independent project, not made or endorsed by Hi-Rez
Studios. Use it at your own risk.

## Website

GitHub Pages serves the static files in this directory. There is no build step. Run `node --test tests/site.test.mjs`
to check download links, page anchors and screenshot references. The guides and installer work without the GitHub API.
