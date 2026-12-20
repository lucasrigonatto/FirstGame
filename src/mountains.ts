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

  const caveRock = std(0x4a433c, 0.94);
  const floorShape = new THREE.Shape();
  floorShape.moveTo(5.2, 186);
  floorShape.bezierCurveTo(3.4, 190, 2.2, 194, 1.6, 200);
  floorShape.bezierCurveTo(0.8, 208, 2.4, 216, 5.5, 221);
  floorShape.bezierCurveTo(8.2, 224.5, 12.4, 223.2, 14.6, 218);
  floorShape.bezierCurveTo(16.8, 211, 16.2, 202, 14.4, 196);
  floorShape.bezierCurveTo(12.6, 190, 10.4, 187, 8.6, 186);
  floorShape.closePath();
  const floorGeo = new THREE.ShapeGeometry(floorShape, 18);
  floorGeo.rotateX(Math.PI / 2);
  const floorPos = floorGeo.attributes.position;
  if (floorPos) {
    for (let i = 0; i < floorPos.count; i += 1) {
      const x = floorPos.getX(i);
      const z = floorPos.getZ(i);
      floorPos.setY(i, Math.sin(x * 0.7 + z * 0.4) * 0.08);
    }
    floorGeo.computeVertexNormals();
  }
  const floor = new THREE.Mesh(floorGeo, std(0x3a342e, 0.96));
  floor.position.y = caveY + 0.03;
  floor.receiveShadow = true;
  group.add(floor);

  const outline: Array<[number, number]> = [
    [4.6, 187], [2.8, 192], [1.4, 198], [0.9, 206], [2.2, 214], [5.2, 221],
    [9.2, 223.4], [13.6, 220], [16.2, 212], [16.4, 203], [14.2, 195], [11.2, 188],
  ];
  for (let i = 0; i < outline.length; i += 1) {
    const point = outline[i];
    if (!point) continue;
    const [x, z] = point;
    const nearCamera = z < 198;
    const rockMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(nearCamera ? 1.15 : 1.7, 0), caveRock);
    rockMesh.position.set(x, caveY + (nearCamera ? 0.7 : 1.35), z);
    rockMesh.rotation.set(i * 0.4, i * 0.7, i * 0.2);
    rockMesh.scale.set(1.1, nearCamera ? 0.7 : 1.25, 1);
    rockMesh.castShadow = true;
    group.add(rockMesh);
    obstacles.push({ kind: "circle", x, z, r: nearCamera ? 0.85 : 1.15 });
  }

  const cluster = (x: number, z: number, count: number, hang: boolean): void => {
    for (let i = 0; i < count; i += 1) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.18 + (i % 3) * 0.06, 0.9 + (i % 4) * 0.25, 5), rock);
      spike.position.set(x + (i % 3) * 0.35, caveY + (hang ? 2.5 : 0.55), z + Math.floor(i / 3) * 0.3);
      if (hang) spike.rotation.x = Math.PI;
      group.add(spike);
    }
  };
  cluster(3.2, 199, 5, false);
  cluster(13.4, 205, 6, false);
  cluster(6.4, 216, 5, false);
  cluster(4.2, 201, 4, true);
  cluster(12.2, 210, 5, true);
  cluster(8.4, 218, 4, true);

  const crystalMat = new THREE.MeshStandardMaterial({ color: 0x7ec8f0, emissive: 0x3a88c8, emissiveIntensity: 0.7 });
  for (const [x, z] of [[2.4, 204], [14.6, 208], [7.2, 220]] as Array<[number, number]>) {
    const vein = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), crystalMat);
    vein.position.set(x, caveY + 1.1, z);
    group.add(vein);
  }

  const nest = (x: number, z: number): void => {
    const fur = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), std(0x6a5a48, 0.95));
    fur.scale.set(1.3, 0.35, 1.1);
    fur.position.set(x, caveY + 0.16, z);
    group.add(fur);
  };
  nest(5.2, 193);
  nest(11.6, 198);
  nest(4.4, 204);
  nest(12.4, 207);
  nest(6.2, 211);
  nest(8.4, 219);

  const puddle = new THREE.Mesh(
    new THREE.CircleGeometry(1.1, 16),
    new THREE.MeshStandardMaterial({ color: 0x3a5560, roughness: 0.15, metalness: 0.35, transparent: true, opacity: 0.75 }),
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(9.4, caveY + 0.05, 203);
  group.add(puddle);

  const torches: THREE.PointLight[] = [];
  const torch = (x: number, z: number, color: number): void => {
    const glow = new THREE.PointLight(color, 1.5, 11);
    glow.position.set(x, caveY + 1.8, z);
    group.add(glow);
    torches.push(glow);
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8 }),
    );
    crystal.position.set(x, caveY + 1.4, z);
    group.add(crystal);
  };
  torch(3.2, 192, 0xffb15a);
  torch(13.8, 200, 0xffb15a);
  torch(3.6, 210, 0x7ec8f0);
  torch(12.8, 216, 0x7ec8f0);
  torch(8.2, 220, 0xffb15a);

  return {
    group,
    obstacles,
    update: (time) => {
      torches.forEach((light, index) => {
        light.intensity = 1.25 + Math.sin(time * 9 + index) * 0.35;
      });
    },
  };
}
