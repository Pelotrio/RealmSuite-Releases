"use strict";

// On small screens and without scripting each illustration follows its own text.
const wide = matchMedia("(min-width: 960px)");
const scenes = [...document.querySelectorAll(".scene")];
function showScene(selected) {
  for (const scene of scenes) {
    const current = scene === selected;
    const visual = scene.querySelector(".visual");
    visual.hidden = wide.matches && !current;
    if (visual.hidden) visual.querySelector("video")?.pause();
    scene.querySelector("button")?.setAttribute("aria-pressed", String(current));
  }
}
function layoutGallery() {
  for (const scene of scenes) {
    const heading = scene.querySelector("h3");
    if (wide.matches) {
      const button = document.createElement("button");
      button.textContent = heading.textContent;
      button.setAttribute("aria-controls", scene.querySelector(".visual").id);
      button.addEventListener("click", () => showScene(scene));
      heading.replaceChildren(button);
    } else {
      heading.replaceChildren(heading.textContent);
    }
  }
  document.querySelector(".gallery").classList.toggle("ready", wide.matches);
  showScene(scenes[0]);
}
function openTarget() {
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
  if (scenes.includes(target)) showScene(target);
}
layoutGallery();
wide.addEventListener("change", layoutGallery);
addEventListener("hashchange", openTarget);
openTarget();

const viewer = document.querySelector("dialog");
const shot = viewer.querySelector("img");
const viewport = viewer.querySelector(".viewport");
const zoom = viewer.querySelector(".zoom");
let center = 0.5;

function setZoom(active, x = center, y = 0.5) {
  viewport.classList.toggle("zoomed", active);
  zoom.textContent = active ? "Fit to screen" : "Actual size";
  viewport.scrollLeft = active ? shot.width * x - viewport.clientWidth / 2 : 0;
  viewport.scrollTop = active ? shot.height * y - viewport.clientHeight / 2 : 0;
}
zoom.addEventListener("click", () => setZoom(!viewport.classList.contains("zoomed")));
shot.addEventListener("click", event => {
  if (!zoom.hidden) setZoom(!viewport.classList.contains("zoomed"), event.offsetX / shot.width, event.offsetY / shot.height);
});
shot.addEventListener("load", () => { zoom.hidden = shot.naturalWidth <= shot.width; });
for (const link of document.querySelectorAll(".preview")) {
  link.addEventListener("click", event => {
    if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    center = link.closest("#board") ? 0.86 : 0.5;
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
