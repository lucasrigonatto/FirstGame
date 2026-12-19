import * as THREE from "three";

type Pooled = {
  mesh: THREE.Mesh;
  age: number;
  life: number;
  kind: string;
  active: boolean;
  vx: number;
  vy: number;
  vz: number;
  fromX: number;
  fromY: number;
  fromZ: number;
  toX: number;
  toY: number;
  toZ: number;
};

export type VfxHandle = {
  slash: (x: number, z: number, yaw: number, big: boolean) => void;
  sparks: (x: number, z: number, color?: number) => void;
  flash: (object: THREE.Object3D) => void;
  ritualCharge: (x: number, z: number, t: number) => void;
  ritualStop: () => void;
  ritualBurst: (x: number, z: number) => void;
  dart: (fromX: number, fromZ: number, toX: number, toZ: number) => void;
  roots: (x: number, z: number) => void;
  splat: (x: number, z: number) => void;
  claws: (x: number, z: number, yaw: number) => void;
  update: (dt: number) => void;
};

function additive(color: number, opacity = 0.95): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

function makeItem(mesh: THREE.Mesh): Pooled {
  mesh.visible = false;
  mesh.frustumCulled = false;
  return {
    mesh,
    age: 0,
    life: 1,
    kind: "",
    active: false,
    vx: 0,
    vy: 0,
    vz: 0,
    fromX: 0,
    fromY: 0,
    fromZ: 0,
    toX: 0,
    toY: 0,
    toZ: 0,
  };
}

export function createVfx(scene: THREE.Scene): VfxHandle {
  const slashes: Pooled[] = [];
  const rings: Pooled[] = [];
  const sparks: Pooled[] = [];
  const pillars: Pooled[] = [];
  const booms: Pooled[] = [];
  const scorches: Pooled[] = [];
  const darts: Pooled[] = [];
  const roots: Pooled[] = [];
  const claws: Pooled[] = [];

  const slashGeo = new THREE.TorusGeometry(1.7, 0.18, 8, 24, Math.PI * 1.15);
  const ringGeo = new THREE.RingGeometry(0.45, 0.85, 28);
  const sparkGeo = new THREE.SphereGeometry(0.11, 6, 6);
  const pillarGeo = new THREE.CylinderGeometry(0.7, 1.15, 4.4, 12);
  const boomGeo = new THREE.SphereGeometry(0.55, 10, 8);
  const scorchGeo = new THREE.CircleGeometry(1.45, 20);
  const dartGeo = new THREE.SphereGeometry(0.22, 8, 8);
  const rootGeo = new THREE.CylinderGeometry(0.07, 0.12, 1.25, 5);
  const clawGeo = new THREE.TorusGeometry(0.85, 0.07, 6, 14, Math.PI * 0.85);

  for (let i = 0; i < 6; i += 1) {
    const mesh = new THREE.Mesh(slashGeo, additive(0xfff4b0, 1));
    mesh.rotation.x = Math.PI / 2.15;
    scene.add(mesh);
    slashes.push(makeItem(mesh));
  }
  for (let i = 0; i < 8; i += 1) {
    const mesh = new THREE.Mesh(ringGeo, additive(0xffd36a, 0.9));
    mesh.rotation.x = -Math.PI / 2;
    scene.add(mesh);
    rings.push(makeItem(mesh));
  }
  for (let i = 0; i < 48; i += 1) {
    const mesh = new THREE.Mesh(sparkGeo, additive(0xffe08a, 1));
    scene.add(mesh);
    sparks.push(makeItem(mesh));
  }
  for (let i = 0; i < 4; i += 1) {
    const mesh = new THREE.Mesh(pillarGeo, additive(0xff6a2a, 0.85));
    scene.add(mesh);
    pillars.push(makeItem(mesh));
  }
  for (let i = 0; i < 4; i += 1) {
    const mesh = new THREE.Mesh(boomGeo, additive(0xffc14a, 0.95));
    scene.add(mesh);
    booms.push(makeItem(mesh));
  }
  for (let i = 0; i < 6; i += 1) {
    const mesh = new THREE.Mesh(
      scorchGeo,
      new THREE.MeshBasicMaterial({ color: 0x3a2418, transparent: true, opacity: 0.6, depthWrite: false }),
    );
    mesh.rotation.x = -Math.PI / 2;
    scene.add(mesh);
    scorches.push(makeItem(mesh));
  }
  for (let i = 0; i < 6; i += 1) {
    const mesh = new THREE.Mesh(dartGeo, additive(0xff9a3a, 1));
    scene.add(mesh);
    darts.push(makeItem(mesh));
  }
  for (let i = 0; i < 18; i += 1) {
    const mesh = new THREE.Mesh(rootGeo, additive(0x7ad85a, 0.95));
    scene.add(mesh);
    roots.push(makeItem(mesh));
  }
  for (let i = 0; i < 9; i += 1) {
    const mesh = new THREE.Mesh(
      clawGeo,
      new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide }),
    );
    mesh.rotation.x = Math.PI / 2.2;
    scene.add(mesh);
    claws.push(makeItem(mesh));
  }

  const charge = new THREE.Group();
  const chargeRing = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.85, 36), additive(0xff5a18, 1));
  chargeRing.rotation.x = -Math.PI / 2;
  const chargeInner = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.9, 28), additive(0xffe08a, 1));
  chargeInner.rotation.x = -Math.PI / 2;
  charge.add(chargeRing, chargeInner);
  for (let i = 0; i < 6; i += 1) {
    const rune = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.18), additive(0xffb347, 1));
    const angle = (i / 6) * Math.PI * 2;
    rune.position.set(Math.cos(angle) * 1.45, 0.35, Math.sin(angle) * 1.45);
    charge.add(rune);
  }
  charge.visible = false;
  charge.position.y = 0.09;
  scene.add(charge);
  let charging = false;
  let chargeFade = 0;

  const acquire = (pool: Pooled[]): Pooled | null => {
    const item = pool.find((entry) => !entry.active);
    if (!item) {
      return null;
    }
    item.active = true;
    item.age = 0;
    item.mesh.visible = true;
    item.mesh.scale.setScalar(1);
    const material = item.mesh.material as THREE.MeshBasicMaterial;
    material.opacity = 0.95;
    return item;
  };

  const burstSparks = (x: number, z: number, color: number, count: number): void => {
    for (let i = 0; i < count; i += 1) {
      const item = acquire(sparks);
      if (!item) {
        return;
      }
      item.kind = "spark";
      item.life = 0.4;
      item.mesh.position.set(x, 0.75, z);
      (item.mesh.material as THREE.MeshBasicMaterial).color.setHex(color);
      item.vx = (Math.random() - 0.5) * 3.4;
      item.vy = 1.6 + Math.random() * 2.2;
      item.vz = (Math.random() - 0.5) * 3.4;
    }
  };

  const stepPool = (pool: Pooled[], dt: number): void => {
    for (const item of pool) {
      if (!item.active) {
        continue;
      }
      item.age += dt;
      const t = Math.min(1, item.age / item.life);
      if (item.kind === "slash") {
        item.mesh.rotation.y += dt * 7;
        item.mesh.scale.setScalar(1 + t * 0.35);
      }
      if (item.kind === "ring" || item.kind === "boom") {
        item.mesh.scale.setScalar(1 + t * 2.4);
      }
      if (item.kind === "spark") {
        item.mesh.position.x += item.vx * dt;
        item.mesh.position.y += item.vy * dt;
        item.mesh.position.z += item.vz * dt;
        item.vy -= 7 * dt;
      }
      if (item.kind === "dart") {
        item.mesh.position.set(
          item.fromX + (item.toX - item.fromX) * t,
          item.fromY + (item.toY - item.fromY) * t,
          item.fromZ + (item.toZ - item.fromZ) * t,
        );
      }
      if (item.kind === "root") {
        item.mesh.scale.y = t < 0.15 ? t / 0.15 : t > 0.85 ? (1 - t) / 0.15 : 1;
      }
      const material = item.mesh.material as THREE.MeshBasicMaterial;
      const base = item.kind === "scorch" ? 0.6 : item.kind === "root" ? 0.95 : 0.95;
      material.opacity = Math.max(0, base * (1 - t * (item.kind === "scorch" ? 0.85 : 1)));
      if (item.age >= item.life) {
        item.active = false;
        item.mesh.visible = false;
      }
    }
  };

  return {
    slash: (x, z, yaw, big) => {
      const item = acquire(slashes);
      if (item) {
        item.kind = "slash";
        item.life = big ? 1.15 : 0.85;
        item.mesh.position.set(x, 1.05, z);
        item.mesh.rotation.set(Math.PI / 2.15, yaw, 0);
        item.mesh.scale.setScalar(big ? 1.85 : 1.15);
        (item.mesh.material as THREE.MeshBasicMaterial).color.setHex(big ? 0xffe27a : 0xfff4b0);
      }
      if (big) {
        const ring = acquire(rings);
        if (ring) {
          ring.kind = "ring";
          ring.life = 0.45;
          ring.mesh.position.set(x, 0.08, z);
          ring.mesh.scale.setScalar(1.4);
        }
      }
    },
    sparks: (x, z, color = 0xffe08a) => {
      burstSparks(x, z, color, 8);
    },
    flash: (object) => {
      object.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
          child.userData.flash = 0.2;
        }
      });
    },
    ritualCharge: (x, z, t) => {
      charging = true;
      chargeFade = 1.6;
      charge.visible = true;
      charge.position.set(x, 0.09, z);
      charge.rotation.y += 0.08;
      charge.scale.setScalar(1.05 + t * 0.55);
    },
    ritualStop: () => {
      charging = false;
    },
    ritualBurst: (x, z) => {
      charging = false;
      chargeFade = 0.8;
      const pillar = acquire(pillars);
      if (pillar) {
        pillar.kind = "pillar";
        pillar.life = 2.2;
        pillar.mesh.position.set(x, 1.8, z);
      }
      const boom = acquire(booms);
      if (boom) {
        boom.kind = "boom";
        boom.life = 0.5;
        boom.mesh.position.set(x, 0.9, z);
      }
      const scorch = acquire(scorches);
      if (scorch) {
        scorch.kind = "scorch";
        scorch.life = 1.6;
        scorch.mesh.position.set(x, 0.06, z);
      }
      burstSparks(x, z, 0xff8a3a, 12);
    },
    dart: (fromX, fromZ, toX, toZ) => {
      const item = acquire(darts);
      if (!item) {
        return;
      }
      item.kind = "dart";
      item.life = 0.32;
      item.fromX = fromX;
      item.fromY = 1.25;
      item.fromZ = fromZ;
      item.toX = toX;
      item.toY = 0.85;
      item.toZ = toZ;
      item.mesh.position.set(fromX, 1.25, fromZ);
    },
    roots: (x, z) => {
      for (let i = 0; i < 6; i += 1) {
        const item = acquire(roots);
        if (!item) {
          return;
        }
        const angle = (i / 6) * Math.PI * 2;
        item.kind = "root";
        item.life = 2;
        item.mesh.position.set(x + Math.cos(angle) * 0.62, 0.62, z + Math.sin(angle) * 0.62);
        item.mesh.rotation.set(0, 0, Math.cos(angle) * 0.45);
        item.mesh.scale.set(1, 0.2, 1);
      }
    },
    splat: (x, z) => {
      burstSparks(x, z, 0x7dcea0, 7);
    },
    claws: (x, z, yaw) => {
      for (let i = 0; i < 3; i += 1) {
        const item = acquire(claws);
        if (!item) {
          return;
        }
        item.kind = "slash";
        item.life = 1.6;
        item.mesh.position.set(x, 1.15 + i * 0.16, z);
        item.mesh.rotation.set(Math.PI / 2.2, yaw + (i - 1) * 0.4, 0);
        item.mesh.scale.setScalar(1.7);
        (item.mesh.material as THREE.MeshBasicMaterial).color.setHex(0xff3b3b);
      }
      burstSparks(x, z, 0xff4a4a, 8);
    },
    update: (dt) => {
      if (charging) {
        charge.rotation.y += dt * 2.4;
      } else if (chargeFade > 0) {
        chargeFade -= dt;
        charge.rotation.y += dt * 2.4;
        if (chargeFade <= 0) {
          charge.visible = false;
        }
      }
      stepPool(slashes, dt);
      stepPool(rings, dt);
      stepPool(sparks, dt);
      stepPool(pillars, dt);
      stepPool(booms, dt);
      stepPool(scorches, dt);
      stepPool(darts, dt);
      stepPool(roots, dt);
      stepPool(claws, dt);
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh && typeof child.userData.flash === "number" && child.userData.flash > 0) {
          child.userData.flash -= dt;
          const material = child.material;
          if (material instanceof THREE.MeshStandardMaterial) {
            material.emissive.setHex(child.userData.flash > 0 ? 0xffffff : 0x000000);
            material.emissiveIntensity = child.userData.flash > 0 ? 0.85 : 0;
          }
        }
      });
    },
  };
}
