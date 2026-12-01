import { useMemo, useSyncExternalStore } from "react";

// Display levels: the black and white points, 0–255. Pixels at or below the black point show
// black, at or above the white point white, and the range between is stretched linearly.
export type Levels = [number, number];

export const FULL_RANGE: Levels = [0, 255];

// Brightness counts of RGBA pixels; every stride-th pixel keeps it cheap on a full screen.
export function histogram(rgba: Uint8ClampedArray, stride = 4): number[] {
  const counts = new Array<number>(256).fill(0);
  for (let i = 0; i < rgba.length; i += 4 * stride) {
    if (rgba[i + 3] === 0) continue;
    const y = Math.round(0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2]);
    counts[y]++;
  }
  return counts;
}

// A nearly flat view (background, an empty grid square) is not stretched into noise.
const MIN_AUTO_SPAN = 32;

// Clips a small share of the darkest and brightest pixels, as auto-contrast in image viewers does.
export function autoLevels(counts: number[], clip = 0.005): Levels {
  const total = counts.reduce((a, b) => a + b, 0);
  if (!total) return FULL_RANGE;
  const cut = total * clip;
  let lo = 0;
  for (let seen = 0; lo < 255 && seen + counts[lo] <= cut; lo++) seen += counts[lo];
  let hi = 255;
  for (let seen = 0; hi > 0 && seen + counts[hi] <= cut; hi--) seen += counts[hi];
  if (hi - lo >= MIN_AUTO_SPAN) return [lo, hi];
  const start = Math.min(
    255 - MIN_AUTO_SPAN,
    Math.max(0, Math.round((lo + hi - MIN_AUTO_SPAN) / 2)),
  );
  return [start, start + MIN_AUTO_SPAN];
}

// The linear map for an SVG feFuncX: out = slope * in + intercept, in and out in 0–1.
export function transfer([lo, hi]: Levels): { slope: number; intercept: number } {
  const span = Math.max(1, hi - lo);
  return { slope: 255 / span, intercept: -lo / span };
}

export const isFullRange = ([lo, hi]: Levels) => lo === 0 && hi === 255;

// Kept per browser and across images: images from one microscope share their exposure.
const KEY = "levels";
const CHANGE = "levelschange";

export function parseLevels(raw: string | null): Levels {
  const [lo, hi] = (raw ?? "").split(",").map(Number);
  const ok = Number.isInteger(lo) && Number.isInteger(hi) && 0 <= lo && lo < hi && hi <= 255;
  return ok ? [lo, hi] : FULL_RANGE;
}

function read() {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

function subscribe(onChange: () => void) {
  addEventListener(CHANGE, onChange);
  addEventListener("storage", onChange);
  return () => {
    removeEventListener(CHANGE, onChange);
    removeEventListener("storage", onChange);
  };
}

export function setLevels([lo, hi]: Levels) {
  try {
    if (lo === 0 && hi === 255) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, `${lo},${hi}`);
  } catch {}
  dispatchEvent(new Event(CHANGE));
}

export function useLevels(): Levels {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => parseLevels(raw), [raw]);
}
