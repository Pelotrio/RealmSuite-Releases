import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = file => readFileSync(new URL(file, root), "utf8");
const page = read("index.html");
const app = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])
  ["@graph"].find(item => item["@type"] === "SoftwareApplication");

test("all installer links track the latest release, even without JavaScript", () => {
  const links = [...page.matchAll(/href="([^"]+\.exe)"/g)].map(match => match[1]);
  assert.equal(links.length, 4);
  assert.equal(app.downloadUrl, "https://github.com/Pelotrio/RealmSuite-Releases/releases/latest/download/RealmSuite-Setup.exe");
  assert.ok(links.every(link => link === app.downloadUrl));
});

test("every section and mod link has a unique target", () => {
  const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, target] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(target), target);
  const mods = [...page.matchAll(/<article class="mod" id="([^"]+)"/g)];
  assert.equal(mods.length, 8);
  for (const [, mod] of mods) assert.ok(ids.includes("tab-" + mod), mod);
});

test("previews, search metadata and the sitemap use the same local screenshots", () => {
  const shots = [...page.matchAll(/class="preview" href="([^"]+)"/g)].map(match => match[1]);
  assert.equal(shots.length, 9);
  assert.equal(new URL(shots[0], app.url).href, app.image);
  assert.ok(page.includes(`property="og:image" content="${app.image}"`));
  assert.deepEqual(app.screenshot, shots.map(file => new URL(file, app.url).href));
  const sitemap = read("sitemap.xml");
  for (const url of app.screenshot) assert.ok(sitemap.includes(url), url);
  for (const [, path] of page.matchAll(/\b(media\/[\w.-]+)/g)) assert.ok(existsSync(new URL(path, root)), path);
});

test("each preview opens its own full-size image and fits the 8:5 viewer", () => {
  const figures = [...page.matchAll(/<figure>([\s\S]*?)<\/figure>/g)];
  assert.equal(figures.length, 9);
  const files = new Set();
  for (const [, figure] of figures) {
    const [, file] = figure.match(/class="preview" href="([^"]+)"/);
    const [, src, width, height, alt] = figure.match(/<img src="([^"]+)" width="(\d+)" height="(\d+)" alt="([^"]*)"/);
    assert.equal(file, src);
    assert.ok(alt.trim(), file);
    assert.equal(width * 5, height * 8, file);
    files.add(file);
  }
  assert.equal(files.size, figures.length);
});
