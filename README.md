# RealmSuite

RealmSuite is a free launcher and in-game menu for Paladins on 64-bit Windows. Play with fewer stutters, replay matches from any angle and save builds from the scoreboard.

[Download RealmSuite-Setup.exe](https://github.com/Pelotrio/RealmSuite-Releases/releases/latest/download/RealmSuite-Setup.exe) · [Website](https://pelotrio.github.io/RealmSuite-Releases/) · [Release notes](https://github.com/Pelotrio/RealmSuite-Releases/releases) · [Discord](https://discord.gg/RnS6Q5MXXh)

With Paladins closed, choose your mods in the launcher and press **Play**. Press **F1** in game. RealmSuite is independent of Hi-Rez Studios. Use it at your own risk.

## Website

GitHub Pages serves the files on `main` directly. Open `index.html` locally. The installer, instructions and previews need no release API. The Christmas look follows the visitor’s local date from 24 through 27 December 2026. Preview either look by adding `?date=2026-12-25` or `?date=2027-01-01` to the page address. Without JavaScript the normal page shows all replay views together.

Run `node --test tests/*.test.mjs` to check the static site, link previews, icon files and seasonal dates. The homepage at `https://pelotrio.github.io/` uses the normal `favicon.ico` and `favicon-96.png` year-round.

### Preparing the 2.4.0 captures

Player names may appear in the replay stills and clip. Keep logins, file paths, notifications, chat and FPS counters out of all captures. Use a silent clip. Each gameplay capture is 1920 × 1080.

| File | What to show |
| --- | --- |
| `replay.mp4` | 12–15 seconds, H.264. Follow a player in first and third person, pause, click a kill on the timeline and fly over the fight. Keep the controls visible. |
| `replay.jpg` | Video poster and shared-link preview from that replay with a clear fight, player list, speed and kill markers on the timeline. |
| `killcam.webp` | First-person kill cam during a fight with the killer’s health, abilities, ultimate charge and skip prompt visible. |
| `play-of-the-game.webp` | Post-match champion pose with the Play of the Game title visible. |
| `christmas-launcher.png` | 1240 × 780. Play page with lights and valley, no real login, personal path or private data. Use a clean capture. |

Run `node prepare-media.mjs` once in the review worktree. This replaces all four placeholders and adds the permanent shots to the sitemap and structured data. Check the alternative text against the actual captures and test the video and the full-size previews. Run `node --test tests/*.test.mjs` with `PUBLISH=1` in the environment to reject any remaining placeholders. Remove the superseded `media/hero.jpg` and commit the five media files with `index.html` and `sitemap.xml` on the review branch. The site has no ongoing build step.
