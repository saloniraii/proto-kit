/**
 * Template gallery: render cards, on select load template into editor and switch to editor view.
 */

import { getToolIconSvg } from "./tools-data.js";

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

/**
 * @param {HTMLElement} gridEl - #gallery-grid
 * @param {(template: object) => void} onSelect
 * @param {object[]} templates - filtered templates for this step
 */
export function renderGallery(gridEl, onSelect, templates) {
  if (!gridEl) return;
  gridEl.innerHTML = "";
  templates.forEach((template) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "gallery-card";
    const iconSvg = getToolIconSvg(template.icon);
    card.innerHTML = `
      <div class="gallery-card-icon">${iconSvg}</div>
      <h3 class="gallery-card-title">${escapeHtml(template.name)}</h3>
      <p class="gallery-card-desc">${escapeHtml(template.description)}</p>
    `;
    card.addEventListener("click", () => onSelect(template));
    gridEl.appendChild(card);
  });
}
