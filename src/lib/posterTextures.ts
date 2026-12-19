import * as THREE from "three";
import { Movie } from "./movies";

const textureCache = new Map<string, THREE.Texture>();
const labelCache = new Map<string, THREE.CanvasTexture>();
let reflectionAlphaCache: THREE.CanvasTexture | null = null;
let floorLinesCache: THREE.CanvasTexture | null = null;
let acousticWallCache: THREE.CanvasTexture | null = null;
let curtainCache: THREE.CanvasTexture | null = null;
let carpetCache: THREE.CanvasTexture | null = null;

const loader = typeof window !== "undefined" ? new THREE.TextureLoader() : null;

/**
 * Loads the movie's real poster image into a cached Three.js texture.
 */
export function getPosterTexture(movie: Movie): THREE.Texture {
  const existing = textureCache.get(movie.id);
  if (existing) return existing;

  if (loader && movie.posterUrl) {
    const tex = loader.load(movie.posterUrl, (loaded) => {
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = 4;
      loaded.needsUpdate = true;
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    textureCache.set(movie.id, tex);
    return tex;
  }

  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 600;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 400, 600);
    bg.addColorStop(0, movie.palette.sky);
    bg.addColorStop(1, "#05060a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 400, 600);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 44px Impact, sans-serif";
    ctx.fillText(movie.title, 28, 520, 344);
  }
  const fallback = new THREE.CanvasTexture(canvas);
  fallback.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(movie.id, fallback);
  return fallback;
}

/**
 * Renders crisp 3D text onto a cached CanvasTexture (zero network font fetches).
 */
export function getLabelTexture(text: string, color = "#e2e8f0"): THREE.CanvasTexture {
  const key = `${text}|${color}`;
  const existing = labelCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 512, 96);
    ctx.fillStyle = color;
    ctx.font = "600 42px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 50, 480);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  labelCache.set(key, tex);
  return tex;
}

/**
 * Vertical gradient alpha map for mirror reflections below panorama posters.
 * Note: the reflection plane uses scale={[1, -1, 1]}, so UV y=1 is top (closest to floor)
 * and y=0 is bottom (faded out).
 */
export function getReflectionAlphaMap(): THREE.CanvasTexture {
  if (reflectionAlphaCache) return reflectionAlphaCache;

  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.55, "#444444");
    grad.addColorStop(1, "#000000");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  reflectionAlphaCache = tex;
  return tex;
}

/**
 * Horizontal perspective scanlines texture for the glossy stage floor.
 */
export function getFloorScanlinesTexture(): THREE.CanvasTexture {
  if (floorLinesCache) return floorLinesCache;

  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#05070d";
    ctx.fillRect(0, 0, 64, 512);
    ctx.fillStyle = "rgba(148, 163, 184, 0.14)";
    for (let y = 0; y < 512; y += 16) {
      ctx.fillRect(0, y, 64, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  tex.needsUpdate = true;
  floorLinesCache = tex;
  return tex;
}

/**
 * Dark mahogany ribbed acoustic panel texture for auditorium side walls.
 */
export function getAcousticWallTexture(): THREE.CanvasTexture {
  if (acousticWallCache) return acousticWallCache;

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#261215";
    ctx.fillRect(0, 0, 512, 512);

    // Panel grid
    const cols = 4;
    const rows = 4;
    const pw = 512 / cols;
    const ph = 512 / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * pw + 4;
        const y = r * ph + 4;
        ctx.fillStyle = "#33181b";
        ctx.fillRect(x, y, pw - 8, ph - 8);
        ctx.strokeStyle = "#170a0c";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, pw - 8, ph - 8);

        // Acoustic slats
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        for (let sy = y + 10; sy < y + ph - 12; sy += 10) {
          ctx.fillRect(x + 8, sy, pw - 24, 3);
        }
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.needsUpdate = true;
  acousticWallCache = tex;
  return tex;
}

/**
 * Pleated crimson velvet curtain texture flanking the cinema screen.
 */
export function getVelvetCurtainTexture(): THREE.CanvasTexture {
  if (curtainCache) return curtainCache;

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const folds = 10;
    const fw = 256 / folds;
    for (let i = 0; i < folds; i++) {
      const grad = ctx.createLinearGradient(i * fw, 0, (i + 1) * fw, 0);
      grad.addColorStop(0, "#3b0a0e");
      grad.addColorStop(0.45, "#881b22");
      grad.addColorStop(0.8, "#581015");
      grad.addColorStop(1, "#2a0608");
      ctx.fillStyle = grad;
      ctx.fillRect(i * fw, 0, fw + 1, 256);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  curtainCache = tex;
  return tex;
}

/**
 * Deep maroon auditorium carpet texture.
 */
export function getCarpetTexture(): THREE.CanvasTexture {
  if (carpetCache) return carpetCache;

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#3c161b";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,200,200,0.035)" : "rgba(0,0,0,0.14)";
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 10);
  tex.needsUpdate = true;
  carpetCache = tex;
  return tex;
}
