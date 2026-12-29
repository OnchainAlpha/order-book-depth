// Prices in cents, quantities in whole tokens. Each row is [price, quantity].
function sampleBooks() {
  return [
    {
      name: "Deep book",
      asks: [
        [1001, 500],
        [1003, 500],
        [1006, 700],
        [1012, 600],
        [1022, 800],
      ],
      bids: [
        [999, 600],
        [997, 400],
        [994, 550],
        [988, 650],
        [978, 800],
      ],
    },
    {
      name: "Thin book",
      asks: [
        [1001, 80],
        [1003, 120],
        [1006, 160],
        [1012, 240],
        [1022, 400],
      ],
      bids: [
        [999, 120],
        [997, 80],
        [994, 160],
        [988, 200],
        [978, 300],
      ],
    },
  ];
}

function sweep(book, side, quantity) {
  const positive = (n) => Number.isSafeInteger(n) && n > 0;
  if (!positive(quantity) || !["buy", "sell"].includes(side)) {
    throw new RangeError("Choose buy or sell and a positive whole quantity.");
  }

  for (const [levels, direction] of [
    [book.asks, 1],
    [book.bids, -1],
  ]) {
    if (!Array.isArray(levels) || !levels.length) throw new RangeError("Missing depth.");
    for (const [i, [price, size]] of levels.entries()) {
      if (
        !positive(price) ||
        !positive(size) ||
        (i && (price - levels[i - 1][0]) * direction <= 0)
      ) {
        throw new RangeError("Use positive integers and list unique prices best first.");
      }
    }
  }

  const ask = book.asks[0][0];
  const bid = book.bids[0][0];
  if (bid >= ask) throw new RangeError("The bid must be below the ask.");
  const mid = (bid + ask) / 2;
  const buy = side === "buy";
  let remaining = quantity;
  let cash = 0;
  const levels = (buy ? book.asks : book.bids).map(([price, size]) => {
    const taken = Math.min(remaining, size);
    cash += price * taken;
    remaining -= taken;
    return { price, size, taken };
  });
  const filled = quantity - remaining;
  if (!Number.isSafeInteger(cash) || !Number.isSafeInteger((bid + ask) * filled)) {
    throw new RangeError("Use a smaller order or lower prices.");
  }

  return {
    levels,
    filled,
    remaining,
    cash,
    mid,
    spreadBps: ((ask - bid) * 10000) / mid,
    average: cash / filled,
    // Comparing a partial order with a complete one would understate the shortfall.
    cost: remaining ? null : (cash - mid * filled) * (buy ? 1 : -1),
  };
}

if (typeof module !== "undefined") module.exports = { sampleBooks, sweep };
