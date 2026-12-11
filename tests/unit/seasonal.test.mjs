import test from "node:test";
import assert from "node:assert/strict";
import { isChristmasSeason } from "../../packages/domain/src/index.ts";

test("isChristmasSeason respeita limites exatos de 1 Dez a 6 Jan", () => {
  assert.equal(isChristmasSeason(new Date(2026, 10, 30, 12, 0, 0)), false, "30 Nov -> false");
  assert.equal(isChristmasSeason(new Date(2026, 11, 1, 0, 0, 0)), true, "1 Dez -> true");
  assert.equal(isChristmasSeason(new Date(2026, 11, 25, 18, 30, 0)), true, "25 Dez -> true");
  assert.equal(isChristmasSeason(new Date(2027, 0, 1, 0, 0, 0)), true, "1 Jan -> true");
  assert.equal(isChristmasSeason(new Date(2027, 0, 6, 23, 59, 59)), true, "6 Jan -> true");
  assert.equal(isChristmasSeason(new Date(2027, 0, 7, 0, 0, 0)), false, "7 Jan -> false");
});
