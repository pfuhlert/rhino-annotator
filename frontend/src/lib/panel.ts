import { useMemo, useSyncExternalStore } from "react";

// Where the structure column sits, as a share of the editor's width and height (null: its default
// place at the right edge), and whether it is folded to its header.
export type PanelState = { pos: { x: number; y: number } | null; collapsed: boolean };

const KEY = "structurePanel";
const CHANGE = "structurepanelchange";
const DEFAULT: PanelState = { pos: null, collapsed: false };

const share = (n: unknown) => typeof n === "number" && n >= 0 && n <= 1;

export function parsePanel(raw: string | null): PanelState {
  try {
    const value = JSON.parse(raw ?? "");
    const pos = value?.pos && share(value.pos.x) && share(value.pos.y) ? value.pos : null;
    return { pos: pos && { x: pos.x, y: pos.y }, collapsed: value?.collapsed === true };
  } catch {
    return DEFAULT;
  }
}

// Keeps the whole panel inside the editor.
export function clampPosition(
  left: number,
  top: number,
  panel: { width: number; height: number },
  area: { width: number; height: number },
) {
  return {
    left: Math.min(Math.max(0, left), Math.max(0, area.width - panel.width)),
    top: Math.min(Math.max(0, top), Math.max(0, area.height - panel.height)),
  };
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

export function setPanel(state: PanelState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
  dispatchEvent(new Event(CHANGE));
}

export function usePanel(): PanelState {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => parsePanel(raw), [raw]);
}
