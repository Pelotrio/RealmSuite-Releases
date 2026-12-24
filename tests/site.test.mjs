import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = file => readFileSync(new URL(file, root), "utf8");
const page = read("index.html");
const graph = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])["@graph"];
const app = graph.find(item => item["@type"] === "SoftwareApplication");

test("all installer links track the latest release, even without JavaScript", () => {
  const links = [...page.matchAll(/href="([^"]+\.exe)"/g)].map(match => match[1]);
  assert.equal(links.length, 3);
  assert.equal(app.downloadUrl, "https://github.com/Pelotrio/RealmSuite-Releases/releases/latest/download/RealmSuite-Setup.exe");
  assert.ok(links.every(link => link === app.downloadUrl));
  assert.equal(app.isAccessibleForFree, true);
});

test("anchors and accessible labels have a unique target", () => {
  const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, target] of page.matchAll(/(?:href="#|aria-labelledby="|aria-describedby=")([^"]+)"/g)) {
    assert.ok(ids.includes(target), target);
  }
  for (const id of ["main", "replays", "boost", "loadouts", "mods", "install", "faq"]) assert.ok(ids.includes(id));
});

test("the page and sitemap describe the same release and permanent images", () => {
  const sitemap = read("sitemap.xml");
  const site = graph.find(item => item["@type"] === "WebSite");
  assert.equal(site.name, "RealmSuite");
  assert.equal(site.url, "https://pelotrio.github.io/");
  assert.equal(app.url, site.url + "RealmSuite-Releases/");
  assert.equal(app.softwareVersion, "2.4.0");
  assert.equal(app.dateModified, "2026-12-25");
  assert.doesNotMatch(page.split("<body")[1], /December|2026-12-/);
  assert.ok(page.includes(`property="og:image" content="${app.image}"`));
  assert.ok(page.includes(`rel="canonical" href="${app.url}"`));
  assert.ok(sitemap.includes(`<lastmod>${app.dateModified}</lastmod>`));
  assert.ok(sitemap.includes(`<loc>${app.url}</loc>`));
  const images = [...sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(match => match[1]);
  assert.deepEqual(images.sort(), [...new Set([app.image, ...app.screenshot])].sort());
  for (const url of app.screenshot) assert.ok(page.includes(url.slice(app.url.length)));
  assert.ok(existsSync(new URL("googlef22d51ff48ab5d8d.html", root)));
});

test("shared links identify the release and use the video poster once it is ready", () => {
  const og = Object.fromEntries([...page.matchAll(/<meta property="og:([^"]+)" content="([^"]+)">/g)]
    .map(([, key, value]) => [key, value]));
  assert.ok(og.title.startsWith(app.name + " " + app.softwareVersion));
  assert.equal(og.url, app.url);
  assert.equal(og.image, app.image);
  assert.equal(og["image:type"], "image/jpeg");
  assert.ok(og["image:alt"].trim());
  const poster = page.match(/<video [^>]+poster="([^"]+)"/)?.[1];
  if (poster) {
    assert.equal(og.image, new URL(poster, app.url).href);
    assert.deepEqual([og["image:width"], og["image:height"]], ["1920", "1080"]);
    assert.match(og["image:alt"], /replay/i);
    assert.ok(!page.includes("media/hero.jpg"));
  }
});

test("the site uses local assets and has no release API dependency", () => {
  const css = read("style.css");
  for (const [, path] of (page + css).matchAll(/\b((?:media|fonts)\/[\w.-]+)/g)) {
    assert.ok(existsSync(new URL(path, root)), path);
  }
  assert.doesNotMatch(page + css, /(?:src|poster)="https?:|url\(["']?https?:/);
  assert.doesNotMatch(read("site.js") + read("season.js"), /\bfetch\(|XMLHttpRequest/);
  assert.match(css, /prefers-reduced-motion: no-preference/);
  assert.match(css, /:root:not\(\.winter\) \.holiday \{ display: none;/);
  assert.match(page, /<h1[^>]*>Paladins can run at[\s\S]*?40-50% more FPS\.<\/em><\/h1>/);
  assert.match(app.description, /Depending on your PC, you could get 40-50% more FPS/);
  assert.doesNotMatch(page, /\b\d+\s+FPS\b/);
});

test("all seven other mods have an icon and visible instructions after Loadouts", () => {
  const section = page.match(/<section [^>]+id="mods"[^>]*>([\s\S]+?)<\/section>/);
  assert.ok(section.index > page.indexOf('id="loadouts"'));
  assert.doesNotMatch(section[0], /<details|\s+hidden[ >]/);
  const names = [...section[1].matchAll(/<dt><svg [^>]*aria-hidden="true">.*?<\/svg>(\w+)<\/dt>\s*<dd>[^<]+<\/dd>/g)];
  assert.deepEqual(names.map(match => match[1]), ["Forge", "Crosshair", "Queue", "Assets", "Board", "Stats", "Input"]);
});

test("every preview has a full-size fallback, dimensions and a description", () => {
  const shots = [...page.matchAll(/<a class="preview" href="([^"]+)">\s*<img ([^>]+)>/g)];
  assert.equal(shots.length, (page.match(/class="preview"/g) || []).length);
  assert.ok(shots.length >= 2);
  for (const [, path, image] of shots) {
    assert.ok(image.includes(`src="${path}"`));
    assert.match(image, /width="\d+" height="\d+"/);
    assert.match(image, /alt="[^"]+"/);
  }
});

test("media slots are all marked in review and all filled for publication", () => {
  const slots = [...page.matchAll(/class="placeholder" id="([^"]+)"/g)].map(match => match[1]);
  if (slots.length && process.env.PUBLISH !== "1") {
    assert.deepEqual(slots, ["clip", "killer", "trophy", "launcher"]);
    assert.equal((page.match(/ placeholder\s*</g) || []).length, 4);
    return;
  }
  assert.doesNotMatch(page, /placeholder/i);
  assert.equal(app.image, app.url + "media/replay.jpg");
  assert.match(page, /<video [^>]*controls playsinline preload="none" poster="media\/replay\.jpg" src="media\/replay\.mp4"/);
  for (const file of ["killcam.webp", "play-of-the-game.webp", "christmas-launcher.png"]) {
    assert.ok(page.includes(`src="media/${file}"`));
  }
});
