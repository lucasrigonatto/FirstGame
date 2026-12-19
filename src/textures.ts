import * as THREE from "three";

function canvasTexture(
  size: number,
  paint: (ctx: CanvasRenderingContext2D, size: number) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D indisponivel");
  }
  paint(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

export function makeCobbleTexture(): THREE.CanvasTexture {
  return canvasTexture(512, (ctx, size) => {
    ctx.fillStyle = "#8d8174";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 420; i += 1) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const w = 18 + Math.random() * 22;
      const h = 12 + Math.random() * 16;
      const shade = 130 + Math.floor(Math.random() * 50);
      ctx.fillStyle = `rgb(${shade + 18}, ${shade + 8}, ${shade - 6})`;
      ctx.beginPath();
      ctx.ellipse(x, y, w * 0.5, h * 0.5, Math.random(), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(70, 58, 46, 0.35)";
      ctx.stroke();
    }
  });
}

export function makeGrassTexture(): THREE.CanvasTexture {
  return canvasTexture(512, (ctx, size) => {
    ctx.fillStyle = "#4f9d34";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 90; i += 1) {
      ctx.fillStyle = Math.random() > 0.5 ? "#67b843" : "#3f862c";
      ctx.beginPath();
      ctx.ellipse(
        Math.random() * size,
        Math.random() * size,
        18 + Math.random() * 28,
        12 + Math.random() * 20,
        Math.random(),
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    for (let i = 0; i < 2200; i += 1) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      ctx.strokeStyle = Math.random() > 0.5 ? "#86d45a" : "#3d7d28";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 5, y - 5 - Math.random() * 6);
      ctx.stroke();
    }
    for (let i = 0; i < 40; i += 1) {
      ctx.fillStyle = Math.random() > 0.5 ? "#f2d36b" : "#f4f0e4";
      ctx.beginPath();
      ctx.arc(Math.random() * size, Math.random() * size, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function makeDirtTexture(): THREE.CanvasTexture {
  return canvasTexture(256, (ctx, size) => {
    ctx.fillStyle = "#b8884e";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 700; i += 1) {
      ctx.fillStyle = Math.random() > 0.5 ? "#c9975c" : "#9a6d3b";
      ctx.fillRect(Math.random() * size, Math.random() * size, 3, 2);
    }
  });
}

export function makeStripeTexture(a: string, b: string): THREE.CanvasTexture {
  const texture = canvasTexture(128, (ctx, size) => {
    const stripe = 16;
    for (let x = 0; x < size; x += stripe) {
      ctx.fillStyle = (x / stripe) % 2 === 0 ? a : b;
      ctx.fillRect(x, 0, stripe, size);
    }
  });
  texture.repeat.set(2, 1);
  return texture;
}

export function makePlasterTexture(base: string, speck: string): THREE.CanvasTexture {
  return canvasTexture(256, (ctx, size) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 400; i += 1) {
      ctx.fillStyle = speck;
      ctx.globalAlpha = 0.18;
      ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }
    ctx.globalAlpha = 1;
  });
}
