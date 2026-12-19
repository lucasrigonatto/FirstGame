import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";

export function createNameTag(
  name: string,
  options: { quest?: boolean; player?: boolean } = {},
): CSS2DObject {
  const root = document.createElement("div");
  root.className = options.player ? "nametag nametag-player" : "nametag";

  if (options.quest) {
    const marker = document.createElement("div");
    marker.className = "quest-marker";
    marker.textContent = "!";
    root.appendChild(marker);
  }

  const label = document.createElement("div");
  label.className = "nametag-name";
  label.textContent = name;
  root.appendChild(label);

  const tag = new CSS2DObject(root);
  tag.position.set(0, 2.35, 0);
  return tag;
}
