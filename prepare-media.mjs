// Run once after reviewing the five captures. The published page is plain HTML.
import { readFileSync, statSync, writeFileSync } from "node:fs";

const root = new URL("./", import.meta.url);
const page = new URL("index.html", root);
const sitemap = new URL("sitemap.xml", root);
let html = readFileSync(page, "utf8");
let xml = readFileSync(sitemap, "utf8");
const site = html.match(/rel="canonical" href="([^"]+)"/)[1];

const clip = "media/replay.mp4";
const poster = "media/replay.jpg";
const killcam = "media/killcam.webp";
const highlight = "media/play-of-the-game.webp";
const launcher = "media/christmas-launcher.png";
for (const file of [clip, poster, killcam, highlight, launcher]) {
  const stat = statSync(new URL(file, root));
  if (!stat.isFile() || !stat.size) throw new Error(`Missing capture: ${file}`);
}

function replaceSlot(id, markup) {
  const start = html.indexOf(`<div class="placeholder" id="${id}">`);
  const end = html.indexOf("</div>", start);
  if (start < 0 || end < 0) throw new Error(`Cannot find placeholder: ${id}`);
  html = html.slice(0, start) + markup + html.slice(end + 6);
}

function preview(path, alt, width = 1920, height = 1080) {
  return `<a class="preview" href="${path}"><img src="${path}" width="${width}" height="${height}" loading="lazy" alt="${alt}"></a>`;
}

replaceSlot("clip", `<video width="1920" height="1080" controls playsinline preload="none" poster="${poster}" src="${clip}" aria-label="Match replay with camera and timeline controls" aria-describedby="clip-description"></video>`);
replaceSlot("killer", preview(killcam, "Kill cam from the killer’s view, with health, abilities and ultimate charge."));
replaceSlot("trophy", preview(highlight, "Play of the Game showing the featured champion after the match."));
replaceSlot("launcher", preview(launcher, "The launcher’s Play page with the Christmas lights and snowy valley.", 1240, 780));

html = html.replaceAll("media/hero.jpg", poster)
  .replace('property="og:image:width" content="2000"', 'property="og:image:width" content="1920"')
  .replace('property="og:image:height" content="1250"', 'property="og:image:height" content="1080"')
  .replace("RealmSuite scoreboard with sample match data and fictional player names.", "Match replay with players, speed controls and kills marked on the timeline.");
xml = xml.replace("media/hero.jpg", poster);
const images = [poster, killcam, highlight].map(file => site + file);
html = html.replace('"screenshot": [', '"screenshot": [\n' + images.map(url => `          "${url}",`).join("\n"));
xml = xml.replace("  </url>", images.slice(1).map(url => `    <image:image><image:loc>${url}</image:loc></image:image>`).join("\n") + "\n  </url>");
writeFileSync(page, html);
writeFileSync(sitemap, xml);
