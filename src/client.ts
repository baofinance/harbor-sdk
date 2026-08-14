import type { PublicClient } from "viem";
import { harborPriceAggregatorAbi, minterAbi } from "./abis.js";
import { getAddresses, getMarket, listMarkets } from "./addresses.js";
import { encodeTx } from "./encode.js";
import { encodeZap } from "./encodeZap.js";
import { createSwapHelpers } from "./swap.js";
import type {
  HarborPrices,
  HexAddress,
  MarketState,
  MintQuote,
  MintQuoteInput,
  RedeemQuote,
  RedeemQuoteInput,
} from "./types.js";

/** Incentive ratio sentinel: action disallowed at current CR. */
export const DISALLOWED_INCENTIVE_RATIO = 10n ** 18n;

export type HarborClientOptions = {
  publicClient: PublicClient;
  /** Currently only Ethereum mainnet (1) is supported. */
  chainId?: number;
  /**
   * Slippage applied when deriving `minOut` from dry-run output.
   * `50` = 0.5% (bps). Default 50.
   */
  defaultSlippageBps?: number;
  /**
   * Optional `Swapper_v1` registry (CREATE3 key `swapper`).
   * Required for `swap.*` helpers — not published on mainnet address book yet.
   */
  swapper?: HexAddress;
};

function applySlippage(amount: bigint, slippageBps: number): bigint {
  if (slippageBps < 0 || slippageBps > 10_000) {
    throw new Error(`slippageBps out of range: ${slippageBps}`);
  }
  return (amount * BigInt(10_000 - slippageBps)) / 10_000n;
}

function isAllowed(incentiveRatio: bigint): boolean {
  return incentiveRatio !== DISALLOWED_INCENTIVE_RATIO;
}

export function createHarborClient(options: HarborClientOptions) {
  const { publicClient } = options;
  const chainId = options.chainId ?? 1;
  if (chainId !== 1) {
    throw new Error(`@harbor/sdk only supports chainId 1 (got ${chainId})`);
  }
  const defaultSlippageBps = options.defaultSlippageBps ?? 50;

  const swap = options.swapper
    ? createSwapHelpers({ publicClient, swapper: options.swapper })
    : null;

  return {
    chainId,
    encodeTx,
    encodeZap,
    /** Harbor Swap helpers; null until `swapper` is passed to `createHarborClient`. */
    swap,
    listMarkets,
    getMarket,
    getAddresses,

    async getPrice(marketId: string): Promise<HarborPrices> {
      const { minter, priceOracle } = getAddresses(marketId);
      const [peggedTokenPrice, leveragedTokenPrice, aggregator] =
        await Promise.all([
          publicClient.readContract({
            address: minter,
            abi: minterAbi,
            functionName: "peggedTokenPrice",
          }) as Promise<bigint>,
          publicClient.readContract({
            address: minter,
            abi: minterAbi,
            functionName: "leveragedTokenPrice",
          }) as Promise<bigint>,
          publicClient.readContract({
            address: priceOracle,
            abi: harborPriceAggregatorAbi,
            functionName: "latestAnswer",
          }) as Promise<readonly [bigint, bigint, bigint, bigint]>,
        ]);

      return {
        peggedTokenPrice,
        leveragedTokenPrice,
        aggregator: {
          minUnderlyingPrice: aggregator[0],
          maxUnderlyingPrice: aggregator[1],
          minWrappedRate: aggregator[2],
          maxWrappedRate: aggregator[3],
        },
      };
    },

    async getMarketState(marketId: string): Promise<MarketState> {
      const { minter } = getAddresses(marketId);
      const [collateralRatio, leverageRatio, config] = await Promise.all([
        publicClient.readContract({
          address: minter,
          abi: minterAbi,
          functionName: "collateralRatio",
        }) as Promise<bigint>,
        publicClient.readContract({
          address: minter,
          abi: minterAbi,
          functionName: "leverageRatio",
        }) as Promise<bigint>,
        publicClient.readContract({
          address: minter,
          abi: minterAbi,
          functionName: "config",
        }),
      ]);
      return { collateralRatio, leverageRatio, config };
    },

    async quoteMint(
      marketId: string,
      input: MintQuoteInput,
      slippageBps = defaultSlippageBps,
    ): Promise<MintQuote> {
      const { minter } = getAddresses(marketId);
      const functionName =
        input.side === "pegged"
          ? "mintPeggedTokenDryRun"
          : "mintLeveragedTokenDryRun";

      const raw = (await publicClient.readContract({
        address: minter,
        abi: minterAbi,
        functionName,
        args: [input.wrappedCollateralIn],
      })) as readonly bigint[];

      const incentiveRatio = raw[0]!;
      // pegged: [incentive, fee, taken, minted, price, rate]
      // leveraged: [incentive, fee, discount, used, minted, price, rate]
      const outAmount = input.side === "pegged" ? raw[3]! : raw[4]!;
      return {
        side: input.side,
        wrappedCollateralIn: input.wrappedCollateralIn,
        incentiveRatio,
        allowed: isAllowed(incentiveRatio),
        outAmount,
        minOut: applySlippage(outAmount, slippageBps),
        raw,
      };
    },

    async quoteRedeem(
      marketId: string,
      input: RedeemQuoteInput,
      slippageBps = defaultSlippageBps,
    ): Promise<RedeemQuote> {
      const { minter } = getAddresses(marketId);
      const functionName =
        input.side === "pegged"
          ? "redeemPeggedTokenDryRun"
          : "redeemLeveragedTokenDryRun";

      const raw = (await publicClient.readContract({
        address: minter,
        abi: minterAbi,
        functionName,
        args: [input.tokenIn],
      })) as readonly bigint[];

      const incentiveRatio = raw[0]!;
      // pegged: [incentive, fee, discount, redeemed, wrappedOut, price, rate]
      // leveraged: [incentive, fee, redeemed, wrappedOut, price, rate]
      const wrappedCollateralOut =
        input.side === "pegged" ? raw[4]! : raw[3]!;
      return {
        side: input.side,
        tokenIn: input.tokenIn,
        incentiveRatio,
        allowed: isAllowed(incentiveRatio),
        wrappedCollateralOut,
        minOut: applySlippage(wrappedCollateralOut, slippageBps),
        raw,
      };
    },
  };
}

export type HarborClient = ReturnType<typeof createHarborClient>;
