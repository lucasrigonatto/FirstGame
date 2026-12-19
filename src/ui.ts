import { TOWN_NPCS } from "./npc.ts";
import type { GameState } from "./game-state.ts";
import { HOTBAR_SKILLS } from "./hotbar.ts";
import {
  GATE_HALF_WIDTH,
  GATE_Z,
  TOWN_HALF,
  WORLD_BOUNDS,
} from "./world.ts";

export type TargetView = {
  name: string;
  hp?: number;
  maxHp?: number;
} | null;

export type UiHandle = {
  update: (playerX: number, playerZ: number) => void;
  toggleSkills: () => void;
  setTarget: (target: TargetView) => void;
  setArmedSlot: (slot: number | null) => void;
  onSkillClick: (handler: (slot: number) => void) => void;
};

export function createUi(root: HTMLElement, state: GameState): UiHandle {
  const hud = document.createElement("div");
  hud.className = "hud";
  hud.innerHTML = `
    <div class="hud-banner">
      <h1>Lumenvale</h1>
      <p>Havenbrook · the field beyond the south gate</p>
    </div>
    <div class="hud-help">
      WASD or click the ground to walk<br />
      Mouse wheel to zoom · K opens skills
    </div>
    <div class="target-frame hidden">
      <strong class="target-name"></strong>
      <div class="target-hp hidden"><div class="target-hp-fill"></div><span></span></div>
    </div>
    <div class="orb orb-hp"><span>HP</span><strong>${state.hp}/${state.maxHp}</strong></div>
    <div class="orb orb-mp"><span>MP</span><strong>${state.mp}/${state.maxMp}</strong></div>
    <div class="xp-wrap">
      <div class="xp-label">Lv ${state.level} · ${state.gold} gold</div>
      <div class="xp-bar"><div class="xp-fill" style="width:${(state.xp / state.xpToNext) * 100}%"></div></div>
    </div>
    <div class="hotbar">
      ${HOTBAR_SKILLS.map(
        (skill) => `
        <button class="hotbar-slot" data-slot="${skill.slot}" type="button">
          <b>${skill.slot}</b>
          <i class="icon-slash"></i>
          <em>${skill.name}</em>
        </button>`,
      ).join("")}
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
        <span>Lv ${skill.level}</span>
        <div class="skill-bar"><div style="width:${(skill.xp / skill.xpToNext) * 100}%"></div></div>
      `;
      grid.appendChild(card);
    }
  }

  const panel = hud.querySelector(".skills-panel");
  const targetFrame = hud.querySelector(".target-frame");
  const targetName = hud.querySelector(".target-name");
  const targetHp = hud.querySelector(".target-hp");
  const targetHpFill = hud.querySelector(".target-hp-fill");
  const targetHpText = hud.querySelector(".target-hp span");
  const minimap = hud.querySelector(".minimap");
  const ctx = minimap instanceof HTMLCanvasElement ? minimap.getContext("2d") : null;
  let skillHandler: ((slot: number) => void) | null = null;

  hud.querySelectorAll(".hotbar-slot").forEach((slot) => {
    slot.addEventListener("click", (event) => {
      event.stopPropagation();
      const value = Number((slot as HTMLElement).dataset.slot);
      skillHandler?.(value);
    });
  });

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
    setTarget: (target) => {
      if (!targetFrame || !targetName || !targetHp || !targetHpFill || !targetHpText) {
        return;
      }
      if (!target) {
        targetFrame.classList.add("hidden");
        return;
      }
      targetFrame.classList.remove("hidden");
      targetName.textContent = target.name;
      if (target.hp !== undefined && target.maxHp !== undefined) {
        targetHp.classList.remove("hidden");
        const ratio = Math.max(0, target.hp / target.maxHp);
        (targetHpFill as HTMLElement).style.width = `${ratio * 100}%`;
        targetHpText.textContent = `${Math.ceil(target.hp)}/${target.maxHp}`;
      } else {
        targetHp.classList.add("hidden");
      }
    },
    setArmedSlot: (slot) => {
      hud.querySelectorAll(".hotbar-slot").forEach((entry) => {
        entry.classList.toggle("armed", Number((entry as HTMLElement).dataset.slot) === slot);
      });
    },
    onSkillClick: (handler) => {
      skillHandler = handler;
    },
  };
}
