import * as THREE from "three";

function discTexture(inner: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D unavailable");
  }
  const gradient = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  gradient.addColorStop(0, `rgba(20, 24, 14, ${inner})`);
  gradient.addColorStop(0.55, `rgba(20, 24, 14, ${inner * 0.45})`);
  gradient.addColorStop(1, "rgba(20, 24, 14, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const discCache = new Map<string, { geometry: THREE.CircleGeometry; material: THREE.MeshBasicMaterial }>();

export function contactDisc(radius: number, strength = 0.42): THREE.Mesh {
  const key = `${radius.toFixed(2)}:${strength.toFixed(2)}`;
  let cached = discCache.get(key);
  if (!cached) {
    cached = {
      geometry: new THREE.CircleGeometry(radius, 20),
      material: new THREE.MeshBasicMaterial({
        map: discTexture(strength),
        transparent: true,
        depthWrite: false,
      }),
    };
    discCache.set(key, cached);
  }
  const mesh = new THREE.Mesh(cached.geometry, cached.material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.035;
  mesh.renderOrder = 1;
  return mesh;
}

export function createWaterMaterial(flowX: number, flowZ: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uFlow: { value: new THREE.Vector2(flowX, flowZ) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec2 uFlow;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv * vec2(10.0, 3.0) + uFlow * uTime;
        float wave = sin(uv.x * 8.0 + sin(uv.y * 5.0 + uTime * 0.45)) * 0.5 + 0.5;
        float stripe = sin((uv.x + uv.y) * 14.0 - uTime * 0.7) * 0.5 + 0.5;
        float spark = step(0.975, fract(sin(dot(floor(uv * 18.0), vec2(12.9898, 78.233))) * 43758.5453 + uTime * 0.8));
        vec3 deep = vec3(0.16, 0.46, 0.66);
        vec3 light = vec3(0.42, 0.76, 0.86);
        vec3 color = mix(deep, light, wave * 0.45 + stripe * 0.25);
        float band = sin(vUv.y * 18.0 + uTime * 0.35 + wave) * 0.5 + 0.5;
        color = mix(color, vec3(0.78, 0.92, 0.96), band * 0.16);
        color += spark * 0.42;
        gl_FragColor = vec4(color, 0.9);
      }
    `,
  });
}

export function createSky(): THREE.Mesh {
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(170, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vPos;
        void main() {
          float h = clamp(vPos.y / 170.0, 0.0, 1.0);
          vec3 horizon = vec3(0.86, 0.78, 0.62);
          vec3 top = vec3(0.42, 0.70, 0.90);
          gl_FragColor = vec4(mix(horizon, top, pow(h, 0.72)), 1.0);
        }
      `,
    }),
  );
  sky.frustumCulled = false;
  return sky;
}

export function makeRoadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D unavailable");
  }
  ctx.fillStyle = "#c8c0b4";
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 8; y += 1) {
    for (let x = 0; x < 8; x += 1) {
      const shade = 168 + ((x * 17 + y * 11) % 36);
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 12})`;
      ctx.fillRect(x * 16 + 1, y * 16 + 1, 14, 14);
    }
  }
  ctx.fillStyle = "rgba(90, 78, 64, 0.28)";
  ctx.fillRect(52, 0, 24, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 10);
  return texture;
}

export function makePathTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D unavailable");
  }
  const gradient = ctx.createLinearGradient(0, 0, 128, 0);
  gradient.addColorStop(0, "rgba(120, 150, 70, 0)");
  gradient.addColorStop(0.18, "rgba(184, 136, 78, 0.85)");
  gradient.addColorStop(0.5, "rgba(196, 146, 84, 1)");
  gradient.addColorStop(0.82, "rgba(184, 136, 78, 0.85)");
  gradient.addColorStop(1, "rgba(120, 150, 70, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 400; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(150, 104, 52, 0.35)" : "rgba(210, 168, 104, 0.28)";
    ctx.fillRect(20 + Math.random() * 88, Math.random() * 512, 3, 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
