import {
  encodeFunctionData,
  type EncodeFunctionDataReturnType,
  type PublicClient,
} from "viem";
import type { Abi } from "viem";
import swapExecutorAbiJson from "../abis/SwapExecutor.json" with { type: "json" };
import swapperAbiJson from "../abis/Swapper.json" with { type: "json" };
import type { HexAddress } from "./types.js";

const swapperAbi = swapperAbiJson as Abi;
const swapExecutorAbi = swapExecutorAbiJson as Abi;

export type RouteInfo = {
  target: HexAddress;
  available: boolean;
  routeCostRatio: bigint;
  swapExecutor: HexAddress;
};

export type EncodedSwapTx = {
  to: HexAddress;
  data: EncodeFunctionDataReturnType;
};

/**
 * Harbor Swap is Yield/keeper routing — not mint/redeem.
 * Pass the `Swapper_v1` registry address (CREATE3 key `swapper`) once published.
 */
export function createSwapHelpers(options: {
  publicClient: PublicClient;
  swapper: HexAddress;
}) {
  const { publicClient, swapper } = options;

  return {
    swapper,

    async getRoute(
      fromToken: HexAddress,
      toToken: HexAddress,
    ): Promise<RouteInfo> {
      const raw = (await publicClient.readContract({
        address: swapper,
        abi: swapperAbi,
        functionName: "getRoute",
        args: [fromToken, toToken],
      })) as {
        target: HexAddress;
        available: boolean;
        routeCostRatio: bigint;
        swapExecutor: HexAddress;
      };

      return {
        target: raw.target,
        available: raw.available,
        routeCostRatio: raw.routeCostRatio,
        swapExecutor: raw.swapExecutor,
      };
    },

    async getRoutesFrom(
      fromToken: HexAddress,
      targets: readonly HexAddress[],
    ): Promise<RouteInfo[]> {
      const raw = (await publicClient.readContract({
        address: swapper,
        abi: swapperAbi,
        functionName: "getRoutesFrom",
        args: [fromToken, [...targets]],
      })) as readonly {
        target: HexAddress;
        available: boolean;
        routeCostRatio: bigint;
        swapExecutor: HexAddress;
      }[];

      return raw.map((r) => ({
        target: r.target,
        available: r.available,
        routeCostRatio: r.routeCostRatio,
        swapExecutor: r.swapExecutor,
      }));
    },

    /**
     * Encode a direct executor `swap`.
     * `minAmountOutPerUnitIn` is a **rate** (to per 1e18 from spent), not an absolute floor — see ISwapExecutor.
     */
    encodeSwap(args: {
      executor: HexAddress;
      fromToken: HexAddress;
      toToken: HexAddress;
      amountIn: bigint;
      minAmountOutPerUnitIn: bigint;
    }): EncodedSwapTx {
      return {
        to: args.executor,
        data: encodeFunctionData({
          abi: swapExecutorAbi,
          functionName: "swap",
          args: [
            args.fromToken,
            args.toToken,
            args.amountIn,
            args.minAmountOutPerUnitIn,
          ],
        }),
      };
    },

    /** Lookup route then encode executor swap (throws if unavailable). */
    async encodeRouteSwap(args: {
      fromToken: HexAddress;
      toToken: HexAddress;
      amountIn: bigint;
      minAmountOutPerUnitIn: bigint;
    }): Promise<EncodedSwapTx & { route: RouteInfo }> {
      const route = await this.getRoute(args.fromToken, args.toToken);
      if (!route.available || !route.swapExecutor) {
        throw new Error(
          `No Harbor Swap route for ${args.fromToken} → ${args.toToken}`,
        );
      }
      return {
        ...this.encodeSwap({
          executor: route.swapExecutor,
          fromToken: args.fromToken,
          toToken: args.toToken,
          amountIn: args.amountIn,
          minAmountOutPerUnitIn: args.minAmountOutPerUnitIn,
        }),
        route,
      };
    },
  };
}

export type SwapHelpers = ReturnType<typeof createSwapHelpers>;
