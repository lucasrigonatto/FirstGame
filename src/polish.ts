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

export function createWaterMaterial(flowX: number, flowZ: number, pond = false): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uFlow: { value: new THREE.Vector2(flowX, flowZ) },
      uPond: { value: pond ? 1 : 0 },
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorld;
      varying vec3 vView;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float wave = sin(pos.x * 0.42 + uTime * 0.55) * 0.028 + cos(pos.z * 0.5 + uTime * 0.4) * 0.02;
        pos.y += wave;
        vec4 world = modelMatrix * vec4(pos, 1.0);
        vWorld = world.xyz;
        vView = cameraPosition - world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec2 uFlow;
      uniform float uPond;
      varying vec2 vUv;
      varying vec3 vWorld;
      varying vec3 vView;
      void main() {
        float depth = uPond > 0.5
          ? clamp(1.0 - length(vUv - vec2(0.5)) * 1.85, 0.0, 1.0)
          : clamp(1.0 - abs(vUv.y - 0.5) * 2.0, 0.0, 1.0);
        vec2 flowUv = vWorld.xz * 0.18 + uFlow * uTime * 0.55;
        float waveA = sin(flowUv.x * 6.0 + sin(flowUv.y * 4.2 + uTime * 0.35)) * 0.5 + 0.5;
        float waveB = sin((flowUv.x * 1.4 + flowUv.y) * 5.0 - uTime * 0.28) * 0.5 + 0.5;
        float streak = sin((vWorld.x * uFlow.x + vWorld.z * uFlow.y) * 1.8 - uTime * 0.7) * 0.5 + 0.5;
        vec3 shallow = vec3(0.52, 0.70, 0.58);
        vec3 deep = vec3(0.07, 0.30, 0.40);
        vec3 color = mix(shallow, deep, smoothstep(0.12, 0.88, depth));
        color = mix(color, color + vec3(0.08, 0.10, 0.08), waveA * 0.35 + waveB * 0.2);
        color = mix(color, vec3(0.78, 0.90, 0.92), streak * 0.035 * depth);
        float fresnel = pow(1.0 - clamp(dot(normalize(vView), vec3(0.0, 1.0, 0.0)), 0.0, 1.0), 2.4);
        color = mix(color, vec3(0.62, 0.78, 0.88), fresnel * 0.42);
        float glint = pow(max(0.0, sin(flowUv.x * 18.0 + flowUv.y * 11.0 + uTime * 0.9)), 18.0);
        color += glint * 0.28;
        float foam = smoothstep(0.22, 0.0, depth) * (0.35 + waveB * 0.25);
        color = mix(color, vec3(0.86, 0.93, 0.94), foam);
        gl_FragColor = vec4(color, 0.88);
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
