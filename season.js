"use strict";

// Set the palette before loading the stylesheet. The normal design needs no script.
const previewDate = new URLSearchParams(location.search).get("date");
const tabIcons = Array.from(document.querySelectorAll('link[rel="icon"]'), icon => ({
  icon, normal: icon.getAttribute("href"),
}));
function setSeason() {
  const local = new Date();
  const preview = /^\d{4}-\d{2}-\d{2}$/.test(previewDate);
  const day = preview ? previewDate : [
    local.getFullYear(),
    String(local.getMonth() + 1).padStart(2, "0"),
    String(local.getDate()).padStart(2, "0"),
  ].join("-");
  const winter = day >= "2026-12-25" && day <= "2026-12-27";
  document.documentElement.classList.toggle("winter", winter);
  for (const { icon, normal } of tabIcons) {
    const href = winter ? icon.dataset.christmas : normal;
    if (icon.getAttribute("href") !== href) icon.href = href;
  }
  if (!preview) setTimeout(setSeason, local.setHours(24, 0, 0, 0) - Date.now() + 100);
}
setSeason();
