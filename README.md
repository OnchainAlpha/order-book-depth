# Order book depth and slippage simulator

**[Try the live demo →](https://onchainalpha.github.io/order-book-depth/)** · [All demos](https://onchainalpha.github.io/onchain-bureau-demos/)

Two books quote the same spread. Why does one cost **$110.80 more** for a 1,000-token buy?

[Replay a market ↗](https://onchainbureau.com/research/market-replay) · [Read the calculation](model.js) · [See the tests](model.test.cjs)

![Two books with a 20 basis point spread fill 1,000 tokens at average prices of $10.0200 and $10.1308.](preview.png)

**Want the rest of the code?** Join [Web3 BD Hub](https://t.me/web3bdhub) by referral or email [info@onchainbureau.com](mailto:info@onchainbureau.com?subject=GitHub%20%2F%20order-book-depth) to request access. Mention `order-book-depth` and what you’re building.

## Try it locally

[Download the demo](https://github.com/OnchainAlpha/order-book-depth/archive/refs/heads/main.zip), unzip it and open `index.html`. It works offline without an install, login or API key.

Switch to **Sell** at 1,000 tokens. Only 860 fit in the thinner book. Reduce the size to 50 and both orders fill at the best bid.

## Walk the book

The simulator takes tokens from the best available price first. Here’s the starting buy, with the same $10.00 midpoint in both books.

| Book | Tokens at the best ask | Average fill | Cost above midpoint |
| --- | ---: | ---: | ---: |
| Deep | 500 | $10.0200 | $20.00 |
| Thin | 80 | $10.1308 | $130.80 |

The average is total cash divided by tokens filled. If the order runs out of levels, `remaining` records the shortfall and full-order `cost` is `null`. These are static, fictional quotes. The model omits fees, latency and changes to the book.

In [model.js](model.js), each level is a pair of integer cents and whole tokens. List bids from high to low and asks from low to high.

```js
const { sweep, sampleBooks } = require("./model.js");
const [, thin] = sampleBooks();
const fill = sweep(thin, "sell", 1000);
console.log(fill.filled, fill.remaining, fill.cost); // 860 140 null
```

Run `node --test model.test.cjs` from this folder with Node.js 22 to check the examples.

## Go further

[Browse all Onchain Bureau and Wirebrain demos](https://github.com/OnchainAlpha/onchain-bureau-demos)

This example covers one snapshot. [Onchain Bureau](https://onchainbureau.com/) also studies [how often an order fits over time](https://onchainbureau.com/research/market-quality). For teams planning a launch, [Wirebrain](https://wirebrain.onchainbureau.com/) tracks partner conversations and campaign results.
