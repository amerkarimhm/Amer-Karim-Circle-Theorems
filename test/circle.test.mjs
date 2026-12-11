import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const C = require("../lib.js");

test("every listed theorem has an id, a name and the fields the page reads", () => {
  assert.ok(C.THEOREMS.length >= 7);
  const ids = C.THEOREMS.map(t => t.id);
  assert.equal(new Set(ids).size, ids.length, "no duplicate ids");
  for (const t of C.THEOREMS) {
    assert.equal(typeof t.name, "string");
    assert.ok(t.name.length > 10);
    assert.equal(typeof t.factor, "number");
  }
  assert.equal(C.theoremById("centre").factor, 2);
  assert.equal(C.theoremById("inscribed").factor, 0.5);
  assert.equal(C.theoremById("nope"), null);
});

test("angle at the centre is twice the angle at the circumference", () => {
  assert.equal(C.solveAngle("centre", 40).answer, 80);
  assert.equal(C.solveAngle("centre", 27.5).answer, 55);
  assert.match(C.solveAngle("centre", 40).why, /2 . 40 = 80/);
});

test("angle at the circumference is half the angle at the centre", () => {
  assert.equal(C.solveAngle("inscribed", 80).answer, 40);
  assert.equal(C.solveAngle("inscribed", 90).answer, 45);
});

test("cyclic quadrilateral: opposite angles add to 180", () => {
  assert.equal(C.solveAngle("cyclic", 110).answer, 70);
  assert.equal(C.solveAngle("cyclic", 95).answer, 85);
  assert.equal(C.solveAngle("cyclic", 179.5).answer, 0.5);
});

test("equal angles: same segment and tangent-chord give the same angle back", () => {
  assert.equal(C.solveAngle("sameSegment", 55).answer, 55);
  assert.equal(C.solveAngle("tangentChord", 30).answer, 30);
});

test("fixed answers: semicircle and tangent-radius are always 90", () => {
  assert.equal(C.solveAngle("semicircle", 12).answer, 90);
  assert.equal(C.solveAngle("tangentRadius", 12).answer, 90);
});

test("an impossible angle is refused instead of answered", () => {
  for (const bad of [0, 180, -5, 200, NaN, Infinity, "40"]) {
    assert.equal(C.solveAngle("cyclic", bad).ok, false, `cyclic refused ${String(bad)}`);
    assert.equal(C.solveAngle("centre", bad).ok, false, `centre refused ${String(bad)}`);
  }
  assert.equal(C.solveAngle("nope", 40).ok, false, "unknown theorem refused");
});

test("regression: an inscribed angle of 90 or more cannot double into a real centre angle", () => {
  for (const a of [90, 100, 120]) {
    const r = C.solveAngle("centre", a);
    assert.equal(r.ok, false, `centre angle for ${a} degrees is refused`);
    assert.match(r.reason, /reflex|not possible|above 180/i);
  }
  assert.equal(C.solveAngle("centre", 89).answer, 178, "just under 90 still doubles");
});

test("checkCyclic: recognises a cyclic quadrilateral and fills the missing angles", () => {
  const good = C.checkCyclic(80, 100, 100, 80);
  assert.equal(good.ok, true);
  assert.equal(good.cyclic, true);
  assert.equal(good.sum, 360);
  assert.equal(good.missingC, 100);
  assert.equal(good.missingD, 80, "the missing angle opposite B is 180 - 100");
  assert.equal(C.checkCyclic(90, 90, 90, 90).cyclic, true);

  const bad = C.checkCyclic(60, 100, 100, 80);
  assert.equal(bad.cyclic, false);
  assert.equal(bad.ok, true, "it still reports the sum, it just says not cyclic");
});

test("checkCyclic: refuses angles outside a quadrilateral", () => {
  assert.equal(C.checkCyclic(0, 180, 90, 90).ok, false);
  assert.equal(C.checkCyclic(80, 100, 100, NaN).ok, false);
});

test("triangleAngle: third angle of a triangle", () => {
  assert.equal(C.triangleAngle(60, 60).answer, 60);
  assert.equal(C.triangleAngle(90, 45).answer, 45);
  assert.equal(C.triangleAngle(90, 90).ok, false, "no triangle left");
  assert.equal(C.triangleAngle(100, 90).ok, false);
  assert.equal(C.triangleAngle(0, 60).ok, false);
});