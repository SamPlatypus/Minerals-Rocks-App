import type { ColorToken } from "./types.ts";

/**
 * On-device colour sample — Pass 5.
 *
 * A tap averages a small patch of a reference photo and maps that RGB
 * average onto the colour tokens the engine already scores. No network,
 * no vision service, and no change to hard filters. Metallic names are
 * used only for a tight band; ordinary yellow stays yellow.
 */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface Hsl {
  /** 0–360 */
  h: number;
  /** 0–1 */
  s: number;
  /** 0–1 */
  l: number;
}

const PATCH_RADIUS = 8;

export function averageRgb(pixels: Uint8ClampedArray): Rgb | null {
  let r = 0;
  let g = 0;
  let b = 0;
  let count = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if ((pixels[i + 3] ?? 0) < 128) continue;
    r += pixels[i] ?? 0;
    g += pixels[i + 1] ?? 0;
    b += pixels[i + 2] ?? 0;
    count += 1;
  }
  if (count === 0) return null;
  return { r: r / count, g: g / count, b: b / count };
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const red = clamp01(r / 255);
  const green = clamp01(g / 255);
  const blue = clamp01(b / 255);
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const l = (max + min) / 2;
  const delta = max - min;
  if (delta === 0) return { h: 0, s: 0, l };
  const s = delta / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === red) h = ((green - blue) / delta) % 6;
  else if (max === green) h = (blue - red) / delta + 2;
  else h = (red - green) / delta + 4;
  h *= 60;
  if (h < 0) h += 360;
  return { h, s, l };
}

/** Nearest field-kit colour. Plain hues win over brass, gold, silver, and copper. */
export function rgbToColorToken(rgb: Rgb): ColorToken {
  const { h, s, l } = rgbToHsl(rgb);
  if (l <= 0.14) return "black";
  if (s <= 0.16 && l >= 0.62 && l <= 0.86 && h >= 190 && h <= 250 && s >= 0.06) return "silver";
  if (s <= 0.1) {
    if (l >= 0.9) return "white";
    if (l >= 0.75 && s <= 0.05) return "colorless";
    if (l >= 0.82) return "white";
    if (l <= 0.2) return "black";
    return "grey";
  }
  if (h >= 18 && h <= 48 && l < 0.42) return "brown";
  if ((h <= 18 || h >= 340) && l >= 0.6 && s <= 0.78) return "pink";
  if (h >= 12 && h <= 34 && l >= 0.36 && l <= 0.58 && s >= 0.45 && s <= 0.7) return "copper";
  if (h <= 18 || h >= 345) return "red";
  if (h < 45) return "orange";
  if (h < 72) {
    if (h >= 55 && l >= 0.42 && l <= 0.66 && s >= 0.38 && s < 0.72) return "brass";
    if (h >= 40 && h < 56 && l >= 0.45 && l <= 0.66 && s >= 0.4 && s <= 0.75) return "gold";
    return "yellow";
  }
  if (h < 170) return "green";
  if (h < 255) return "blue";
  if (h < 295) return "purple";
  if (l >= 0.55 && s <= 0.65) return "pink";
  return "red";
}

/**
 * Where a tap lands on an `object-contain` image, as 0–1 across the bitmap.
 * Clicks in the letterbox are ignored.
 */
export function containPoint(
  box: { width: number; height: number },
  image: { width: number; height: number },
  local: { x: number; y: number },
): { x: number; y: number } | null {
  if (box.width < 1 || box.height < 1 || image.width < 1 || image.height < 1) return null;
  const scale = Math.min(box.width / image.width, box.height / image.height);
  const drawnW = image.width * scale;
  const drawnH = image.height * scale;
  const offsetX = (box.width - drawnW) / 2;
  const offsetY = (box.height - drawnH) / 2;
  const x = local.x - offsetX;
  const y = local.y - offsetY;
  if (x < 0 || y < 0 || x > drawnW || y > drawnH) return null;
  return { x: x / drawnW, y: y / drawnH };
}

/** Averages a small patch. Ratios are 0–1 across the bitmap. Null if it cannot be read. */
export function sampleImageAt(
  image: HTMLImageElement,
  xRatio: number,
  yRatio: number,
): ColorToken | null {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  if (width < 2 || height < 2) return null;
  if (!Number.isFinite(xRatio) || !Number.isFinite(yRatio)) return null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  try {
    context.drawImage(image, 0, 0, width, height);
    const cx = clampInt(Math.round(xRatio * (width - 1)), 0, width - 1);
    const cy = clampInt(Math.round(yRatio * (height - 1)), 0, height - 1);
    const x0 = Math.max(0, cx - PATCH_RADIUS);
    const y0 = Math.max(0, cy - PATCH_RADIUS);
    const patchW = Math.min(width - x0, PATCH_RADIUS * 2 + 1);
    const patchH = Math.min(height - y0, PATCH_RADIUS * 2 + 1);
    const patch = context.getImageData(x0, y0, patchW, patchH);
    const rgb = averageRgb(patch.data);
    return rgb ? rgbToColorToken(rgb) : null;
  } catch {
    return null;
  }
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function clampInt(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
