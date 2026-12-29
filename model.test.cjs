const test = require("node:test");
const assert = require("node:assert/strict");
const { sampleBooks, sweep } = require("./model.js");
const [deep, thin] = sampleBooks();

test("same spread, different cost for a thousand tokens", () => {
  const a = sweep(deep, "buy", 1000);
  const b = sweep(thin, "buy", 1000);
  assert.equal(a.spreadBps, 20);
  assert.equal(b.spreadBps, 20);
  assert.equal(a.average, 1002);
  assert.equal(b.average, 1013.08);
  assert.equal(b.cost - a.cost, 11080);
  assert.deepEqual(
    a.levels.map((l) => l.taken),
    [500, 500, 0, 0, 0],
  );
});

test("sales walk the bids and stop partway through the last level", () => {
  const result = sweep(thin, "sell", 150);
  assert.equal(result.filled, 150);
  assert.equal(result.cash, 120 * 999 + 30 * 997);
  assert.equal(result.cost, 210);
  assert.equal(result.levels[1].taken, 30);
});

test("missing depth leaves a visible shortfall and no full-order cost", () => {
  const partial = sweep(thin, "sell", 1000);
  assert.equal(partial.remaining, 140);
  assert.equal(partial.cost, null);
  assert.equal(sweep(thin, "buy", 1001).remaining, 1);
  assert.deepEqual(sampleBooks()[1], thin);
});

test("bad sizes, unordered prices, crossed books and unsafe totals fail", () => {
  for (const qty of [0, -1, 1.5, NaN, "100"]) assert.throws(() => sweep(deep, "buy", qty));
  assert.throws(() => sweep(deep, "hold", 100));
  for (const asks of [
    [],
    [[998, 1]],
    [[1001, 0]],
    [
      [1002, 5],
      [1001, 2],
    ],
    [[1e15, 20]],
  ]) {
    assert.throws(() => sweep({ ...deep, asks }, "buy", 20));
  }
});
