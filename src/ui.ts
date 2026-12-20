import { TOWN_NPCS } from "./npc.ts";
import { ZONE_NAMES, zoneAt } from "./zones.ts";
import { sampleRiver } from "./river.ts";
import { heightAt } from "./terrain.ts";
import { SKILL_DEFS, xpProgress, type GameState } from "./game-state.ts";
import { HOTBAR_SKILLS } from "./hotbar.ts";
import {
  GATE_Z,
  TOWN_HALF,
  WORLD_BOUNDS,
} from "./world.ts";

export type TargetView = {
  name: string;
  hp?: number;
  maxHp?: number;
} | null;

export type HudState = {
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  gold: number;
  totalLevel: number;
  xpRatio: number;
  cooldowns: number[];
  mana: number;
};

export type UiHandle = {
  update: (playerX: number, playerZ: number, hud?: HudState) => void;
  toggleSkills: () => void;
  refreshSkills: (state: GameState) => void;
  setTarget: (target: TargetView) => void;
  setArmedSlot: (slot: number | null) => void;
  onSkillClick: (handler: (slot: number) => void) => void;
  flashDamage: () => void;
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
      Mouse wheel to zoom · K skills · I inventory
    </div>
    <div class="target-frame hidden">
      <strong class="target-name"></strong>
      <div class="target-hp hidden"><div class="target-hp-fill"></div><span></span></div>
    </div>
    <div class="vitals">
      <div class="portrait">Y</div>
      <div class="vitals-body">
        <div class="vitals-name">You · Lv 14</div>
        <div class="bar hp-bar"><div class="bar-fill"></div><span></span></div>
        <div class="bar mp-bar"><div class="bar-fill"></div><span></span></div>
        <div class="bar xp-thin"><div class="bar-fill"></div></div>
      </div>
    </div>
    <div class="hotbar">
      ${HOTBAR_SKILLS.map(
        (skill) => `
        <button class="hotbar-slot" data-slot="${skill.slot}" type="button">
          <b>${skill.slot}</b>
          <i class="cd-sweep"></i>
          <em>${skill.name}</em>
        </button>`,
      ).join("")}
    </div>
    <div class="skills-panel hidden">
      <h2>Skills</h2>
      <div class="skills-total"></div>
      <div class="skills-grid"></div>
    </div>
    <canvas class="minimap" width="168" height="168"></canvas>
    <div class="zone-label">Havenbrook</div>
  `;
  root.appendChild(hud);

  const grid = hud.querySelector(".skills-grid");
  if (grid) {
    for (const skill of SKILL_DEFS) {
      const progress = xpProgress(state.skillXp[skill.id]);
      const card = document.createElement("div");
      card.className = "skill-card";
      card.dataset.skill = skill.id;
      card.title = `${progress.need - progress.into} XP to next`;
      card.innerHTML = `<strong>${skill.name}</strong><span>Lv ${progress.level}</span><div class="skill-bar"><div style="width:${progress.ratio * 100}%"></div></div>`;
      grid.appendChild(card);
    }
  }

  const panel = hud.querySelector(".skills-panel");
  const targetFrame = hud.querySelector(".target-frame");
  const targetName = hud.querySelector(".target-name");
  const targetHp = hud.querySelector(".target-hp");
  const targetHpFill = hud.querySelector(".target-hp-fill");
  const targetHpText = hud.querySelector(".target-hp span");
  const vitals = hud.querySelector(".vitals");
  const nameEl = hud.querySelector(".vitals-name");
  const hpFill = hud.querySelector(".hp-bar .bar-fill");
  const mpFill = hud.querySelector(".mp-bar .bar-fill");
  const hpText = hud.querySelector(".hp-bar span");
  const mpText = hud.querySelector(".mp-bar span");
  const xpFill = hud.querySelector(".xp-thin .bar-fill");
  const minimap = hud.querySelector(".minimap");
  const zoneLabel = hud.querySelector(".zone-label");
  const ctx = minimap instanceof HTMLCanvasElement ? minimap.getContext("2d") : null;
  let skillHandler: ((slot: number) => void) | null = null;
  let shownHp = state.hp;
  let shownMp = state.mp;

  hud.querySelectorAll(".hotbar-slot").forEach((slot) => {
    slot.addEventListener("click", (event) => {
      event.stopPropagation();
      skillHandler?.(Number((slot as HTMLElement).dataset.slot));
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
    ctx.strokeStyle = "#3aa0d0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    sampleRiver(36).forEach((sample, index) => {
      const px = toX(sample.x);
      const py = toY(sample.z);
      if (index === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    });
    ctx.stroke();
    ctx.beginPath();
    ctx.fillStyle = "#3d9fd4";
    ctx.arc(toX(16.5), toY(64), 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6f675f";
    ctx.fillRect(toX(-43.4), toY(55), Math.max(2, toX(-40.6) - toX(-43.4)), Math.max(3, toY(69) - toY(55)));
    for (let mz = 120; mz <= 250; mz += 8) {
      for (let mx = -80; mx <= 80; mx += 8) {
        const h = heightAt(mx, mz);
        const shade = Math.min(220, 90 + h * 8);
        ctx.fillStyle = `rgb(${shade}, ${shade - 8}, ${shade - 18})`;
        ctx.fillRect(toX(mx), toY(mz), Math.max(2, toX(mx + 8) - toX(mx)), Math.max(2, toY(mz + 8) - toY(mz)));
      }
    }
    ctx.fillStyle = "#2a2118";
    ctx.beginPath();
    ctx.arc(toX(8), toY(198), 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4efe4";
    ctx.fillRect(toX(-42) - 2, toY(118) - 2, 4, 4);
    ctx.fillStyle = "#8d8680";
    ctx.fillRect(toX(72) - 2, toY(92) - 2, 4, 4);
    ctx.fillRect(toX(-24) - 2, toY(104) - 2, 4, 4);
    if (zoneLabel) {
      zoneLabel.textContent = ZONE_NAMES[zoneAt(playerX, playerZ)];
    }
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
    update: (playerX, playerZ, hudState) => {
      drawMinimap(playerX, playerZ);
      if (!hudState) {
        return;
      }
      shownHp += (hudState.hp - shownHp) * 0.2;
      shownMp += (hudState.mp - shownMp) * 0.2;
      if (nameEl) {
        nameEl.textContent = `You · Lv ${hudState.totalLevel}`;
      }
      if (hpFill instanceof HTMLElement) {
        hpFill.style.width = `${(shownHp / hudState.maxHp) * 100}%`;
      }
      if (mpFill instanceof HTMLElement) {
        mpFill.style.width = `${(shownMp / hudState.maxMp) * 100}%`;
      }
      if (hpText) {
        hpText.textContent = `${Math.ceil(hudState.hp)}/${hudState.maxHp}`;
      }
      if (mpText) {
        mpText.textContent = `${Math.ceil(hudState.mp)}/${hudState.maxMp}`;
      }
      if (xpFill instanceof HTMLElement) {
        xpFill.style.width = `${hudState.xpRatio * 100}%`;
      }
      vitals?.classList.toggle("low-hp", hudState.hp / hudState.maxHp < 0.3);
      hud.querySelectorAll(".hotbar-slot").forEach((slot) => {
        const index = Number((slot as HTMLElement).dataset.slot);
        const skill = HOTBAR_SKILLS[index - 1];
        const remain = hudState.cooldowns[index] ?? 0;
        const sweep = slot.querySelector(".cd-sweep");
        if (sweep instanceof HTMLElement && skill) {
          sweep.style.height = `${Math.max(0, remain / skill.cooldown) * 100}%`;
        }
        slot.classList.toggle("no-mana", !!skill && hudState.mana < skill.mana);
      });
    },
    toggleSkills: () => {
      panel?.classList.toggle("hidden");
    },
    refreshSkills: (next) => {
      const total = hud.querySelector(".skills-total");
      if (total) {
        const sum = SKILL_DEFS.reduce((value, skill) => value + xpProgress(next.skillXp[skill.id]).level, 0);
        total.textContent = `Total level ${sum}`;
      }
      for (const skill of SKILL_DEFS) {
        const card = hud.querySelector(`[data-skill="${skill.id}"]`);
        const progress = xpProgress(next.skillXp[skill.id]);
        const level = card?.querySelector("span");
        const fill = card?.querySelector(".skill-bar > div");
        if (level) level.textContent = `Lv ${progress.level}`;
        if (fill instanceof HTMLElement) fill.style.width = `${progress.ratio * 100}%`;
        if (card instanceof HTMLElement) {
          card.title = `${Math.max(0, progress.need - progress.into)} XP to next`;
        }
      }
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
        (targetHpFill as HTMLElement).style.width = `${Math.max(0, target.hp / target.maxHp) * 100}%`;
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
    flashDamage: () => {
      vitals?.classList.add("hurt");
      window.setTimeout(() => vitals?.classList.remove("hurt"), 180);
    },
  };
}
