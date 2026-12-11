"use strict";

const menu = document.querySelector(".menu");
const nav = document.getElementById("primary");
const links = [...nav.querySelectorAll("a")];
const sections = links.map(a => document.querySelector(a.hash));
const mobile = matchMedia("(max-width: 900px)");

function showMenu(open) {
  menu.hidden = !mobile.matches;
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("collapsed", !open && mobile.matches);
}

showMenu(false);
mobile.addEventListener("change", () => showMenu(false));
menu.addEventListener("click", () => showMenu(menu.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    showMenu(false);
    menu.focus();
  }
});

function selectSection() {
  const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = end ? sections.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight / 3);
  links.forEach((link, i) => {
    if (i === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

addEventListener("scroll", selectSection, { passive: true });
addEventListener("resize", selectSection);

// Without JavaScript each link jumps to its article, and all guides remain readable.
const library = document.getElementById("mods");
const strip = library.querySelector(".tabs");
const tabs = [...strip.querySelectorAll("a")];
const panels = tabs.map(tab => document.querySelector(tab.hash));
strip.setAttribute("role", "tablist");
const column = matchMedia("(min-width: 1001px)");
function setOrientation() {
  strip.setAttribute("aria-orientation", column.matches ? "vertical" : "horizontal");
}
setOrientation();
column.addEventListener("change", setOrientation);

function activate(index) {
  tabs.forEach((tab, i) => {
    tab.setAttribute("aria-selected", String(index === i));
    tab.tabIndex = index === i ? 0 : -1;
    panels[i].hidden = index !== i;
  });
}

function pick(index) {
  activate(index);
  history.replaceState(null, "", tabs[index].hash);
  tabs[index].focus();
}

tabs.forEach((tab, index) => {
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", panels[index].id);
  panels[index].setAttribute("role", "tabpanel");
  tab.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    pick(index);
  });
  tab.addEventListener("keydown", event => {
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowDown: column.matches ? (index + 1) % tabs.length : undefined,
      ArrowUp: column.matches ? (index + tabs.length - 1) % tabs.length : undefined,
      Home: 0,
      End: tabs.length - 1,
      " ": index,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    pick(next);
  });
});

// Bookmarks from the old site still land on the corresponding guide.
const aliases = { realmboard: "board", realmforge: "forge", realmqueue: "queue", realmaudio: "assets", realmboost: "boost" };
function openTarget() {
  const hash = location.hash.slice(1);
  const target = document.getElementById(Object.hasOwn(aliases, hash) ? aliases[hash] : hash);
  const index = panels.indexOf(target);
  if (index >= 0) {
    activate(index);
    library.scrollIntoView();
  } else if (target instanceof HTMLDetailsElement) {
    target.open = true;
    target.scrollIntoView();
  }
  selectSection();
}

activate(0);
addEventListener("hashchange", openTarget);
openTarget();

const viewer = document.querySelector("dialog");
const shot = viewer.querySelector("img");
const viewport = viewer.querySelector(".viewport");
const zoom = viewer.querySelector(".zoom");

function setZoom(active, x = 0.5, y = 0.5) {
  viewport.classList.toggle("zoomed", active);
  zoom.textContent = active ? "Fit to screen" : "Actual size";
  viewport.scrollLeft = active ? shot.width * x - viewport.clientWidth / 2 : 0;
  viewport.scrollTop = active ? shot.height * y - viewport.clientHeight / 2 : 0;
}

// Start on the loadout cards or champion portraits when zooming from the toolbar.
let focalPoint;
zoom.addEventListener("click", () => setZoom(!viewport.classList.contains("zoomed"), ...focalPoint));
shot.addEventListener("click", event => {
  if (zoom.hidden) return;
  setZoom(!viewport.classList.contains("zoomed"), event.offsetX / shot.width, event.offsetY / shot.height);
});
shot.addEventListener("load", () => { zoom.hidden = shot.naturalWidth <= viewport.clientWidth; });
for (const link of document.querySelectorAll(".preview")) {
  link.addEventListener("click", event => {
    if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    focalPoint = link.closest("#board") ? [0.86, 0.38] : link.closest(".hero") ? [0.1, 0.25] : [];
    shot.alt = link.querySelector("img").alt;
    zoom.hidden = true;
    shot.src = link.href;
    viewer.showModal();
  });
}
viewer.addEventListener("click", event => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener("close", () => {
  setZoom(false);
  shot.removeAttribute("src");
});

const repo = document.querySelector('meta[name="realm-repo"]').content;

// --- release notes: textContent only, so a note can never inject markup. ---

const text = (tag, value) => Object.assign(document.createElement(tag), { textContent: value });

// The few markdown shapes release notes use: headings, bullet lists and paragraphs; emphasis marks and link
// targets are dropped to their words.
function plain(line) {
  return line
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]{1,3}/g, "")
    .trim();
}

function notes(body) {
  const nodes = [];
  let block = null;
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || plain(line).startsWith("Download RealmSuite-Setup.exe below")) {
      block = null;
      continue;
    }
    const bullet = /^[-*+]\s+(.*)$/.exec(line);
    const heading = /^#{1,6}\s+(.*)$/.exec(line);
    if (bullet) {
      if (block?.tagName !== "UL") {
        block = document.createElement("ul");
        nodes.push(block);
      }
      block.append(text("li", plain(bullet[1])));
    } else if (heading) {
      nodes.push(text("h4", plain(heading[1])));
      block = null;
    } else if (block?.tagName === "P") {
      block.append(" " + plain(line));
    } else {
      block = text("p", plain(line));
      nodes.push(block);
    }
  }
  return nodes;
}

function entry(release, latest) {
  const item = document.createElement("details");
  item.open = latest;
  const title = text("summary", release.name || release.tag_name);
  if (release.published_at) {
    const date = text("time", new Date(release.published_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }));
    date.dateTime = release.published_at;
    title.append(date);
  }
  const link = text("a", "View release on GitHub ↗");
  link.href = release.html_url;
  link.className = "text-link";
  item.append(title, ...notes(release.body ?? ""), link);
  return item;
}

async function releases() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=6`, {
      signal: controller.signal,
    });
    if (!response.ok) return;
    const shown = (await response.json()).filter(release => !release.draft && !release.prerelease);
    if (!shown.length) return;
    document.querySelector("[data-changelog]").replaceChildren(...shown.map((r, i) => entry(r, i === 0)));
    document.querySelector("[data-version]").textContent = shown[0].tag_name;
    selectSection();
  } catch {
    // The download and the direct link to GitHub work without release metadata.
  } finally {
    clearTimeout(timer);
  }
}

releases();
