import * as THREE from "three";
import { createNameTag } from "./nametag.ts";
import type { Obstacle, WorldBuild } from "./world.ts";
import { buildSwitchbackPath, buildTerrainMesh, heightAt } from "./terrain.ts";

function std(color: number, roughness = 0.86): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.04 });
}

export function buildMountains(): WorldBuild {
  const group = new THREE.Group();
  const obstacles: Obstacle[] = [];
  const rock = std(0x9a9084);
  const snow = std(0xe8eef2, 0.7);
  group.add(buildTerrainMesh());
  group.add(buildSwitchbackPath());

  const peak = (x: number, z: number, radius: number, height: number): void => {
    const base = heightAt(x, z);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 8), rock);
    cone.position.set(x, base + height / 2, z);
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.72, radius * 0.92, height * 0.18, 8), std(0x7d7468));
    band.position.set(x, base + height * 0.28, z);
    group.add(band);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.38, height * 0.28, 8), snow);
    cap.position.set(x, base + height * 0.86, z);
    group.add(cap);
    obstacles.push({ kind: "circle", x, z, r: radius * 0.72 });
  };

  const peaks: Array<[number, number, number, number]> = [
    [-90, 168, 16, 22],
    [-62, 196, 14, 26],
    [-36, 158, 12, 20],
    [42, 156, 13, 22],
    [-48, 176, 12, 18],
    [52, 186, 14, 24],
    [78, 198, 15, 26],
    [108, 172, 14, 20],
    [-110, 214, 16, 18],
    [124, 218, 15, 20],
    [-44, 236, 13, 16],
    [56, 240, 14, 18],
  ];
  for (const [x, z, r, h] of peaks) {
    peak(x, z, r, h);
  }

  const screeGeo = new THREE.DodecahedronGeometry(0.45, 0);
  const scree = new THREE.InstancedMesh(screeGeo, rock, 40);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 40; i += 1) {
    const sx = -70 + (i * 13) % 140;
    const sz = 150 + (i * 7) % 30;
    dummy.position.set(sx, heightAt(sx, sz) + 0.25, sz);
    dummy.rotation.set(i, i * 0.4, 0);
    dummy.updateMatrix();
    scree.setMatrixAt(i, dummy.matrix);
  }
  group.add(scree);

  const caveY = heightAt(8, 186);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.2, 1.2), std(0x2a241e));
  mouth.position.set(8, caveY + 2.1, 186);
  group.add(mouth);
  const sign = createNameTag("Wolf Den");
  sign.position.set(8, caveY + 4.6, 184);
  group.add(sign);
  const boneMat = std(0xe6dcc8);
  const trackMat = std(0x5a4634, 0.95);
  const boneGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.8, 5);
  const trackGeo = new THREE.CircleGeometry(0.16, 6);
  trackGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 28; i += 1) {
    const t = i / 27;
    const z = 148 + t * 38;
    const spread = 5.5 - t * 3.2;
    const x = 4 + Math.sin(i * 1.7) * spread;
    if (i % 2 === 0) {
      const bone = new THREE.Mesh(boneGeo, boneMat);
      bone.rotation.z = Math.PI / 2;
      bone.rotation.y = i;
      bone.position.set(x, heightAt(x, z) + 0.1, z);
      group.add(bone);
    } else {
      const track = new THREE.Mesh(trackGeo, trackMat);
      track.position.set(x + 0.4, heightAt(x + 0.4, z) + 0.04, z);
      group.add(track);
    }
  }
  for (let i = 0; i < 16; i += 1) {
    const bone = new THREE.Mesh(boneGeo, boneMat);
    bone.rotation.z = Math.PI / 2;
    bone.position.set(3 + (i % 5) * 2.2, caveY + 0.1, 190 + Math.floor(i / 5) * 6);
    group.add(bone);
  }

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(22, 36), std(0x3a342e, 0.95));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(8, caveY + 0.02, 206);
  group.add(floor);

  const wall = (x: number, z: number, w: number, d: number): void => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 3.2, d), std(0x4a433c));
    mesh.position.set(x, caveY + 1.6, z);
    mesh.castShadow = true;
    group.add(mesh);
    obstacles.push({ kind: "aabb", minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  };
  wall(-3, 206, 1.2, 36);
  wall(19, 206, 1.2, 36);
  wall(8, 224, 22, 1.2);
  wall(2.2, 188, 8, 1.2);
  wall(14.2, 188, 8, 1.2);

  for (const [x, z] of [[2, 198], [14, 204], [6, 216]] as Array<[number, number]>) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.6, 5), rock);
    spike.position.set(x, caveY + 0.8, z);
    group.add(spike);
    obstacles.push({ kind: "circle", x, z, r: 0.4 });
  }
  for (const [x, z] of [[4, 200], [12, 210], [9, 218]] as Array<[number, number]>) {
    const hang = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.3, 5), rock);
    hang.position.set(x, caveY + 2.6, z);
    hang.rotation.x = Math.PI;
    group.add(hang);
  }

  const torch = (x: number, z: number, color: number): void => {
    const glow = new THREE.PointLight(color, 1.4, 10);
    glow.position.set(x, caveY + 1.8, z);
    group.add(glow);
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8 }),
    );
    crystal.position.set(x, caveY + 1.4, z);
    group.add(crystal);
  };
  torch(1, 196, 0xffb15a);
  torch(15, 208, 0x7ec8f0);
  torch(8, 218, 0xffb15a);

  return {
    group,
    obstacles,
    update: () => undefined,
  };
}
