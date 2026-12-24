import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = file => readFileSync(new URL(file, root));
const html = read("index.html").toString();
const links = [...html.matchAll(/<link rel="icon" href="([^"]+)" [^>]+data-christmas="([^"]+)">/g)];

function checkPng(bytes, size) {
  assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(bytes.readUInt32BE(16), size);
  assert.equal(bytes.readUInt32BE(20), size);
}

test("the normal and seasonal tab icons have SVG, PNG and three embedded ICO sizes", () => {
  for (const [index, base] of [[1, "favicon"], [2, "favicon-christmas"]]) {
    assert.deepEqual(links.map(link => link[index]), [base + ".ico", base + "-96.png", base + ".svg"]);
    assert.match(read(base + ".svg").toString(), /<svg [^>]*viewBox=/);
    checkPng(read(base + "-96.png"), 96);
    const ico = read(base + ".ico");
    assert.equal(ico.subarray(0, 6).toString("hex"), "000001000300");
    for (const [i, size] of [16, 32, 48].entries()) {
      const entry = 6 + 16 * i;
      assert.equal(ico[entry], size);
      assert.equal(ico[entry + 1], size);
      const length = ico.readUInt32LE(entry + 8);
      const offset = ico.readUInt32LE(entry + 12);
      assert.ok(offset + length <= ico.length);
      checkPng(ico.subarray(offset, offset + length), size);
    }
  }
});

test("the touch icon stays on the standard crest", () => {
  assert.match(html, /<link rel="apple-touch-icon" href="apple-touch-icon.png" sizes="180x180">/);
  checkPng(read("apple-touch-icon.png"), 180);
});
