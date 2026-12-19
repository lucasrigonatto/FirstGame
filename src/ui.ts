import { TOWN_NPCS } from "./npc.ts";
import type { GameState } from "./game-state.ts";
import {
  GATE_HALF_WIDTH,
  GATE_Z,
  TOWN_HALF,
  WORLD_BOUNDS,
} from "./world.ts";

export type UiHandle = {
  update: (playerX: number, playerZ: number) => void;
  toggleSkills: () => void;
};

export function createUi(root: HTMLElement, state: GameState): UiHandle {
  const hud = document.createElement("div");
  hud.className = "hud";
  hud.innerHTML = `
    <div class="hud-banner">
      <h1>Lumenvale</h1>
      <p>Vila de Havenbrook · campo além do portão</p>
    </div>
    <div class="hud-help">
      WASD ou clique no chão para andar<br />
      Roda do mouse para zoom · K abre as skills
    </div>
    <div class="orb orb-hp"><span>HP</span><strong>${state.hp}/${state.maxHp}</strong></div>
    <div class="orb orb-mp"><span>MP</span><strong>${state.mp}/${state.maxMp}</strong></div>
    <div class="xp-wrap">
      <div class="xp-label">Nv ${state.level} · ${state.gold} ouro</div>
      <div class="xp-bar"><div class="xp-fill" style="width:${(state.xp / state.xpToNext) * 100}%"></div></div>
    </div>
    <div class="hotbar">
      <div class="hotbar-slot"><b>1</b><i class="icon-slash"></i><em>Talho</em></div>
      <div class="hotbar-slot locked"><b>2</b><i class="icon-bolt"></i><em>Lv 5</em></div>
      <div class="hotbar-slot locked"><b>3</b><i class="icon-heal"></i><em>Lv 5</em></div>
      <div class="hotbar-slot locked"><b>4</b><i class="icon-wing"></i><em>Lv 5</em></div>
    </div>
    <div class="skills-panel hidden">
      <h2>Skills</h2>
      <div class="skills-grid"></div>
    </div>
    <canvas class="minimap" width="168" height="168"></canvas>
  `;
  root.appendChild(hud);

  const grid = hud.querySelector(".skills-grid");
  if (grid) {
    for (const skill of state.skills) {
      const card = document.createElement("div");
      card.className = "skill-card";
      card.innerHTML = `
        <strong>${skill.name}</strong>
        <span>Nv ${skill.level}</span>
        <div class="skill-bar"><div style="width:${(skill.xp / skill.xpToNext) * 100}%"></div></div>
      `;
      grid.appendChild(card);
    }
  }

  const panel = hud.querySelector(".skills-panel");
  const minimap = hud.querySelector(".minimap");
  const ctx = minimap instanceof HTMLCanvasElement ? minimap.getContext("2d") : null;

  const drawMinimap = (playerX: number, playerZ: number): void => {
    if (!ctx || !(minimap instanceof HTMLCanvasElement)) {
      return;
    }
    const w = minimap.width;
    const h = minimap.height;
    const spanX = WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX;
    const spanZ = WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ;
    const toX = (x: number): number => ((x - WORLD_BOUNDS.minX) / spanX) * w;
    const toY = (z: number): number => ((z - WORLD_BOUNDS.minZ) / spanZ) * h;

    ctx.fillStyle = "#6faf45";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#8d8174";
    ctx.fillRect(toX(-TOWN_HALF), toY(-TOWN_HALF), toX(TOWN_HALF) - toX(-TOWN_HALF), toY(TOWN_HALF) - toY(-TOWN_HALF));
    ctx.strokeStyle = "#d9c7a4";
    ctx.lineWidth = 2;
    ctx.strokeRect(toX(-TOWN_HALF), toY(-TOWN_HALF), toX(TOWN_HALF) - toX(-TOWN_HALF), toY(GATE_Z) - toY(-TOWN_HALF));
    ctx.fillStyle = "#6faf45";
    ctx.fillRect(toX(-GATE_HALF_WIDTH), toY(GATE_Z) - 2, toX(GATE_HALF_WIDTH) - toX(-GATE_HALF_WIDTH), 5);
    ctx.fillStyle = "#3aa0d0";
    ctx.fillRect(toX(-46), toY(45.1), toX(46) - toX(-46), toY(50.9) - toY(45.1));
    ctx.fillStyle = "#c2b39a";
    ctx.fillRect(toX(-3.3), toY(45.1), toX(3.3) - toX(-3.3), toY(50.9) - toY(45.1));
    ctx.beginPath();
    ctx.fillStyle = "#3d9fd4";
    ctx.arc(toX(16.5), toY(64), 7, 0, Math.PI * 2);
    ctx.fill();
    for (const npc of TOWN_NPCS) {
      ctx.fillStyle = "#f0c14a";
      ctx.fillRect(toX(npc.x) - 1.5, toY(npc.z) - 1.5, 3, 3);
    }
    ctx.fillStyle = "#1f7a58";
    ctx.beginPath();
    ctx.arc(toX(playerX), toY(playerZ), 3.2, 0, Math.PI * 2);
    ctx.fill();
  };

  return {
    update: (playerX, playerZ) => {
      drawMinimap(playerX, playerZ);
    },
    toggleSkills: () => {
      panel?.classList.toggle("hidden");
    },
  };
}
