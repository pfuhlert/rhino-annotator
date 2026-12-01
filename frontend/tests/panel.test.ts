import assert from "node:assert/strict";
import { test } from "node:test";
import { clampPosition, parsePanel } from "../src/lib/panel";

test("a stored panel state survives only when it is valid", () => {
  assert.deepEqual(parsePanel('{"pos":{"x":0.1,"y":0.5},"collapsed":true}'), {
    pos: { x: 0.1, y: 0.5 },
    collapsed: true,
  });
  assert.deepEqual(parsePanel('{"pos":{"x":3,"y":0.5}}'), { pos: null, collapsed: false });
  assert.deepEqual(parsePanel("not json"), { pos: null, collapsed: false });
  assert.deepEqual(parsePanel(null), { pos: null, collapsed: false });
});

test("a dragged panel stays inside the editor", () => {
  const panel = { width: 100, height: 200 };
  const area = { width: 800, height: 600 };
  assert.deepEqual(clampPosition(-20, 50, panel, area), { left: 0, top: 50 });
  assert.deepEqual(clampPosition(790, 590, panel, area), { left: 700, top: 400 });
});
