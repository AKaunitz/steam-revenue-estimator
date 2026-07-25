import assert from "node:assert/strict";
import test from "node:test";
import { calculateRevenue, DEFAULT_ASSUMPTIONS } from "../app/calculator";

test("uses the 30–50–80 review multipliers", () => {
  const result = calculateRevenue({ reviews: 100, price: 10, assumptions: DEFAULT_ASSUMPTIONS });
  assert.equal(result.low.units, 3000);
  assert.equal(result.mid.units, 5000);
  assert.equal(result.high.units, 8000);
});

test("applies adjustments and the Steam cut in sequence", () => {
  const result = calculateRevenue({ reviews: 100, price: 10, assumptions: DEFAULT_ASSUMPTIONS });
  assert.equal(result.mid.gross, 50000);
  assert.equal(result.mid.discount, 10000);
  assert.equal(result.mid.refunds, 2000);
  assert.equal(result.mid.taxes, 3800);
  assert.equal(result.mid.steamCut, 10260);
  assert.equal(result.mid.net, 23940);
});

test("blends overlapping signals instead of adding them", () => {
  const result = calculateRevenue({ reviews: 100, wishlists: 10000, price: 10, assumptions: DEFAULT_ASSUMPTIONS });
  assert.equal(result.signalCount, 2);
  assert.equal(result.mid.units, (5000 * 3 + 1800 * 2) / 5);
});