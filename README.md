# @harbor/sdk

Thin TypeScript helpers for Harbor market integration. Quotes and prices are **on-chain views** (dry-runs / minter / aggregator). There is no Harbor REST API.

## Install

```bash
npm install github:baofinance/harbor-sdk viem
# after npm publish:
# npm install @harbor/sdk viem
```

## Quick start

```ts
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { createHarborClient } from "@harbor/sdk";

const publicClient = createPublicClient({
  chain: mainnet,
  transport: http(),
});

const harbor = createHarborClient({ publicClient, chainId: 1 });

const market = harbor.getMarket("eth-fxusd");
const price = await harbor.getPrice("eth-fxusd");
const state = await harbor.getMarketState("eth-fxusd");
const quote = await harbor.quoteMint("eth-fxusd", {
  side: "pegged",
  wrappedCollateralIn: 10n ** 18n,
});
const tx = harbor.encodeTx.mintPeggedToken({
  marketId: "eth-fxusd",
  wrappedCollateralIn: 10n ** 18n,
  receiver: "0x…",
  minPeggedOut: quote.minOut,
});
```

## Surface

| Method | On-chain |
| ------ | -------- |
| `getAddresses` / `getMarket` | Address JSON (`mainnet-v1`) |
| `getPrice` | `peggedTokenPrice` / `leveragedTokenPrice` + aggregator `latestAnswer` |
| `getMarketState` | `collateralRatio`, `leverageRatio`, `config` |
| `quoteMint` / `quoteRedeem` | `*DryRun` |
| `encodeTx` | `mint*` / `redeem*` + ERC-20 `approve` |

Docs consumer guide: [harbor-docs → Integrators → SDK](https://github.com/baofinance/harbor-docs/blob/main/tech-docs/integrators/sdk.md).

## Status

Scaffold / `0.1.0`. Sync addresses from harbor-docs `static/integrators` when markets change. Oracle adapters and zap helpers are follow-ons.

## License

MIT
