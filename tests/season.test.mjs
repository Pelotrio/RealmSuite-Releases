import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const script = readFileSync(new URL("../season.js", import.meta.url), "utf8");

function open(date, search = "") {
  const page = {
    icons: ["svg", "ico", "png"].map(extension => ({
      href: "crest." + extension,
      dataset: { christmas: "hat." + extension },
      getAttribute(key) { return this[key]; },
    })),
  };
  class Clock extends Date {
    constructor() { super(date); }
    static now() { return date.getTime(); }
  }
  runInNewContext(script, {
    Date: Clock, URLSearchParams, location: { search },
    document: {
      querySelectorAll(selector) {
        assert.equal(selector, 'link[rel="icon"]');
        return page.icons;
      },
      documentElement: { classList: {
        toggle(key, active) { page[key] = active; },
      } },
    },
    setTimeout(callback, delay) {
      page.tick = () => {
        date = new Date(date.getTime() + delay);
        callback();
      };
    },
  });
  return page;
}

test("the local clock switches the look at midnight even while the page stays open", () => {
  const page = open(new Date(2026, 11, 23, 23, 59, 59));
  for (const active of [false, true, true, true, true, false]) {
    assert.equal(page.winter, active);
    assert.deepEqual(page.icons.map(icon => icon.href),
      active ? ["hat.svg", "hat.ico", "hat.png"] : ["crest.svg", "crest.ico", "crest.png"]);
    page.tick();
  }
  assert.equal(open(new Date(2027, 11, 25)).winter, false);
});

test("preview dates can force either look without affecting the clock", () => {
  const date = new Date(2027, 0, 1);
  assert.equal(open(date, "?date=2026-12-25").winter, true);
  assert.equal(open(new Date(2026, 11, 26), "?date=2027-01-01").winter, false);
  assert.equal(open(date, "?date=2026-12-26x").winter, false);
  assert.equal(open(date).winter, false);
});
