import * as THREE from "three";

export type FishSpotVisual = {
  group: THREE.Group;
  setBite: (biting: boolean) => void;
  update: (time: number) => void;
};

export function createFishSpotVisual(): FishSpotVisual {
  const group = new THREE.Group();
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i += 1) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.42, 20),
      new THREE.MeshBasicMaterial({
        color: 0xd7f6ff,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.08;
    group.add(ring);
    rings.push(ring);
  }
  const fish = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xd8eef8, roughness: 0.35 }),
  );
  fish.scale.set(1.6, 0.55, 0.7);
  fish.visible = false;
  group.add(fish);
  const hit = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 0.5, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  );
  hit.position.y = 0.25;
  group.add(hit);
  let biting = false;

  return {
    group,
    setBite: (value) => {
      biting = value;
    },
    update: (time) => {
      rings.forEach((ring, i) => {
        const t = (time * 0.55 + i / rings.length) % 1;
        ring.scale.setScalar(0.7 + t * 2.4);
        const material = ring.material as THREE.MeshBasicMaterial;
        material.opacity = (biting ? 0.9 : 0.65) * (1 - t);
      });
      const jump = (time * 0.35) % 3.2;
      if (jump < 0.55) {
        fish.visible = true;
        const u = jump / 0.55;
        fish.position.set(0, 0.15 + Math.sin(u * Math.PI) * 0.7, 0);
        fish.rotation.z = (u - 0.5) * 1.4;
      } else {
        fish.visible = false;
      }
    },
  };
}

export type FishingRig = {
  rod: THREE.Group;
  bobber: THREE.Mesh;
  line: THREE.Mesh;
  caught: THREE.Mesh;
  cast: (x: number, z: number) => void;
  hide: () => void;
  setBite: (biting: boolean) => void;
  flyFish: (fromX: number, fromZ: number, toX: number, toZ: number) => void;
  update: (time: number, tip: THREE.Vector3, player: { x: number; z: number }) => void;
  active: () => boolean;
};

export function createFishingRig(scene: THREE.Scene): FishingRig {
  const rod = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.035, 1.35, 6),
    new THREE.MeshStandardMaterial({ color: 0x8a5a32, roughness: 0.7 }),
  );
  shaft.position.y = 0.55;
  shaft.rotation.z = -0.7;
  rod.add(shaft);
  rod.visible = false;

  const bobber = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xe24b3b, emissive: 0x6a140c, emissiveIntensity: 0.35, roughness: 0.4 }),
  );
  bobber.visible = false;
  scene.add(bobber);

  const line = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 1, 5),
    new THREE.MeshBasicMaterial({ color: 0xfff6d8 }),
  );
  line.visible = false;
  scene.add(line);

  const caught = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xe7c27a, roughness: 0.4 }),
  );
  caught.scale.set(1.5, 0.6, 0.7);
  caught.visible = false;
  scene.add(caught);

  let spot = { x: 0, z: 0 };
  let biting = false;
  let flying = 0;
  let flyFrom = new THREE.Vector3();
  let flyTo = new THREE.Vector3();
  let live = false;

  return {
    rod,
    bobber,
    line,
    caught,
    cast: (x, z) => {
      live = true;
      biting = false;
      spot = { x, z };
      bobber.visible = true;
      bobber.position.set(x, 0.18, z);
      line.visible = true;
      rod.visible = true;
    },
    hide: () => {
      live = false;
      biting = false;
      bobber.visible = false;
      line.visible = false;
      rod.visible = false;
    },
    setBite: (value) => {
      biting = value;
    },
    flyFish: (fromX, fromZ, toX, toZ) => {
      flying = 0.45;
      flyFrom.set(fromX, 0.4, fromZ);
      flyTo.set(toX, 1.1, toZ);
      caught.visible = true;
    },
    update: (time, tip, player) => {
      if (live) {
        const dip = biting ? 0.12 + Math.sin(time * 18) * 0.04 : Math.sin(time * 3) * 0.03;
        bobber.position.set(spot.x, 0.16 - dip, spot.z);
        const start = tip;
        const end = bobber.position;
        const mid = start.clone().add(end).multiplyScalar(0.5);
        const dir = end.clone().sub(start);
        const length = Math.max(0.05, dir.length());
        line.position.copy(mid);
        line.scale.set(1, length, 1);
        line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      }
      if (flying > 0) {
        flying -= 0.016;
        const t = 1 - Math.max(0, flying) / 0.45;
        caught.position.lerpVectors(flyFrom, flyTo, t);
        caught.position.y += Math.sin(t * Math.PI) * 0.8;
        if (flying <= 0) {
          caught.visible = false;
        }
      }
      void player;
    },
    active: () => live,
  };
}
