import * as THREE from "three";
import { CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import { buildField } from "./field.ts";
import { addSkillXp, createGameState, totalLevel, xpProgress, type SkillId } from "./game-state.ts";
import { loadGame, readSavedBank, readSavedBankGold, readSavedEquipment, readSavedHotbar, readSavedInventory, saveGame } from "./save.ts";
import { HOTBAR_SKILLS } from "./hotbar.ts";
import { InteractRegistry, makeHoverRing, type Interactable } from "./interact.ts";
import { WalkGrid } from "./pathfinding.ts";
import { createPlayer } from "./player.ts";
import { buildTown } from "./town.ts";
import { createUi } from "./ui.ts";
import { createDialog, DIALOGS } from "./dialog.ts";
import { createMurklets, createWolves, murkletBump } from "./enemies.ts";
import { buildMountains } from "./mountains.ts";
import { buildLife, scareRabbits } from "./life.ts";
import { createNodes, relocateFishSpot, rollYield, type GatherNode } from "./gathering.ts";
import { Inventory, ITEMS, isAxe, isPickaxe, isRod, sellPrice, type ItemId } from "./inventory.ts";
import { renderShop, shopForNpc, type ShopDef } from "./shop.ts";
import { iconImg } from "./icons.ts";
import { createTooltips, itemTooltip, lifeSkillTooltip, skillTooltip, worldTooltip } from "./tooltips.ts";
import type { Obstacle } from "./world.ts";
import { createVfx } from "./vfx.ts";
import { createSky } from "./polish.ts";
import { ZONE_NAMES, zoneAt } from "./zones.ts";
import { distToRiver, isWater, pushOutOfWater } from "./river.ts";
import { heightAt } from "./terrain.ts";
import { createFishSpotVisual, createFishingRig, type FishSpotVisual } from "./fishing.ts";
import { createLootField } from "./loot.ts";
import { RECIPES, recipeById, type RecipeId } from "./craft.ts";
import { enhanceStep, glowTier, PLAYABLE_ENHANCE } from "./enhance.ts";
import { equipmentTotals, readEquipment, type Equipment } from "./equipment.ts";
import type { EquipSlot } from "./inventory.ts";

const YAW = Math.PI / 4;
const PITCH = 0.58;
const CAMERA_DISTANCE = 42;
const TALK_RANGE = 2.4;

type DebugApi = {
  x: number;
  z: number;
  pathing: boolean;
  lastPathMs: number;
  target: string | null;
  armedSlot: number | null;
  clickWorld: (x: number, z: number) => void;
  clickNpc: (name: string) => void;
  clickHostile: () => void;
  clickEnemy: (id: string) => void;
  standNearHostile: () => void;
  heal: () => void;
  demoCast: (slot: number) => void;
  casting: () => number | null;
  clickNode: (id: string) => void;
  logs: () => number;
  planks: () => number;
  giveLogs: (count: number) => void;
  givePotion: () => void;
  potions: () => number;
  holdKey: (code: string, down: boolean) => void;
  pressSkill: (slot: number) => void;
  hp: number;
  enemyHp: number;
  gold: () => number;
  giveGold: (amount: number) => void;
  zone: () => string;
  pathMs: () => number;
  fishSpots: () => Array<{ id: string; x: number; z: number; yieldLeft: number }>;
  setYield: (id: string, value: number) => void;
  treesInWater: () => number;
    fishing: () => boolean;
    wolves: () => Array<{ id: string; name: string; x: number; z: number; hp: number; alive: boolean }>;
    loot: () => Array<{ id: string; name: string; x: number; z: number; gold: number; item: string | null; count: number }>;
    clickLoot: (id: string) => void;
    pelts: () => number;
    bankCount: (id: string) => number;
    openBank: () => void;
    giveOre: (count: number) => void;
    weaponPlus: () => number;
    openEnhance: () => void;
    die: () => void;
    foes: () => Array<{ id: string; name: string; x: number; z: number; water: boolean }>;
    height: () => number;
};

export function startGame(root: HTMLElement): void {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd7c4a0);
  scene.fog = new THREE.Fog(0xcbb892, 70, 210);
  scene.add(createSky());

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(root.clientWidth, root.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.style.filter = "saturate(1.12)";
  root.appendChild(renderer.domElement);

  const labels = new CSS2DRenderer();
  labels.setSize(root.clientWidth, root.clientHeight);
  labels.domElement.style.position = "absolute";
  labels.domElement.style.inset = "0";
  labels.domElement.style.pointerEvents = "none";
  root.appendChild(labels.domElement);

  const state = loadGame() ?? createGameState();
  const ui = createUi(root, state);
  const dialog = createDialog(root);
  const talked = new Set<string>();
  dialog.onClosed((id, completed) => {
    if (!completed) {
      return;
    }
    talked.add(id);
    const npc = town.npcs.find((entry) => entry.id === id);
    npc?.setQuestMarker(false);
    if (id === "elder-rowan") {
      if (!inventory.count("minor-health-potion")) {
        inventory.add("minor-health-potion", 3);
      }
      grantStarterTools();
      equipStarterTools();
      player.applyGear(equipment);
      renderInventory();
      showMessage("Elder Rowan gives you potions and starter tools");
    }
    const shop = shopForNpc(id);
    if (shop) {
      openShop(shop);
    }
    if (id === "torren") {
      openEnhance();
    }
  });

  type GameSettings = {
    zoomSensitivity: number;
    routeLine: boolean;
    damageSize: number;
  };
  const settingsKey = "lumenvale-settings";
  const settings: GameSettings = {
    zoomSensitivity: 1,
    routeLine: true,
    damageSize: 1,
  };
  try {
    const raw = localStorage.getItem(settingsKey);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GameSettings>;
      if (typeof parsed.zoomSensitivity === "number") settings.zoomSensitivity = parsed.zoomSensitivity;
      if (typeof parsed.routeLine === "boolean") settings.routeLine = parsed.routeLine;
      if (typeof parsed.damageSize === "number") settings.damageSize = parsed.damageSize;
    }
  } catch {
    // Keep defaults if settings cannot be read.
  }
  const saveSettings = (): void => {
    localStorage.setItem(settingsKey, JSON.stringify(settings));
    document.documentElement.style.setProperty("--dmg-size", `${settings.damageSize}`);
  };
  saveSettings();
  let viewSize = 15;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 420);
  const look = new THREE.Vector3(0, 1.1, 11.5);
  const offset = new THREE.Vector3();

  const hemi = new THREE.HemisphereLight(0xffe2c4, 0x6a8a42, 0.92);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffd2a1, 1.72);
  sun.position.set(28, 42, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 120;
  sun.shadow.camera.left = -50;
  sun.shadow.camera.right = 50;
  sun.shadow.camera.top = 50;
  sun.shadow.camera.bottom = -50;
  sun.shadow.bias = -0.0007;
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 2.6;
  scene.add(sun);
  scene.add(sun.target);

  const town = buildTown();
  const field = buildField();
  const mountains = buildMountains();
  const life = buildLife();
  scene.add(town.group, field.group, mountains.group, life.group);

  const params = new URLSearchParams(window.location.search);
  const spawn = params.get("spawn");
  if (spawn === "town") {
    state.x = 0;
    state.z = 4;
  } else if (spawn === "field") {
    state.x = 0;
    state.z = 30;
  } else if (spawn === "forge") {
    state.x = 10.6;
    state.z = -3.2;
  } else if (spawn === "pond") {
    state.x = 16.5;
    state.z = 57.5;
  } else if (spawn === "cliff") {
    state.x = -38.5;
    state.z = 62;
  } else if (spawn === "bridge") {
    state.x = 14;
    state.z = 42;
  } else if (spawn === "mountains") {
    state.x = 4;
    state.z = 150;
  } else if (spawn === "cave") {
    state.x = 8;
    state.z = 196;
  }

  const player = createPlayer();
  player.position.set(state.x, heightAt(state.x, state.z), state.z);
  scene.add(player.group);

  const obstacles: Obstacle[] = [...town.obstacles, ...field.obstacles, ...mountains.obstacles, ...life.obstacles];
  const grid = new WalkGrid();
  grid.rebuild(obstacles);

  const enemies = [...createMurklets(), ...createWolves()];
  const enemyRoot = new THREE.Group();
  for (const enemy of enemies) {
    enemyRoot.add(enemy.group);
  }
  scene.add(enemyRoot);
  const vfx = createVfx(scene);
  const vignette = document.createElement("div");
  vignette.className = "hit-vignette";
  root.appendChild(vignette);

  const floatLayer = document.createElement("div");
  floatLayer.className = "float-layer";
  root.appendChild(floatLayer);
  const castBar = document.createElement("div");
  castBar.className = "cast-bar";
  castBar.innerHTML = "<div></div>";
  root.appendChild(castBar);
  const levelBanner = document.createElement("div");
  levelBanner.className = "level-banner";
  root.appendChild(levelBanner);

  const inventory = new Inventory();
  inventory.gold = state.gold;
  readSavedInventory().forEach((entry, index) => {
    if (!entry || typeof entry !== "object") {
      return;
    }
    const slot = entry as { id?: string; count?: number };
    if (slot.id && slot.id in ITEMS && typeof slot.count === "number" && slot.count > 0 && index < inventory.slots.length) {
      inventory.slots[index] = { id: slot.id as ItemId, count: slot.count };
    }
  });
  const equipment: Equipment = readEquipment(readSavedEquipment());
  const grantStarterTools = (): void => {
    const tools: ItemId[] = [
      "bronze-axe",
      "bronze-pickaxe",
      "fishing-rod",
      "wooden-sword",
      "cloth-cap",
      "cloth-tunic",
      "cloth-leggings",
      "leather-boots",
      "cloth-gloves",
      "leather-bracers",
      "traveler-cape",
      "copper-necklace",
      "throwing-knives",
    ];
    for (const id of tools) {
      if (inventory.count(id) === 0 && !Object.values(equipment).some((slot) => slot?.id === id)) {
        inventory.add(id, id === "throwing-knives" ? 10 : 1);
      }
    }
  };
  const equipStarterTools = (): void => {
    const worn: Array<[EquipSlot, ItemId]> = [
      ["axe", "bronze-axe"],
      ["pickaxe", "bronze-pickaxe"],
      ["rod", "fishing-rod"],
      ["weapon", "wooden-sword"],
    ];
    for (const [slot, id] of worn) {
      if (!equipment[slot] && inventory.count(id) > 0) {
        inventory.remove(id, 1);
        equipment[slot] = { id, count: 1 };
      }
    }
  };
  const playedBefore = state.gold > 0 || Object.values(state.skillXp).some((xp) => xp > 0);
  if (playedBefore) {
    grantStarterTools();
  }
  const nodes = createNodes();
  const nodeRoot = new THREE.Group();
  scene.add(nodeRoot);
  const nodeMeshes = new Map<string, THREE.Object3D>();
  const fishVisuals = new Map<string, FishSpotVisual>();

  const makeProxy = (node: GatherNode): THREE.Object3D => {
    if (node.kind === "fish-pond" || node.kind === "fish-river") {
      const visual = createFishSpotVisual();
      visual.group.position.set(node.x, 0, node.z);
      fishVisuals.set(node.id, visual);
      return visual.group;
    }
    const color =
      node.kind === "tree" ? 0x2f7d3a :
      node.kind === "vein" ? 0xc4843a :
      node.kind === "campfire" ? 0xff8a3a :
      0x8a5a32;
    const mesh = new THREE.Mesh(
      node.kind === "workbench"
        ? new THREE.BoxGeometry(2.4, 1.6, 1.8)
        : new THREE.CylinderGeometry(0.45, 0.45, node.kind === "tree" ? 2.2 : 0.4, 10),
      new THREE.MeshStandardMaterial({
        color,
        transparent: true,
        opacity: node.kind === "tree" || node.kind === "workbench" ? 0.02 : 0.9,
      }),
    );
    mesh.position.set(node.x, node.kind === "tree" ? 1.1 : node.kind === "workbench" ? 0.9 : 0.3, node.z);
    return mesh;
  };

  for (const node of nodes) {
    const proxy = makeProxy(node);
    nodeRoot.add(proxy);
    nodeMeshes.set(node.id, proxy);
  }
  const fishingRig = createFishingRig(scene);
  const tipWorld = new THREE.Vector3();
  const zoneBanner = document.createElement("div");
  zoneBanner.className = "zone-banner";
  root.appendChild(zoneBanner);
  let currentZone = zoneAt(state.x, state.z);
  let zoneBannerUntil = 0;
  const hoverTip = document.createElement("div");
  hoverTip.className = "world-tip hidden";
  root.appendChild(hoverTip);
  const biteMark = document.createElement("div");
  biteMark.className = "bite-mark hidden";
  biteMark.textContent = "!";
  root.appendChild(biteMark);

  const invPanel = document.createElement("div");
  invPanel.className = "inv-panel hidden";
  root.appendChild(invPanel);
  const bankPanel = document.createElement("div");
  bankPanel.className = "bank-panel hidden";
  root.appendChild(bankPanel);
  const bankSlots: Array<{ id: ItemId; count: number } | null> = Array.from({ length: 60 }, () => null);
  readSavedBank().forEach((entry, index) => {
    if (!entry || typeof entry !== "object" || index >= bankSlots.length) {
      return;
    }
    const slot = entry as { id?: string; count?: number };
    if (slot.id && slot.id in ITEMS && typeof slot.count === "number" && slot.count > 0) {
      bankSlots[index] = { id: slot.id as ItemId, count: slot.count };
    }
  });
  let bankGold = readSavedBankGold();
  let bankOpen = false;
  const craftPanel = document.createElement("div");
  craftPanel.className = "craft-panel hidden";
  craftPanel.innerHTML = `
    <h2>Workshop</h2>
    <div class="craft-recipes"></div>
    <div class="craft-queue">Queue empty</div>
  `;
  root.appendChild(craftPanel);
  const craftBar = document.createElement("div");
  craftBar.className = "craft-bar hidden";
  craftBar.innerHTML = "<div></div>";
  root.appendChild(craftBar);
  const craftQueue: RecipeId[] = [];
  let craftLeft = 0;
  let craftTotal = 0;
  const reserved = (id: ItemId): number => {
    let total = 0;
    for (const recipeId of craftQueue) {
      const recipe = recipeById(recipeId);
      const need = recipe?.materials.find((mat) => mat.id === id);
      total += need?.count ?? 0;
    }
    return total;
  };
  const canQueue = (id: RecipeId): boolean => {
    const recipe = recipeById(id);
    if (!recipe || craftQueue.length >= 5) {
      return false;
    }
    return recipe.materials.every((mat) => inventory.count(mat.id) >= reserved(mat.id) + mat.count);
  };
  const refreshCraftPanel = (): void => {
    const recipes = craftPanel.querySelector(".craft-recipes");
    if (recipes) {
      recipes.innerHTML = RECIPES.map((recipe) => {
        const mats = recipe.materials
          .map((mat) => {
            const owned = inventory.count(mat.id);
            const ok = owned >= reserved(mat.id) + mat.count;
            return `<span class="${ok ? "mat-ok" : "mat-bad"}">${ITEMS[mat.id].name} ${owned}/${mat.count}</span>`;
          })
          .join(" · ");
        return `<div class="craft-recipe">${iconImg(recipe.result, 28)}<button data-recipe="${recipe.id}" type="button">${recipe.name}<span>${mats} · ${recipe.seconds}s</span></button><button data-craft5="${recipe.id}" type="button">x5</button></div>`;
      }).join("");
    }
    const queue = craftPanel.querySelector(".craft-queue");
    if (queue) {
      queue.innerHTML = craftQueue.length
        ? craftQueue
            .map((id, index) => {
              const recipe = recipeById(id);
              const left = index === 0 ? Math.max(0, craftLeft).toFixed(1) : (recipe?.seconds ?? 0).toFixed(1);
              const progress = index === 0 && craftTotal > 0 ? Math.max(0, 1 - craftLeft / craftTotal) : 0;
              return `<div class="craft-slot">${recipe ? iconImg(recipe.result, 24) : ""}<span>${recipe?.name ?? id}<small>${left}s</small></span><i style="width:${progress * 100}%"></i><button data-cancel="${index}" type="button">x</button></div>`;
            })
            .join("")
        : "Queue empty";
    }
  };
  const stopCraft = (clearQueue: boolean): void => {
    craftLeft = 0;
    craftTotal = 0;
    if (clearQueue) {
      craftQueue.length = 0;
    } else {
      craftQueue.shift();
    }
    player.setCrafting(false);
    craftBar.classList.add("hidden");
    refreshCraftPanel();
  };
  const beginNextCraft = (): void => {
    const recipe = recipeById(craftQueue[0] ?? "");
    if (!recipe) {
      stopCraft(true);
      return;
    }
    if (!recipe.materials.every((mat) => inventory.count(mat.id) >= mat.count)) {
      showMessage("Missing materials");
      stopCraft(true);
      return;
    }
    craftTotal = recipe.seconds;
    craftLeft = recipe.seconds;
    player.setCrafting(true);
    craftBar.classList.remove("hidden");
    refreshCraftPanel();
  };
  craftPanel.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest("button");
    if (!button) {
      return;
    }
    if (button.dataset.cancel) {
      const index = Number(button.dataset.cancel);
      if (index === 0 && craftQueue.length > 0) {
        stopCraft(false);
        if (craftQueue.length > 0) {
          beginNextCraft();
        }
      } else if (index > 0) {
        craftQueue.splice(index, 1);
        refreshCraftPanel();
      }
      return;
    }
    const recipe = (button.dataset.recipe ?? button.dataset.craft5) as RecipeId | undefined;
    if (!recipe) {
      return;
    }
    const times = button.dataset.craft5 ? 5 : 1;
    let queued = 0;
    for (let i = 0; i < times; i += 1) {
      if (craftQueue.length >= 5) {
        showMessage("Queue is full");
        break;
      }
      if (!canQueue(recipe)) {
        if (queued === 0) {
          showMessage("Missing materials");
        }
        break;
      }
      craftQueue.push(recipe);
      queued += 1;
    }
    if (queued > 0 && craftLeft <= 0) {
      beginNextCraft();
    } else {
      refreshCraftPanel();
    }
  });
  const message = document.createElement("div");
  message.className = "game-message";
  root.appendChild(message);
  const settingsPanel = document.createElement("div");
  settingsPanel.className = "settings-panel hidden";
  settingsPanel.innerHTML = `
    <h2>Settings</h2>
    <label>Music <input type="checkbox" disabled></label>
    <label>Sound <input type="checkbox" disabled></label>
    <label>Zoom sensitivity <input data-setting="zoom" type="range" min="0.5" max="2" step="0.1" value="${settings.zoomSensitivity}"></label>
    <label>Route line <input data-setting="route" type="checkbox" ${settings.routeLine ? "checked" : ""}></label>
    <label>Damage numbers <input data-setting="damage" type="range" min="0.7" max="1.6" step="0.1" value="${settings.damageSize}"></label>
    <button type="button" data-reset-save>Reset save</button>
  `;
  root.appendChild(settingsPanel);
  settingsPanel.addEventListener("input", (event) => {
    const target = event.target as HTMLInputElement;
    if (target.dataset.setting === "zoom") settings.zoomSensitivity = Number(target.value);
    if (target.dataset.setting === "route") settings.routeLine = target.checked;
    if (target.dataset.setting === "damage") settings.damageSize = Number(target.value);
    saveSettings();
    if (!settings.routeLine) trail.visible = false;
  });
  settingsPanel.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest("[data-reset-save]");
    if (!button) return;
    if (window.confirm("Reset your save? This cannot be undone.")) {
      localStorage.removeItem("lumenvale-save-v1");
      window.location.reload();
    }
  });
  const deathPanel = document.createElement("div");
  deathPanel.className = "death-panel hidden";
  deathPanel.innerHTML = `<h2>You died</h2><p>You died.</p><button type="button" data-respawn>Respawn</button>`;
  root.appendChild(deathPanel);
  deathPanel.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest("[data-respawn]");
    if (!button) return;
    dead = false;
    deathPanel.classList.add("hidden");
    player.position.set(0, 0, 4);
    player.clearPath();
    state.hp = state.maxHp;
    state.mp = state.maxMp;
    state.x = 0;
    state.z = 4;
  });
  const showMessage = (text: string): void => {
    message.textContent = text;
    message.classList.add("visible");
    window.setTimeout(() => message.classList.remove("visible"), 1400);
  };
  const enhancePanel = document.createElement("div");
  enhancePanel.className = "enhance-panel hidden";
  root.appendChild(enhancePanel);
  const renderEnhance = (): void => {
    const weapon = equipment.weapon;
    const plus = weapon?.plus ?? 0;
    const step = enhanceStep(plus);
    const canEnhance = Boolean(weapon && step && step.level <= PLAYABLE_ENHANCE);
    enhancePanel.innerHTML = `<h2>Torren's Forge</h2><p>${weapon ? `${ITEMS[weapon.id].name} +${plus}` : "Equip a weapon first."}</p><p>${step && canEnhance ? `Next +${step.level}: ${step.gold}g + ${step.ore} Copper Ore. Success ${Math.round(step.success * 100)}%.` : "This taste stops at +5. The forge data already knows +15."}</p><p>Glow: ${glowTier(plus)}</p><button type="button" data-enhance="1"${canEnhance ? "" : " disabled"}>Enhance</button>`;
  };
  const openEnhance = (): void => {
    enhancePanel.classList.remove("hidden");
    renderEnhance();
  };
  const closeEnhance = (): void => {
    enhancePanel.classList.add("hidden");
  };
  enhancePanel.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest("[data-enhance]");
    if (!button) {
      return;
    }
    const weapon = equipment.weapon;
    const plus = weapon?.plus ?? 0;
    const step = enhanceStep(plus);
    if (!weapon || !step || step.level > PLAYABLE_ENHANCE) {
      showMessage("Equip a weapon first.");
      return;
    }
    if (inventory.gold < step.gold || inventory.count("copper-ore") < step.ore) {
      showMessage("Need gold and copper ore.");
      return;
    }
    inventory.gold -= step.gold;
    state.gold = inventory.gold;
    inventory.remove("copper-ore", step.ore);
    if (Math.random() <= step.success) {
      weapon.plus = step.level;
      player.applyGear(equipment);
      renderGear();
      showMessage(`Weapon is now +${step.level}.`);
    } else {
      showMessage("Enhancement failed. Materials lost.");
    }
    renderInventory();
    renderEnhance();
  });
  const shopPanel = document.createElement("div");
  shopPanel.className = "shop-panel hidden";
  root.appendChild(shopPanel);
  let activeShop: ShopDef | null = null;
  let shopTab: "buy" | "sell" = "buy";
  let openShopNpc: { x: number; z: number } | null = null;
  const refreshShop = (): void => {
    if (!activeShop) {
      return;
    }
    shopPanel.innerHTML = renderShop(activeShop, shopTab, inventory.gold, inventory.slots);
    bindItemTips?.();
  };
  const openShop = (shop: ShopDef): void => {
    activeShop = shop;
    shopTab = "buy";
    const npc = town.npcs.find((entry) => entry.id === shop.id);
    openShopNpc = npc ? { x: npc.def.x, z: npc.def.z } : null;
    shopPanel.classList.remove("hidden");
    refreshShop();
  };
  const closeShop = (): void => {
    activeShop = null;
    openShopNpc = null;
    shopPanel.classList.add("hidden");
  };
  const syncGold = (): void => {
    state.gold = inventory.gold;
    renderInventory();
    refreshShop();
  };
  shopPanel.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest("button");
    if (!button || !activeShop) {
      return;
    }
    if (button.dataset.tab === "buy" || button.dataset.tab === "sell") {
      shopTab = button.dataset.tab;
      refreshShop();
      return;
    }
    if (button.dataset.buy) {
      const id = button.dataset.buy as ItemId;
      const price = ITEMS[id].value;
      if (inventory.gold < price) {
        showMessage("Not enough gold");
        return;
      }
      if (!inventory.add(id, 1)) {
        showMessage("Inventory full");
        return;
      }
      inventory.gold -= price;
      syncGold();
      showMessage(`Bought ${ITEMS[id].name}`);
      return;
    }
    if (button.dataset.sell) {
      const index = Number(button.dataset.sell);
      const slot = inventory.slots[index];
      if (!slot) {
        return;
      }
      const price = sellPrice(slot.id);
      inventory.remove(slot.id, 1);
      inventory.gold = Math.min(9999, inventory.gold + price);
      syncGold();
      showMessage(`Sold ${ITEMS[slot.id].name} for ${price}g`);
    }
  });
  let bindItemTips: (() => void) | null = null;
  let renderItemBar: (() => void) | null = null;
  const renderInventory = (): void => {
    invPanel.innerHTML = `<h2>Inventory</h2><div class="inv-grid">${inventory.slots
      .map((slot) => `<div class="inv-slot"${slot ? ` data-item="${slot.id}" data-count="${slot.count}"` : ""}>${slot ? `${iconImg(slot.id, 26)}<span>${slot.count}</span>` : ""}</div>`)
      .join("")}</div><div class="inv-gold">${iconImg("gold", 18)} ${inventory.gold}</div>`;
    bindItemTips?.();
    renderItemBar?.();
  };
  renderInventory();
  const bankCanAdd = (id: ItemId, count: number): boolean => {
    const def = ITEMS[id];
    let left = count;
    for (const slot of bankSlots) {
      if (slot?.id === id) {
        left -= Math.max(0, def.stack - slot.count);
      }
    }
    return left <= bankSlots.filter((slot) => !slot).length * def.stack;
  };
  const bankAdd = (id: ItemId, count: number): boolean => {
    if (!bankCanAdd(id, count)) {
      return false;
    }
    const def = ITEMS[id];
    let left = count;
    for (const slot of bankSlots) {
      if (slot?.id === id && slot.count < def.stack) {
        const take = Math.min(left, def.stack - slot.count);
        slot.count += take;
        left -= take;
      }
    }
    for (let i = 0; i < bankSlots.length && left > 0; i += 1) {
      if (!bankSlots[i]) {
        const take = Math.min(left, def.stack);
        bankSlots[i] = { id, count: take };
        left -= take;
      }
    }
    return true;
  };
  const renderBank = (): void => {
    bankPanel.innerHTML = `<h2>Bank</h2><div class="bank-grid">${bankSlots
      .map((slot) => `<div class="inv-slot bank-slot"${slot ? ` data-item="${slot.id}" data-count="${slot.count}"` : ""}>${slot ? `${iconImg(slot.id, 26)}<span>${slot.count}</span>` : ""}</div>`)
      .join("")}</div><div class="bank-gold"><span>Bank gold ${bankGold}</span><button type="button" data-bank-gold="deposit">Deposit 10</button><button type="button" data-bank-gold="withdraw">Withdraw 10</button></div>`;
  };
  const openBank = (): void => {
    bankOpen = true;
    bankPanel.classList.remove("hidden");
    invPanel.classList.remove("hidden");
    renderInventory();
    renderBank();
  };
  const closeBank = (): void => {
    bankOpen = false;
    bankPanel.classList.add("hidden");
  };
  renderBank();
  bankPanel.addEventListener("click", (event) => {
    const goldBtn = (event.target as HTMLElement).closest("[data-bank-gold]");
    if (goldBtn instanceof HTMLElement) {
      if (goldBtn.dataset.bankGold === "deposit" && inventory.gold >= 10) {
        inventory.gold -= 10;
        state.gold = inventory.gold;
        bankGold += 10;
      } else if (goldBtn.dataset.bankGold === "withdraw" && bankGold >= 10) {
        bankGold -= 10;
        inventory.addGold(10);
        state.gold = inventory.gold;
      }
      renderInventory();
      renderBank();
      return;
    }
    const slotEl = (event.target as HTMLElement).closest(".bank-slot");
    if (!slotEl) {
      return;
    }
    const index = [...bankPanel.querySelectorAll(".bank-slot")].indexOf(slotEl);
    const slot = bankSlots[index];
    if (!slot) {
      return;
    }
    if (!inventory.add(slot.id, slot.count)) {
      showMessage("Inventory full");
      return;
    }
    bankSlots[index] = null;
    renderInventory();
    renderBank();
  });
  const tips = createTooltips(root);
  bindItemTips = (): void => {
    invPanel.querySelectorAll<HTMLElement>("[data-item]").forEach((slot) => {
      tips.bind(slot, () => itemTooltip(slot.dataset.item as ItemId, Number(slot.dataset.count ?? 1)));
    });
    gearPanel.querySelectorAll<HTMLElement>("[data-slot]").forEach((slot) => {
      const worn = equipment[slot.dataset.slot as keyof typeof equipment];
      if (worn) {
        tips.bind(slot, () => itemTooltip(worn.id, 1));
      }
    });
    shopPanel.querySelectorAll<HTMLElement>("[data-buy]").forEach((slot) => {
      tips.bind(slot, () => itemTooltip(slot.dataset.buy as ItemId, 1));
    });
    shopPanel.querySelectorAll<HTMLElement>("[data-sell]").forEach((slot) => {
      const item = inventory.slots[Number(slot.dataset.sell)];
      if (item) {
        tips.bind(slot, () => itemTooltip(item.id, item.count));
      }
    });
  };
  document.querySelectorAll<HTMLElement>(".hotbar-slot").forEach((slot) => {
    tips.bind(slot, () => skillTooltip(Number(slot.dataset.slot), state));
  });
  document.querySelectorAll<HTMLElement>("[data-skill]").forEach((card) => {
    tips.bind(card, () => lifeSkillTooltip(card.dataset.skill as SkillId, state));
  });
  const gearPanel = document.createElement("div");
  gearPanel.className = "gear-panel hidden";
  root.appendChild(gearPanel);
  const gearButton = document.createElement("button");
  gearButton.className = "gear-button";
  gearButton.type = "button";
  gearButton.textContent = "Gear";
  root.appendChild(gearButton);
  const boom = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.07, 6, 14, Math.PI * 1.25),
    new THREE.MeshStandardMaterial({ color: 0xc4a46a, roughness: 0.55 }),
  );
  boom.visible = false;
  scene.add(boom);
  let boomTime = 0;
  const boomFrom = new THREE.Vector3();
  const boomTo = new THREE.Vector3();
  const attackRange = (): number => (equipment.weapon?.id === "wooden-boomerang" ? 7 : 2.4);
  const throwBoomerang = (x: number, z: number): void => {
    boomTime = 0.8;
    boomFrom.set(player.position.x, 1.1, player.position.z);
    boomTo.set(x, 0.8, z);
    boom.visible = true;
  };
  const gearSlot = (id: EquipSlot): string => {
    const worn = equipment[id];
    return `<button class="gear-slot slot-${id}" data-slot="${id}" type="button">${worn ? iconImg(worn.id, 28) : ""}</button>`;
  };
  const renderGear = (): void => {
    const totals = equipmentTotals(equipment);
    gearPanel.innerHTML = `<h2>Equipment</h2><div class="gear-layout"><div class="gear-doll"><div class="gear-body"></div>${gearSlot("helmet")}${gearSlot("necklace")}${gearSlot("cape")}${gearSlot("chest")}${gearSlot("weapon")}${gearSlot("shield")}${gearSlot("gloves")}${gearSlot("bracers")}${gearSlot("legs")}${gearSlot("boots")}${gearSlot("ammo")}</div><div class="gear-stats">Damage ${5 + totals.damage}<br>Weapon +${equipment.weapon?.plus ?? 0}<br>Defense ${totals.defense}<br>HP ${state.maxHp}<br>MP ${state.maxMp}</div></div><div class="gear-tools">${gearSlot("axe")}${gearSlot("pickaxe")}${gearSlot("rod")}</div>`;
    bindItemTips?.();
  };
  const syncGear = (): void => {
    player.applyGear(equipment);
    renderGear();
    renderInventory();
  };
  bindItemTips?.();
  const equipFromInventory = (index: number): void => {
    const slot = inventory.slots[index];
    if (!slot) {
      return;
    }
    const def = ITEMS[slot.id];
    if (!def.slot) {
      return;
    }
    const previous = equipment[def.slot];
    equipment[def.slot] = { id: slot.id, count: slot.count };
    inventory.slots[index] = previous;
    syncGear();
  };
  const unequipSlot = (slot: EquipSlot): void => {
    const item = equipment[slot];
    if (!item) {
      return;
    }
    if (!inventory.add(item.id, item.count)) {
      showMessage("Inventory full");
      return;
    }
    equipment[slot] = null;
    syncGear();
  };
  gearButton.addEventListener("click", () => {
    gearPanel.classList.toggle("hidden");
    renderGear();
  });
  gearPanel.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest(".gear-slot");
    const slot = button instanceof HTMLElement ? button.dataset.slot : undefined;
    if (slot) {
      unequipSlot(slot as EquipSlot);
    }
  });
  player.applyGear(equipment);
  renderGear();
  let foodTicks = 0;
  let foodHeal = 0;
  let foodReady = 0;
  let potionReady = 0;
  let buffName = "";
  let buffUntil = 0;
  const buffIcon = document.createElement("div");
  buffIcon.className = "buff-icon hidden";
  root.appendChild(buffIcon);
  const savedBar = readSavedHotbar();
  const itemBar: Array<ItemId | null> = [0, 1, 2, 3].map((index) => {
    const value = Array.isArray(savedBar) ? savedBar[index] : null;
    return typeof value === "string" && value in ITEMS ? (value as ItemId) : null;
  });
  let assignSlot: number | null = null;
  const itemHotbar = document.createElement("div");
  itemHotbar.className = "item-hotbar";
  root.appendChild(itemHotbar);
  renderItemBar = (): void => {
    itemHotbar.innerHTML = itemBar
      .map((id, index) => {
        const count = id ? inventory.count(id) : 0;
        return `<button class="item-slot${count <= 0 ? " empty" : ""}${assignSlot === index ? " armed" : ""}" data-item-slot="${index}" type="button"><b>${index + 5}</b>${id ? iconImg(id, 28) : ""}<span>${id ? count : ""}</span></button>`;
      })
      .join("");
  };
  const useItemId = (id: ItemId): void => {
    const def = ITEMS[id];
    const now = clock.elapsedTime;
    if (inventory.count(id) <= 0) {
      return;
    }
    if (def.type === "potion" && (def.instantHeal || def.manaHeal)) {
      if (now < potionReady) {
        return;
      }
      inventory.remove(id, 1);
      if (def.instantHeal) {
        state.hp = Math.min(state.maxHp, state.hp + def.instantHeal);
        floatText(`+${def.instantHeal}`, "heal", player.position.x, player.position.z);
      }
      if (def.manaHeal) {
        state.mp = Math.min(state.maxMp, state.mp + def.manaHeal);
        floatText(`+${def.manaHeal} MP`, "heal", player.position.x, player.position.z);
      }
      potionReady = now + 1;
      renderInventory();
      renderItemBar();
      return;
    }
    if (def.type === "food" && def.healTicks && def.healPerTick) {
      inventory.remove(id, 1);
      foodTicks = def.healTicks;
      foodHeal = def.healPerTick;
      foodReady = now;
      if (def.buff && def.buffSeconds) {
        buffName = def.buff;
        buffUntil = now + def.buffSeconds;
      }
      renderInventory();
      renderItemBar();
    }
  };
  renderItemBar();
  itemHotbar.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest("[data-item-slot]");
    if (!(button instanceof HTMLElement)) {
      return;
    }
    const index = Number(button.dataset.itemSlot);
    if (!invPanel.classList.contains("hidden")) {
      assignSlot = index;
      renderItemBar();
      showMessage(`Assign slot ${index + 5}`);
      return;
    }
    const id = itemBar[index];
    if (id) {
      useItemId(id);
    }
  });

  invPanel.addEventListener("click", (event) => {
    const slotEl = (event.target as HTMLElement).closest(".inv-slot");
    if (!slotEl) {
      return;
    }
    const index = [...invPanel.querySelectorAll(".inv-slot")].indexOf(slotEl);
    const slot = inventory.slots[index];
    if (!slot) {
      return;
    }
    const def = ITEMS[slot.id];
    const now = clock.elapsedTime;
    if (bankOpen) {
      if (!bankAdd(slot.id, slot.count)) {
        showMessage("Bank full");
        return;
      }
      inventory.slots[index] = null;
      renderInventory();
      renderBank();
      return;
    }
    if (assignSlot !== null && (def.type === "food" || def.type === "potion")) {
      itemBar[assignSlot] = slot.id;
      assignSlot = null;
      renderItemBar();
      return;
    }
    if (def.type === "equipment" && def.slot) {
      equipFromInventory(index);
      return;
    }
    if (def.type === "potion" && (def.instantHeal || def.manaHeal)) {
      if (now < potionReady) {
        return;
      }
      inventory.remove(slot.id, 1);
      if (def.instantHeal) {
        state.hp = Math.min(state.maxHp, state.hp + def.instantHeal);
        floatText(`+${def.instantHeal}`, "heal", player.position.x, player.position.z);
      }
      if (def.manaHeal) {
        state.mp = Math.min(state.maxMp, state.mp + def.manaHeal);
        floatText(`+${def.manaHeal} MP`, "heal", player.position.x, player.position.z);
      }
      potionReady = now + 1;
      renderInventory();
      return;
    }
    if (def.type === "food" && def.healTicks && def.healPerTick) {
      inventory.remove(slot.id, 1);
      foodTicks = def.healTicks;
      foodHeal = def.healPerTick;
      foodReady = now;
      if (def.buff && def.buffSeconds) {
        buffName = def.buff;
        buffUntil = now + def.buffSeconds;
      }
      renderInventory();
    }
  });

  const registry = new InteractRegistry();
  const lootField = createLootField(registry);
  scene.add(lootField.root);
  for (const npc of town.npcs) {
    registry.add({
      id: npc.id,
      kind: "npc",
      name: npc.def.name,
      object: npc.group,
      radius: 0.7,
      getPosition: () => ({ x: npc.group.position.x, z: npc.group.position.z }),
    });
  }
  registry.add({
    id: "bank-chest",
    kind: "bank",
    name: "Bank",
    object: town.bankChest,
    radius: 1.1,
    getPosition: () => ({ x: town.bankChest.position.x, z: town.bankChest.position.z }),
  });
  for (const node of nodes) {
    const proxy = nodeMeshes.get(node.id);
    if (!proxy) continue;
    registry.add({
      id: node.id,
      kind: "node",
      name: node.name,
      object: proxy,
      radius: 0.8,
      getPosition: () => ({ x: node.x, z: node.z }),
    });
  }
  for (const enemy of enemies) {
    registry.add({
      id: enemy.id,
      kind: "hostile",
      name: enemy.name,
      object: enemy.group,
      radius: 0.7,
      getPosition: () => ({ x: enemy.group.position.x, z: enemy.group.position.z }),
      hp: enemy.hp,
      maxHp: enemy.maxHp,
    });
  }

  const hoverRing = makeHoverRing(0xf0c14a);
  scene.add(hoverRing);

  const marker = new THREE.Mesh(
    new THREE.RingGeometry(0.34, 0.52, 28),
    new THREE.MeshBasicMaterial({
      color: 0xfff1a8,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
    }),
  );
  marker.rotation.x = -Math.PI / 2;
  marker.visible = false;
  scene.add(marker);

  const trail = new THREE.Group();
  scene.add(trail);
  let trailAge = 1;

  const showTrail = (points: Array<{ x: number; z: number }>): void => {
    while (trail.children.length > 0) {
      const child = trail.children[0];
      trail.remove(child);
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        const material = child.material;
        if (Array.isArray(material)) {
          material.forEach((entry) => entry.dispose());
        } else {
          material.dispose();
        }
      }
    }
    const route = [{ x: player.position.x, z: player.position.z }, ...points];
    for (let i = 0; i < route.length; i += 1) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 8, 8),
        new THREE.MeshBasicMaterial({
          color: 0xfff1a8,
          transparent: true,
          opacity: 0.9,
        }),
      );
      dot.position.set(route[i].x, 0.16, route[i].z);
      trail.add(dot);
      if (i < route.length - 1) {
        const next = route[i + 1];
        const dx = next.x - route[i].x;
        const dz = next.z - route[i].z;
        const length = Math.hypot(dx, dz);
        const segment = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.04, Math.max(length, 0.01)),
          new THREE.MeshBasicMaterial({
            color: 0xffe08a,
            transparent: true,
            opacity: 0.75,
          }),
        );
        segment.position.set(route[i].x + dx / 2, 0.12, route[i].z + dz / 2);
        segment.rotation.y = Math.atan2(dx, dz);
        trail.add(segment);
      }
    }
    trail.visible = settings.routeLine;
    trailAge = 0;
  };

  const keys = { x: 0, z: 0 };
  const pressed = new Set<string>();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  let lastPathMs = 0;
  let currentTarget: Interactable | null = null;
  let armedSlot: number | null = null;
  let pendingNpc: Interactable | null = null;
  let pendingSkill: number | null = null;
  let pendingNode: GatherNode | null = null;
  let pendingLoot: string | null = null;
  let dead = false;
  let deathKiller = "";
  let activeNode: GatherNode | null = null;
  let gatherReady = 0;
  let fishWait = 0;
  let fishPhase: "approach" | "waiting" | "bite" = "approach";
  let biteUntil = 0;
  let autoAttack = false;
  let attackReady = 0;
  let hitPauseUntil = 0;
  let shakeUntil = 0;
  let castSlot: number | null = null;
  let castEnds = 0;
  const cooldowns = [0, 0, 0, 0, 0];
  const lastBump = { value: 0 };

  const syncKeys = (): void => {
    keys.x = Number(pressed.has("KeyD")) - Number(pressed.has("KeyA"));
    keys.z = Number(pressed.has("KeyW")) - Number(pressed.has("KeyS"));
  };

  const setCursor = (kind: Interactable["kind"] | "armed" | null): void => {
    renderer.domElement.classList.remove("cursor-hostile", "cursor-npc", "cursor-node", "cursor-armed");
    if (kind === "hostile") renderer.domElement.classList.add("cursor-hostile");
    if (kind === "npc") renderer.domElement.classList.add("cursor-npc");
    if (kind === "node") renderer.domElement.classList.add("cursor-node");
    if (kind === "armed") renderer.domElement.classList.add("cursor-armed");
  };

  const clearTarget = (): void => {
    currentTarget = null;
    pendingSkill = null;
    ui.setTarget(null);
  };

  const disarm = (): void => {
    armedSlot = null;
    ui.setArmedSlot(null);
  };

  const issueMove = (x: number, z: number): void => {
    const result = grid.findPath(player.position.x, player.position.z, x, z);
    lastPathMs = result.ms;
    debug.lastPathMs = result.ms;
    player.setPath(result.points);
    marker.position.set(result.destination.x, 0.06, result.destination.z);
    marker.visible = true;
    showTrail(result.points);
  };

  const pathToInteractable = (item: Interactable, range: number): void => {
    const pos = item.getPosition();
    const dx = player.position.x - pos.x;
    const dz = player.position.z - pos.z;
    const dist = Math.hypot(dx, dz) || 1;
    const standX = pos.x + (dx / dist) * Math.max(0.8, range * 0.7);
    const standZ = pos.z + (dz / dist) * Math.max(0.8, range * 0.7);
    issueMove(standX, standZ);
  };

  const inRange = (item: Interactable, range: number): boolean => {
    const pos = item.getPosition();
    return Math.hypot(player.position.x - pos.x, player.position.z - pos.z) <= range;
  };

  const selectTarget = (item: Interactable): void => {
    currentTarget = item;
    ui.setTarget({
      name: item.name,
      hp: item.hp,
      maxHp: item.maxHp,
    });
  };

  const tryCast = (slot: number, target: Interactable | null): void => {
    const skill = HOTBAR_SKILLS.find((entry) => entry.slot === slot);
    if (!skill) {
      return;
    }
    if (!target || target.kind !== "hostile") {
      armedSlot = slot;
      ui.setArmedSlot(slot);
      return;
    }
    selectTarget(target);
    disarm();
    if (!inRange(target, skill.range)) {
      pendingSkill = slot;
      pathToInteractable(target, skill.range);
      return;
    }
    pendingSkill = null;
    beginCast(slot, target);
  };

  const beginCast = (slot: number, target: Interactable): void => {
    const skill = HOTBAR_SKILLS[slot - 1];
    const now = clock.elapsedTime;
    if (!skill || now < cooldowns[slot] || state.mp < skill.mana) {
      return;
    }
    if (skill.castTime > 0) {
      castSlot = slot;
      castEnds = now + skill.castTime;
      castBar.classList.add("visible");
      return;
    }
    resolveSkill(slot, target);
  };

  const findEnemy = (id: string) => enemies.find((enemy) => enemy.id === id);

  const floatText = (text: string, kind: string, x: number, z: number): void => {
    const projected = new THREE.Vector3(x, 1.6, z).project(camera);
    const el = document.createElement("div");
    el.className = `float-num ${kind}`;
    el.textContent = text;
    el.style.left = `${(projected.x * 0.5 + 0.5) * root.clientWidth}px`;
    el.style.top = `${(-projected.y * 0.5 + 0.5) * root.clientHeight}px`;
    floatLayer.appendChild(el);
    window.setTimeout(() => el.remove(), kind === "taken" ? 2200 : 800);
  };

  const grantKill = (enemyId: string, slot: number): void => {
    const enemy = findEnemy(enemyId);
    if (!enemy) {
      return;
    }
    lootField.spawnFromKill(enemy.name, enemy.group.position.x, enemy.group.position.z, clock.elapsedTime);
    if (slot === 1 && equipment.weapon?.id === "wooden-boomerang") {
      addSkillXp(state, "hunter", 10);
      addSkillXp(state, "warrior", 4);
    } else if (slot === 1) {
      addSkillXp(state, "swordsman", 10);
      addSkillXp(state, "warrior", 4);
    } else if (slot === 2) {
      addSkillXp(state, "mage", 12);
    } else if (slot === 3) {
      addSkillXp(state, "warlock", 12);
    } else if (slot === 4) {
      addSkillXp(state, "druid", 12);
    }
    floatText("Loot dropped", "loot", enemy.group.position.x, enemy.group.position.z);
    levelBanner.textContent = `Total level ${totalLevel(state)}`;
    levelBanner.classList.add("visible");
    window.setTimeout(() => levelBanner.classList.remove("visible"), 1200);
    shakeUntil = clock.elapsedTime + 0.18;
    autoAttack = false;
    clearTarget();
  };

  const hitEnemy = (enemyId: string, damage: number, slot: number): void => {
    const enemy = findEnemy(enemyId);
    const item = registry.get(enemyId);
    if (!enemy || !item || !enemy.alive) {
      return;
    }
    const killed = enemy.hurt(damage, clock.elapsedTime);
    item.hp = enemy.hp;
    floatText(String(damage), killed ? "damage kill" : "damage", enemy.group.position.x, enemy.group.position.z);
    hitPauseUntil = clock.elapsedTime + 0.06;
    vfx.sparks(enemy.group.position.x, enemy.group.position.z);
    vfx.flash(enemy.group);
    const dx = enemy.group.position.x - player.position.x;
    const dz = enemy.group.position.z - player.position.z;
    const dist = Math.hypot(dx, dz) || 1;
    enemy.group.position.x += (dx / dist) * 0.18;
    enemy.group.position.z += (dz / dist) * 0.18;
    if (killed) {
      autoAttack = false;
      clearTarget();
      window.setTimeout(() => grantKill(enemyId, slot), 2000);
    }
  };

  const resolveSkill = (slot: number, target: Interactable): void => {
    const skill = HOTBAR_SKILLS[slot - 1];
    if (!skill) {
      return;
    }
    state.mp = Math.max(0, state.mp - skill.mana);
    cooldowns[slot] = clock.elapsedTime + skill.cooldown;
    const pos = target.getPosition();
    player.face(pos.x, pos.z);
    player.playAttack();
    if (slot === 1) {
      vfx.slash(player.position.x, player.position.z, player.group.rotation.y, true);
      hitEnemy(target.id, 8, 1);
    } else if (slot === 2) {
      vfx.ritualBurst(pos.x, pos.z);
      for (const enemy of enemies) {
        if (!enemy.alive) continue;
        const dist = Math.hypot(enemy.group.position.x - pos.x, enemy.group.position.z - pos.z);
        if (dist <= 3.2) {
          hitEnemy(enemy.id, 16, 2);
        }
      }
    } else if (slot === 3) {
      vfx.dart(player.position.x, player.position.z, pos.x, pos.z);
      hitEnemy(target.id, 12, 3);
    } else if (slot === 4) {
      const enemy = findEnemy(target.id);
      enemy?.root(clock.elapsedTime + 2);
      vfx.roots(pos.x, pos.z);
      hitEnemy(target.id, 4, 4);
    }
  };

  const handleSkill = (slot: number): void => {
    if (currentTarget?.kind === "hostile") {
      tryCast(slot, currentTarget);
      return;
    }
    armedSlot = slot;
    ui.setArmedSlot(slot);
  };

  ui.onSkillClick(handleSkill);

  const handleInteract = (item: Interactable): void => {
    if (armedSlot !== null) {
      if (item.kind === "hostile") {
        tryCast(armedSlot, item);
      } else {
        disarm();
      }
      return;
    }
    if (item.kind === "npc") {
      clearTarget();
      pendingNpc = item;
      selectTarget(item);
      if (!inRange(item, TALK_RANGE)) {
        pathToInteractable(item, TALK_RANGE);
      }
      return;
    }
    if (item.kind === "node") {
      const node = nodes.find((entry) => entry.id === item.id);
      if (!node) {
        return;
      }
      pendingNpc = null;
      autoAttack = false;
      if (node.kind === "workbench") {
        pendingNode = node;
        pathToInteractable(item, 2.2);
        return;
      }
      if (node.kind === "tree" && !isAxe(equipment.axe?.id)) {
        showMessage("You need an axe equipped.");
        return;
      }
      if (node.kind === "vein" && !isPickaxe(equipment.pickaxe?.id)) {
        showMessage("You need a pickaxe equipped.");
        return;
      }
      if ((node.kind === "fish-pond" || node.kind === "fish-river") && !isRod(equipment.rod?.id)) {
        showMessage("You need a fishing rod equipped.");
        return;
      }
      player.setGatherTool(node.kind === "tree" ? "axe" : node.kind === "vein" ? "pickaxe" : node.kind.startsWith("fish") ? "rod" : null);
      activeNode = node;
      gatherReady = 0;
      fishWait = node.kind.startsWith("fish") ? 2 + Math.random() * 3 : 0;
      fishPhase = "approach";
      fishingRig.hide();
      player.setFishing(false);
      pathToInteractable(item, node.kind.startsWith("fish") ? 4.4 : 2.2);
      return;
    }
    if (item.kind === "bank") {
      pendingNpc = null;
      if (Math.hypot(player.position.x - item.getPosition().x, player.position.z - item.getPosition().z) > 2.4) {
        pathToInteractable(item, 2.2);
      }
      openBank();
      return;
    }
    if (item.kind === "loot") {
      pendingNpc = null;
      pendingLoot = item.id;
      pathToInteractable(item, 1.6);
      tryPickupLoot(item.id);
      return;
    }
    if (item.kind === "hostile") {
      pendingNpc = null;
      selectTarget(item);
      autoAttack = true;
      pathToInteractable(item, equipment.weapon?.id === "wooden-boomerang" ? 7 : 2.4);
    }
  };

  const tryPickupLoot = (id: string): boolean => {
    const drop = lootField.get(id);
    if (!drop) {
      pendingLoot = null;
      return false;
    }
    if (Math.hypot(player.position.x - drop.x, player.position.z - drop.z) > 1.8) {
      return false;
    }
    if (drop.gold > 0) {
      state.gold += drop.gold;
      inventory.addGold(drop.gold);
      floatText(`+${drop.gold} gold`, "gold", drop.x, drop.z);
      lootField.remove(id);
      pendingLoot = null;
      renderInventory();
      return true;
    }
    if (drop.item && inventory.add(drop.item, drop.count)) {
      floatText(`+${drop.count} ${drop.name}`, "loot", drop.x, drop.z);
      lootField.remove(id);
      pendingLoot = null;
      renderInventory();
      return true;
    }
    showMessage("Inventory full");
    return false;
  };

  window.addEventListener("keydown", (event) => {
    if (event.code === "KeyK" && !event.repeat) {
      ui.toggleSkills();
    }
    if (event.code === "KeyI" && !event.repeat) {
      invPanel.classList.toggle("hidden");
      renderInventory();
    }
    if (event.code === "KeyC" && !event.repeat) {
      gearPanel.classList.toggle("hidden");
      renderGear();
    }
    if (event.code === "Escape") {
      disarm();
      clearTarget();
      pendingNpc = null;
      closeShop();
      closeEnhance();
      dialog.close();
      settingsPanel.classList.toggle("hidden");
      if (craftQueue.length > 0) {
        stopCraft(true);
        showMessage("Craft cancelled");
      }
      craftPanel.classList.add("hidden");
      closeBank();
    }
    if ((event.code === "Space" || event.code === "Enter") && dialog.isOpen()) {
      event.preventDefault();
      dialog.advance();
    }
    if (event.code === "Digit1") handleSkill(1);
    if (event.code === "Digit2") handleSkill(2);
    if (event.code === "Digit3") handleSkill(3);
    if (event.code === "Digit4") handleSkill(4);
    if (event.code === "Digit5" || event.code === "Digit6" || event.code === "Digit7" || event.code === "Digit8") {
      const id = itemBar[Number(event.code.slice(-1)) - 5];
      if (id) {
        useItemId(id);
      }
    }
    pressed.add(event.code);
    syncKeys();
  });
  window.addEventListener("keyup", (event) => {
    pressed.delete(event.code);
    syncKeys();
  });

  const setPointerFromEvent = (event: PointerEvent): void => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
  };

  renderer.domElement.addEventListener("pointermove", (event) => {
    setPointerFromEvent(event);
    const picked = registry.pick(raycaster, [town.group, field.group, enemyRoot, nodeRoot, lootField.root]);
    if (!picked) {
      hoverRing.visible = false;
      hoverTip.classList.add("hidden");
      tips.hideWorld();
      setCursor(armedSlot !== null ? "armed" : null);
      return;
    }
    const pos = picked.getPosition();
    hoverRing.visible = true;
    hoverRing.position.x = pos.x;
    hoverRing.position.z = pos.z;
    hoverTip.classList.add("hidden");
    const node = nodes.find((entry) => entry.id === picked.id);
    const extra = picked.kind === "npc"
      ? picked.id === "pim" ? "Sells combat goods." : picked.id === "lila" ? "Sells gathering supplies and buys materials." : "Click to talk."
      : node
        ? `${node.kind === "tree" ? "Needs an axe." : node.kind === "vein" ? "Needs a pickaxe." : node.kind.startsWith("fish") ? "Needs a fishing rod." : "Click to use."} Yield ${node.yieldLeft}.`
        : "";
    tips.showWorld(worldTooltip(picked.kind, picked.name, extra), event.clientX, event.clientY);
    tips.move(event.clientX, event.clientY);
    const material = hoverRing.material as THREE.MeshBasicMaterial;
    material.color.set(picked.kind === "hostile" ? 0xd64545 : picked.kind === "npc" ? 0xf0c14a : 0x5dbe6a);
    setCursor(armedSlot !== null && picked.kind === "hostile" ? "armed" : picked.kind);
  });

  renderer.domElement.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) {
      return;
    }
    setPointerFromEvent(event);
    const picked = registry.pick(raycaster, [town.group, field.group, enemyRoot, nodeRoot, lootField.root]);
    if (picked) {
      handleInteract(picked);
      return;
    }
    if (raycaster.ray.intersectPlane(ground, hit)) {
      disarm();
      clearTarget();
      pendingNpc = null;
      autoAttack = false;
      activeNode = null;
      pendingNode = null;
      pendingLoot = null;
      fishingRig.hide();
      player.setFishing(false);
      player.setGatherTool(null);
      biteMark.classList.add("hidden");
      dialog.close();
      if (craftQueue.length > 0) {
        stopCraft(true);
      }
      craftPanel.classList.add("hidden");
      issueMove(hit.x, hit.z);
    }
  });

  renderer.domElement.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      const zoomStep = 1 + 0.08 * settings.zoomSensitivity;
      viewSize *= event.deltaY > 0 ? zoomStep : 1 / zoomStep;
      viewSize = THREE.MathUtils.clamp(viewSize, 9, 30);
      updateFrustum();
    },
    { passive: false },
  );

  const updateFrustum = (): void => {
    const aspect = root.clientWidth / Math.max(root.clientHeight, 1);
    camera.left = -viewSize * aspect;
    camera.right = viewSize * aspect;
    camera.top = viewSize;
    camera.bottom = -viewSize;
    camera.updateProjectionMatrix();
  };

  const resize = (): void => {
    const width = root.clientWidth;
    const height = root.clientHeight;
    renderer.setSize(width, height);
    labels.setSize(width, height);
    updateFrustum();
  };
  window.addEventListener("resize", resize);
  updateFrustum();

  const debug: DebugApi = {
    x: player.position.x,
    z: player.position.z,
    pathing: false,
    lastPathMs: 0,
    target: null,
    armedSlot: null,
    clickWorld: (x, z) => {
      activeNode = null;
      pendingNode = null;
      pendingLoot = null;
      fishingRig.hide();
      player.setFishing(false);
      player.setGatherTool(null);
      biteMark.classList.add("hidden");
      issueMove(x, z);
    },
    clickNpc: (name) => {
      const npc = registry.all().find((item) => item.name === name);
      if (npc) {
        handleInteract(npc);
      }
    },
    clickNode: (id) => {
      const item = registry.get(id);
      if (item) {
        handleInteract(item);
      }
    },
    logs: () => inventory.count("logs"),
    planks: () => inventory.count("plank"),
    giveLogs: (count) => {
      inventory.add("logs", count);
      renderInventory();
    },
    givePotion: () => {
      inventory.add("minor-health-potion", 1);
      renderInventory();
    },
    potions: () => inventory.count("minor-health-potion"),
    gold: () => inventory.gold,
    giveGold: (amount) => {
      inventory.gold = Math.min(9999, inventory.gold + amount);
      state.gold = inventory.gold;
      renderInventory();
    },
    zone: () => currentZone,
    pathMs: () => lastPathMs,
    fishSpots: () => nodes.filter((node) => node.kind === "fish-pond" || node.kind === "fish-river").map((node) => ({ id: node.id, x: node.x, z: node.z, yieldLeft: node.yieldLeft })),
    setYield: (id, value) => {
      const node = nodes.find((entry) => entry.id === id);
      if (node) {
        node.yieldLeft = value;
      }
    },
    treesInWater: () => nodes.filter((node) => node.kind === "tree" && (distToRiver(node.x, node.z) < 4.2 || Math.hypot(node.x - 16.5, node.z - 64) < 6.1)).length,
    fishing: () => fishingRig.active(),
    loot: () => lootField.list().map((drop) => ({
      id: drop.id,
      name: drop.name,
      x: drop.x,
      z: drop.z,
      gold: drop.gold,
      item: drop.item,
      count: drop.count,
    })),
    clickLoot: (id) => {
      const item = registry.get(id);
      if (item) {
        handleInteract(item);
      }
    },
    pelts: () => inventory.count("wolf-pelt"),
    bankCount: (id) => bankSlots.reduce((sum, slot) => sum + (slot?.id === id ? slot.count : 0), 0),
    openBank: () => openBank(),
    giveOre: (count) => {
      inventory.add("copper-ore", count);
      renderInventory();
    },
    weaponPlus: () => equipment.weapon?.plus ?? 0,
    openEnhance: () => openEnhance(),
    die: () => {
      state.hp = 0;
      dead = true;
      deathKiller = "Grey Wolf";
      deathPanel.classList.remove("hidden");
      const line = deathPanel.querySelector("p");
      if (line) line.textContent = `You died to ${deathKiller}`;
    },
    height: () => player.position.y,
    foes: () => enemies.filter((enemy) => enemy.alive).map((enemy) => ({
      id: enemy.id,
      name: enemy.name,
      x: enemy.group.position.x,
      z: enemy.group.position.z,
      water: isWater(enemy.group.position.x, enemy.group.position.z),
    })),
    wolves: () => enemies.filter((enemy) => enemy.name.includes("Wolf")).map((enemy) => ({
      id: enemy.id,
      name: enemy.name,
      x: enemy.group.position.x,
      z: enemy.group.position.z,
      hp: enemy.hp,
      alive: enemy.alive,
    })),
    clickHostile: () => {
      const hostile = registry.all().find((item) => item.kind === "hostile" && item.object.visible);
      if (hostile) {
        handleInteract(hostile);
      }
    },
    clickEnemy: (id) => {
      const hostile = registry.get(id);
      if (hostile) {
        handleInteract(hostile);
      }
    },
    heal: () => {
      state.hp = state.maxHp;
      state.mp = state.maxMp;
    },
    standNearHostile: () => {
      const hostile = registry.all().find((item) => item.kind === "hostile" && item.object.visible);
      if (!hostile) {
        return;
      }
      const pos = hostile.getPosition();
      player.position.set(pos.x + 1.4, 0, pos.z);
      handleInteract(hostile);
      player.clearPath();
    },
    hp: state.hp,
    enemyHp: 0,
    holdKey: (code, down) => {
      if (down) {
        pressed.add(code);
      } else {
        pressed.delete(code);
      }
      syncKeys();
    },
    pressSkill: (slot) => handleSkill(slot),
    demoCast: (slot) => {
      debug.heal();
      debug.standNearHostile();
      handleSkill(slot);
    },
    casting: () => castSlot,
  };
  (window as Window & { __lv?: DebugApi }).__lv = debug;

  const clock = new THREE.Clock();
  const follow = new THREE.Vector3();
  const tagWorld = new THREE.Vector3();
  const debugOn = params.get("debug") === "1";
  const debugOverlay = document.createElement("div");
  debugOverlay.className = "debug-overlay";
  debugOverlay.style.display = debugOn ? "block" : "none";
  root.appendChild(debugOverlay);
  let frames = 0;
  let fps = 0;
  let fpsStamp = performance.now();

  const tick = (): void => {
    if (document.hidden) {
      requestAnimationFrame(tick);
      return;
    }
    const rawDt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;
    const dt = time < hitPauseUntil ? 0 : rawDt;
    if (!dead) {
      player.update(dt, keys, camera, obstacles);
    }
    player.position.y = heightAt(player.position.x, player.position.z);
    if (Math.hypot(player.position.x, player.position.z) < 70) {
      town.update(time, dt);
    }
    field.update(time, dt);
    vfx.update(dt);
    for (const visual of fishVisuals.values()) {
      visual.update(time);
    }
    player.rodTip(tipWorld);
    fishingRig.update(time, tipWorld, player.position);
    if (boomTime > 0) {
      boomTime -= rawDt;
      const t = 1 - Math.max(0, boomTime) / 0.8;
      const u = t < 0.5 ? t * 2 : (1 - t) * 2;
      boom.position.lerpVectors(boomFrom, boomTo, u);
      boom.rotation.y += rawDt * 18;
      if (boomTime <= 0) {
        boom.visible = false;
      }
    }
    if (fishingRig.active() && activeNode) {
      const projected = new THREE.Vector3(activeNode.x, 1.3, activeNode.z).project(camera);
      biteMark.style.left = `${(projected.x * 0.5 + 0.5) * root.clientWidth}px`;
      biteMark.style.top = `${(-projected.y * 0.5 + 0.5) * root.clientHeight}px`;
    }
    ui.refreshSkills(state);
    if (Math.floor(time) !== Math.floor(time - rawDt)) {
      saveGame(state, inventory.slots, equipment, itemBar, bankSlots, bankGold);
    }
    ui.update(player.position.x, player.position.z, {
      hp: state.hp,
      maxHp: state.maxHp,
      mp: state.mp,
      maxMp: state.maxMp,
      gold: state.gold,
      totalLevel: totalLevel(state),
      xpRatio: xpProgress(state.skillXp.swordsman).ratio,
      cooldowns: cooldowns.map((ready) => Math.max(0, ready - time)),
      mana: state.mp,
    });

    for (const enemy of enemies) {
      const far = Math.hypot(enemy.group.position.x - player.position.x, enemy.group.position.z - player.position.z) > 52;
      if (far && enemy.alive && !enemy.name.includes("Wolf")) {
        continue;
      }
      enemy.update(time, dt, { x: player.position.x, z: player.position.z }, time);
      if (enemy.alive) {
        const dry = pushOutOfWater(enemy.group.position.x, enemy.group.position.z);
        enemy.group.position.x = dry.x;
        enemy.group.position.z = dry.z;
        enemy.group.position.y = heightAt(enemy.group.position.x, enemy.group.position.z);
      }
      const item = registry.get(enemy.id);
      if (item) {
        item.hp = enemy.hp;
        item.maxHp = enemy.maxHp;
      }
      const bump = murkletBump(enemy, { x: player.position.x, z: player.position.z }, time, lastBump);
      if (bump > 0) {
        state.hp = Math.max(0, state.hp - bump);
        addSkillXp(state, "tank", 3);
        ui.flashDamage();
        enemy.lunge(player.position.x, player.position.z);
        const yaw = Math.atan2(player.position.x - enemy.group.position.x, player.position.z - enemy.group.position.z);
        vfx.claws(player.position.x, player.position.z, yaw);
        vignette.classList.add("visible");
        window.setTimeout(() => vignette.classList.remove("visible"), 180);
        floatText(String(bump), "taken", player.position.x, player.position.z);
        if (state.hp <= 0) {
          dead = true;
          deathKiller = enemy.name;
          player.clearPath();
          autoAttack = false;
          activeNode = null;
          deathPanel.classList.remove("hidden");
          deathPanel.querySelector("p")!.textContent = `You died to ${enemy.name}`;
          if (craftQueue.length > 0) {
            stopCraft(true);
          }
          fishingRig.hide();
          player.setFishing(false);
          biteMark.classList.add("hidden");
          clearTarget();
        }
      }
    }

    if (foodTicks > 0 && time >= foodReady) {
      state.hp = Math.min(state.maxHp, state.hp + foodHeal);
      floatText(`+${foodHeal}`, "heal", player.position.x, player.position.z);
      foodTicks -= 1;
      foodReady = time + 1.2;
    }
    if (buffName && time < buffUntil) {
      buffIcon.classList.remove("hidden");
      buffIcon.textContent = `${buffName} ${Math.ceil(buffUntil - time)}s`;
    } else if (buffName) {
      showMessage(`${buffName} faded`);
      buffName = "";
      buffIcon.classList.add("hidden");
    }

    if (pendingNode && Math.hypot(player.position.x - pendingNode.x, player.position.z - pendingNode.z) < 2.4 && !player.isPathing()) {
      craftPanel.classList.remove("hidden");
      invPanel.classList.remove("hidden");
      refreshCraftPanel();
      pendingNode = null;
    }

    lootField.update(time, player.position.x, player.position.z, (amount) => {
      state.gold += amount;
      inventory.addGold(amount);
      floatText(`+${amount} gold`, "gold", player.position.x, player.position.z);
      renderInventory();
    });
    if (pendingLoot) {
      tryPickupLoot(pendingLoot);
    }

    if (craftQueue.length > 0 && craftLeft > 0) {
      craftLeft -= rawDt;
      const fill = craftBar.querySelector("div");
      if (fill instanceof HTMLElement && craftTotal > 0) {
        fill.style.width = `${Math.max(0, 1 - craftLeft / craftTotal) * 100}%`;
      }
      const projected = new THREE.Vector3(player.position.x, 2.3, player.position.z).project(camera);
      craftBar.style.left = `${(projected.x * 0.5 + 0.5) * root.clientWidth}px`;
      craftBar.style.top = `${(-projected.y * 0.5 + 0.5) * root.clientHeight}px`;
      if (Math.floor(time * 4) !== Math.floor((time - rawDt) * 4)) {
        vfx.sparks(player.position.x + 0.3, player.position.z, 0xd2b48c);
        refreshCraftPanel();
      }
      if (craftLeft <= 0) {
        const recipe = recipeById(craftQueue[0] ?? "");
        if (recipe && recipe.materials.every((mat) => inventory.count(mat.id) >= mat.count)) {
          for (const mat of recipe.materials) {
            inventory.remove(mat.id, mat.count);
          }
          inventory.add(recipe.result, 1);
          addSkillXp(state, "artisan", recipe.xp);
          renderInventory();
          showMessage(`+1 ${recipe.name}`);
          craftPanel.classList.add("flash");
          window.setTimeout(() => craftPanel.classList.remove("flash"), 280);
        } else {
          showMessage("Missing materials");
        }
        stopCraft(false);
        if (craftQueue.length > 0) {
          beginNextCraft();
        }
      }
    }

    const gatherRange = activeNode?.kind.startsWith("fish") ? 4.6 : 2.6;
    if (activeNode && !player.isPathing() && Math.hypot(player.position.x - activeNode.x, player.position.z - activeNode.z) < gatherRange) {
      if (activeNode.kind === "tree" && time >= gatherReady) {
        player.setGatherTool("axe");
        player.playAttack();
        if (!inventory.add("logs", 1)) {
          showMessage("Inventory full");
          activeNode = null;
        } else {
          addSkillXp(state, "woodcutting", 8);
          activeNode.yieldLeft -= 1;
          gatherReady = time + 1.2 * (ITEMS[equipment.axe?.id ?? "bronze-axe"].gatherScale ?? 1);
          renderInventory();
          if (activeNode.yieldLeft <= 0) {
            const mesh = nodeMeshes.get(activeNode.id);
            if (mesh) mesh.visible = false;
            const pine = field.group.children.find((child) => child.userData.pine && Math.hypot(child.position.x - activeNode!.x, child.position.z - activeNode!.z) < 0.2);
            if (pine) {
              pine.userData.fallAt = time;
            }
            activeNode.respawnAt = time + 30;
            activeNode = null;
            player.setGatherTool(null);
          }
        }
      } else if (activeNode.kind === "vein" && time >= gatherReady) {
        player.setGatherTool("pickaxe");
        player.playAttack();
        if (!inventory.add("copper-ore", 1)) {
          showMessage("Inventory full");
          activeNode = null;
        } else {
          addSkillXp(state, "mining", 8);
          gatherReady = time + 2.4 * (ITEMS[equipment.pickaxe?.id ?? "bronze-pickaxe"].gatherScale ?? 1);
          renderInventory();
        }
      } else if (activeNode.kind === "fish-pond" || activeNode.kind === "fish-river") {
        player.face(activeNode.x, activeNode.z);
        player.setFishing(true);
        if (fishPhase === "approach") {
          fishingRig.cast(activeNode.x, activeNode.z);
          vfx.splat(activeNode.x, activeNode.z);
          fishPhase = "waiting";
          fishWait = (2 + Math.random() * 3) * (ITEMS[equipment.rod?.id ?? "fishing-rod"].gatherScale ?? 1);
        } else if (fishPhase === "waiting") {
          fishWait -= rawDt;
          if (fishWait <= 0) {
            fishPhase = "bite";
            biteUntil = time + 0.9;
            fishingRig.setBite(true);
            fishVisuals.get(activeNode.id)?.setBite(true);
            vfx.splat(activeNode.x, activeNode.z);
            biteMark.classList.remove("hidden");
          }
        } else if (fishPhase === "bite" && time >= biteUntil) {
          const fish: ItemId = activeNode.kind === "fish-pond" ? "lake-trout" : "river-salmon";
          fishingRig.setBite(false);
          fishVisuals.get(activeNode.id)?.setBite(false);
          biteMark.classList.add("hidden");
          if (!inventory.add(fish, 1)) {
            showMessage("Inventory full");
            activeNode = null;
            fishingRig.hide();
            player.setFishing(false);
          } else {
            addSkillXp(state, "fishing", 8);
            activeNode.yieldLeft -= 1;
            renderInventory();
            fishingRig.flyFish(activeNode.x, activeNode.z, player.position.x, player.position.z);
            floatText(`+1 ${ITEMS[fish].name}`, "loot", player.position.x, player.position.z);
              if (activeNode.yieldLeft <= 0) {
              relocateFishSpot(activeNode, nodes);
              activeNode.yieldLeft = rollYield();
              const mesh = nodeMeshes.get(activeNode.id);
              mesh?.position.set(activeNode.x, 0, activeNode.z);
              fishingRig.hide();
              player.setFishing(false);
              player.setGatherTool(null);
              activeNode = null;
              showMessage("The fish moved to a new spot");
            } else {
              fishPhase = "waiting";
              fishWait = (2 + Math.random() * 3) * (ITEMS[equipment.rod?.id ?? "fishing-rod"].gatherScale ?? 1);
              fishingRig.cast(activeNode.x, activeNode.z);
            }
          }
        }
      } else if (activeNode.kind === "campfire" && time >= gatherReady) {
        const raw: ItemId | null = inventory.count("lake-trout") > 0 ? "lake-trout" : inventory.count("river-salmon") > 0 ? "river-salmon" : null;
        if (!raw) {
          showMessage("You need raw fish");
          activeNode = null;
        } else {
          inventory.remove(raw, 1);
          const burned = Math.random() < 0.35;
          inventory.add(burned ? "burnt-fish" : raw === "lake-trout" ? "cooked-lake-trout" : "cooked-river-salmon", 1);
          addSkillXp(state, "cooking", 8);
          gatherReady = time + 1.4;
          renderInventory();
        }
      }
    }

    for (const node of nodes) {
      if (node.kind === "tree" && node.respawnAt > 0) {
        const pine = field.group.children.find((child) => child.userData.pine && Math.hypot(child.position.x - node.x, child.position.z - node.z) < 0.2);
        if (pine && typeof pine.userData.fallAt === "number") {
          const t = Math.min(1, (time - pine.userData.fallAt) / 1.1);
          pine.rotation.z = t * 1.35;
          const foliage = pine.userData.foliage as THREE.Object3D;
          foliage.visible = t < 1;
          const stump = pine.userData.stump as THREE.Object3D;
          stump.visible = t >= 1;
          if (t >= 1) {
            pine.rotation.z = 0;
            pine.userData.fallAt = undefined;
          }
        }
        if (time >= node.respawnAt) {
          node.yieldLeft = rollYield();
          node.respawnAt = 0;
          const mesh = nodeMeshes.get(node.id);
          if (mesh) mesh.visible = true;
          if (pine) {
            const foliage = pine.userData.foliage as THREE.Object3D;
            const stump = pine.userData.stump as THREE.Object3D;
            foliage.visible = true;
            stump.visible = false;
            pine.userData.growAt = time;
          }
        }
      }
      if (node.kind === "tree") {
        const pine = field.group.children.find((child) => child.userData.pine && Math.hypot(child.position.x - node.x, child.position.z - node.z) < 0.2);
        if (pine && typeof pine.userData.growAt === "number") {
          const t = Math.min(1, (time - pine.userData.growAt) / 0.8);
          const base = (pine.userData.baseScale as number | undefined) ?? 1;
          pine.scale.setScalar(base * (0.2 + t * 0.8));
          if (t >= 1) {
            pine.userData.growAt = undefined;
            pine.scale.setScalar(base);
          }
        }
      }
    }

    if (castSlot !== 2) {
      vfx.ritualStop();
    }

    if (castSlot !== null) {
      const skill = HOTBAR_SKILLS[castSlot - 1];
      const fill = castBar.querySelector("div");
      if (fill instanceof HTMLElement && skill) {
        const left = Math.max(0, castEnds - time);
        fill.style.width = `${(1 - left / skill.castTime) * 100}%`;
      }
      if (castSlot === 2) {
        vfx.ritualCharge(player.position.x, player.position.z, 1 - Math.max(0, castEnds - time) / 2);
      }
      if (player.isPathing() || keys.x !== 0 || keys.z !== 0) {
        castSlot = null;
        castBar.classList.remove("visible");
      } else if (time >= castEnds && currentTarget) {
        const slot = castSlot;
        castSlot = null;
        castBar.classList.remove("visible");
        resolveSkill(slot, currentTarget);
      }
    }

    if (autoAttack && currentTarget?.kind === "hostile" && time >= attackReady) {
      const enemy = findEnemy(currentTarget.id);
      if (!enemy?.alive) {
        autoAttack = false;
        clearTarget();
      } else if (inRange(currentTarget, attackRange()) && !player.isPathing()) {
        attackReady = time + 1.1;
        const pos = currentTarget.getPosition();
        player.face(pos.x, pos.z);
        player.playAttack();
        const damage = 5 + equipmentTotals(equipment).damage;
        if (equipment.weapon?.id === "wooden-boomerang") {
          throwBoomerang(pos.x, pos.z);
          addSkillXp(state, "hunter", 4);
        } else {
          vfx.slash(player.position.x, player.position.z, player.group.rotation.y, false);
        }
        hitEnemy(currentTarget.id, damage, 1);
      } else if (!inRange(currentTarget, attackRange()) && !player.isPathing()) {
        pathToInteractable(currentTarget, attackRange());
      }
    }


    if (pendingNpc && inRange(pendingNpc, TALK_RANGE) && !player.isPathing()) {
      const script = DIALOGS[pendingNpc.id];
      if (script) {
        dialog.open(script, !talked.has(script.id));
      }
      pendingNpc = null;
    }
    if (dialog.isOpen() && currentTarget?.kind === "npc" && !inRange(currentTarget, TALK_RANGE + 1.2)) {
      dialog.close();
    }
    if (pendingSkill !== null && currentTarget && inRange(currentTarget, HOTBAR_SKILLS[pendingSkill - 1]?.range ?? 2.4)) {
      pendingSkill = null;
    }
    if (currentTarget) {
      ui.setTarget({
        name: currentTarget.name,
        hp: currentTarget.hp,
        maxHp: currentTarget.maxHp,
      });
    }

    debug.x = player.position.x;
    debug.z = player.position.z;
    debug.pathing = player.isPathing();
    debug.lastPathMs = lastPathMs;
    debug.target = currentTarget?.name ?? null;
    debug.armedSlot = armedSlot;
    state.x = player.position.x;
    state.z = player.position.z;
    debug.hp = state.hp;
    debug.enemyHp = enemies.find((enemy) => enemy.alive)?.hp ?? 0;

    life.update(time, dt);
    scareRabbits(life, player.position.x, player.position.z);
    life.group.children.forEach((child) => {
      if (child.userData.home) {
        const dry = pushOutOfWater(child.position.x, child.position.z);
        child.position.x = dry.x;
        child.position.z = dry.z;
      }
    });
    hemi.intensity = zoneAt(player.position.x, player.position.z) === "wolf-den" ? 0.42 : 0.92;
    const zone = zoneAt(player.position.x, player.position.z);
    if (zone !== currentZone) {
      currentZone = zone;
      zoneBanner.textContent = ZONE_NAMES[zone];
      zoneBanner.classList.add("visible");
      zoneBannerUntil = time + 2.2;
    }
    if (zoneBannerUntil > 0 && time >= zoneBannerUntil) {
      zoneBanner.classList.remove("visible");
      zoneBannerUntil = 0;
    }
    sun.position.set(player.position.x + 28, 42, player.position.z + 18);
    sun.target.position.set(player.position.x, player.position.y, player.position.z);
    sun.target.updateMatrixWorld();
    follow.set(player.position.x, 1.1 + player.position.y, player.position.z);
    look.lerp(follow, 1 - Math.exp(-6 * dt));

    offset.set(
      Math.sin(YAW) * Math.cos(PITCH) * CAMERA_DISTANCE,
      Math.sin(PITCH) * CAMERA_DISTANCE,
      Math.cos(YAW) * Math.cos(PITCH) * CAMERA_DISTANCE,
    );
    camera.position.copy(look).add(offset);
    if (time < shakeUntil) {
      camera.position.x += (Math.random() - 0.5) * 0.25;
      camera.position.z += (Math.random() - 0.5) * 0.25;
    }
    camera.lookAt(look);
    camera.updateMatrixWorld();

    vignette.classList.toggle("low", !dead && state.hp / state.maxHp <= 0.35);
    scene.traverse((child) => {
      if (child instanceof THREE.Object3D && child.userData?.nametag) {
        const dx = child.parent ? child.parent.getWorldPosition(tagWorld).x - player.position.x : 0;
        const dz = child.parent ? child.parent.getWorldPosition(tagWorld).z - player.position.z : 0;
        child.visible = Math.hypot(dx, dz) <= 16 || child.parent === player.group;
      }
    });

    if (marker.visible) {
      marker.rotation.z = time * 1.5;
      marker.scale.setScalar(1 + Math.sin(time * 6) * 0.08);
      if (!player.isPathing()) {
        const dx = player.position.x - marker.position.x;
        const dz = player.position.z - marker.position.z;
        if (dx * dx + dz * dz < 0.35) {
          marker.visible = false;
        }
      }
    }

    if (trail.visible) {
      if (player.isPathing()) {
        trailAge = 0;
      } else {
        trailAge += dt;
      }
      const fade = player.isPathing() ? 1 : Math.max(0, 1 - trailAge / 0.6);
      trail.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const material = child.material as THREE.MeshBasicMaterial;
          material.opacity = fade * 0.85;
        }
      });
      if (!player.isPathing() && trailAge >= 0.6) {
        trail.visible = false;
      }
    }

    if (keys.x !== 0 || keys.z !== 0) {
      marker.visible = false;
      trail.visible = false;
      pendingNpc = null;
      pendingSkill = null;
      clearTarget();
      disarm();
      autoAttack = false;
      activeNode = null;
      pendingNode = null;
      castSlot = null;
      if (craftQueue.length > 0) {
        stopCraft(true);
      }
      craftPanel.classList.add("hidden");
      fishingRig.hide();
      player.setFishing(false);
      player.setGatherTool(null);
      biteMark.classList.add("hidden");
      dialog.close();
      closeShop();
    }

    if (openShopNpc && Math.hypot(player.position.x - openShopNpc.x, player.position.z - openShopNpc.z) > TALK_RANGE + 1.4) {
      closeShop();
    }

    renderer.render(scene, camera);
    labels.render(scene, camera);
    frames += 1;
    if (performance.now() - fpsStamp >= 500) {
      fps = Math.round((frames * 1000) / (performance.now() - fpsStamp));
      frames = 0;
      fpsStamp = performance.now();
    }
    if (debugOn) {
      debugOverlay.textContent = `FPS ${fps}  draws ${renderer.info.render.calls}  path ${lastPathMs.toFixed(1)}ms  ${player.position.x.toFixed(1)}, ${player.position.z.toFixed(1)}`;
    }
    requestAnimationFrame(tick);
  };

  resize();
  tick();
}
