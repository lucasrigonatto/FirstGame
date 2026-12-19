import * as THREE from "three";

export type InteractKind = "hostile" | "npc" | "node" | "loot" | "bank";

export type Interactable = {
  id: string;
  kind: InteractKind;
  name: string;
  object: THREE.Object3D;
  radius: number;
  getPosition: () => { x: number; z: number };
  hp?: number;
  maxHp?: number;
};

export class InteractRegistry {
  private items = new Map<string, Interactable>();

  add(item: Interactable): void {
    item.object.userData.interactId = item.id;
    item.object.traverse((child) => {
      child.userData.interactId = item.id;
    });
    this.items.set(item.id, item);
  }

  get(id: string): Interactable | undefined {
    return this.items.get(id);
  }

  remove(id: string): void {
    this.items.delete(id);
  }

  all(): Interactable[] {
    return [...this.items.values()];
  }

  pick(
    raycaster: THREE.Raycaster,
    roots: THREE.Object3D[],
  ): Interactable | null {
    const hits = raycaster.intersectObjects(roots, true);
    for (const hit of hits) {
      let current: THREE.Object3D | null = hit.object;
      while (current) {
        const id = current.userData.interactId as string | undefined;
        if (id) {
          const item = this.items.get(id);
          if (item?.object.visible !== false) {
            return item ?? null;
          }
        }
        current = current.parent;
      }
    }
    return null;
  }
}

export function makeHoverRing(color: number): THREE.Mesh {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.58, 0.82, 32),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  ring.visible = false;
  return ring;
}
