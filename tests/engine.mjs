import test from "node:test";
import assert from "node:assert/strict";
import { gain, move, validate, active } from "../dist/engine.js";
const c = {
  track: "Light",
  name: "A",
  start: 2,
  duration: 8,
  level: 0.8,
  fade: 2,
  color: "#ff7700",
};
test("linear ramps and plateau", () =>
  assert.deepEqual(
    [1, 2, 3, 4, 8, 9, 10].map((t) => gain(c, t)),
    [0, 0, 0.4, 0.8, 0.8, 0.4, 0],
  ));
test("hard cut excludes end", () =>
  assert.deepEqual(
    [2, 10].map((t) => gain({ ...c, fade: 0 }, t)),
    [0.8, 0],
  ));
test("drag snaps and clamps", () => {
  const x = { ...c };
  for (const [from, to] of [
    [-2, 0],
    [4.76, 4.8],
    [28, 22],
  ]) {
    move(x, from);
    assert.equal(x.start, to);
  }
});
test("round trip", () =>
  assert.deepEqual(validate(JSON.parse(JSON.stringify([c]))), [c]));
test("reject malformed shows", () => {
  for (const x of [
    [],
    null,
    [null],
    ...[
      { name: "" },
      { track: "x" },
      { level: NaN },
      { fade: 5 },
      { start: 24 },
      { duration: 0 },
      { color: "red" },
    ].map((p) => [{ ...c, ...p }]),
  ])
    assert.throws(() => validate(x));
});
test("latest active cue wins", () =>
  assert.equal(active([c, { ...c, start: 4 }], "Light", 6).start, 4));
