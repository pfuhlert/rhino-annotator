import assert from "node:assert/strict";
import { test } from "node:test";
import { autoLevels, histogram, parseLevels, transfer } from "../src/lib/levels";

test("the histogram counts brightness and skips transparent pixels", () => {
  const rgba = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255, 9, 9, 9, 0]);
  const counts = histogram(rgba, 1);
  assert.equal(counts[0], 1);
  assert.equal(counts[255], 1);
  assert.equal(counts[9], 0);
});

test("auto levels clip the outliers at both ends", () => {
  const counts = new Array(256).fill(0);
  counts[2] = 1; // a dust speck
  counts[250] = 1; // a hot pixel
  for (let v = 60; v <= 180; v++) counts[v] = 100;
  assert.deepEqual(autoLevels(counts), [60, 180]);
  assert.deepEqual(autoLevels(new Array(256).fill(0)), [0, 255]);
  // A flat view keeps a minimum span around its tones.
  const flat = new Array(256).fill(0);
  flat[24] = 50;
  flat[25] = 50;
  assert.deepEqual(autoLevels(flat), [9, 41]);
  flat.fill(0);
  flat[254] = 10;
  assert.deepEqual(autoLevels(flat), [223, 255]);
});

test("the transfer maps the black point to 0 and the white point to 1", () => {
  const { slope, intercept } = transfer([51, 204]);
  assert.ok(Math.abs(slope * (51 / 255) + intercept) < 1e-9);
  assert.ok(Math.abs(slope * (204 / 255) + intercept - 1) < 1e-9);
  assert.deepEqual(transfer([0, 255]), { slope: 1, intercept: -0 });
});

test("stored levels fall back to the full range when unreadable", () => {
  assert.deepEqual(parseLevels("40,200"), [40, 200]);
  for (const bad of [null, "", "200,40", "0,300", "a,b", "5"])
    assert.deepEqual(parseLevels(bad), [0, 255]);
});
