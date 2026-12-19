import * as THREE from "three";

export function contactDisc(radius: number): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 18),
    new THREE.MeshBasicMaterial({
      color: 0x1c2414,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
  );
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
        float wave = sin(uv.x * 8.0 + sin(uv.y * 5.0 + uTime * 1.4)) * 0.5 + 0.5;
        float stripe = sin((uv.x + uv.y) * 14.0 - uTime * 2.2) * 0.5 + 0.5;
        float spark = step(0.975, fract(sin(dot(floor(uv * 18.0), vec2(12.9898, 78.233))) * 43758.5453 + uTime * 3.0));
        vec3 deep = vec3(0.16, 0.46, 0.66);
        vec3 light = vec3(0.42, 0.76, 0.86);
        vec3 color = mix(deep, light, wave * 0.45 + stripe * 0.25);
        color += spark * 0.38;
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
