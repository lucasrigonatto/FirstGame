import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";

export function createNameTag(
  name: string,
  options: { quest?: boolean; player?: boolean; level?: number } = {},
): CSS2DObject {
  const root = document.createElement("div");
  root.className = options.player ? "nametag nametag-player" : "nametag";

  if (options.quest) {
    const marker = document.createElement("div");
    marker.className = "quest-marker";
    marker.textContent = "!";
    root.appendChild(marker);
  }

  const row = document.createElement("div");
  row.className = "nametag-row";

  const label = document.createElement("div");
  label.className = "nametag-name";
  label.textContent = name;
  row.appendChild(label);

  if (options.level !== undefined) {
    const badge = document.createElement("div");
    badge.className = "nametag-level";
    badge.textContent = `Lv ${options.level}`;
    row.appendChild(badge);
  }

  root.appendChild(row);

  const tag = new CSS2DObject(root);
  tag.position.set(0, 2.55, 0);
  tag.userData.nametag = true;
  return tag;
}
