import {
  encodeFunctionData,
  type EncodeFunctionDataReturnType,
} from "viem";
import type { Abi } from "viem";
import genesisEthZapAbiJson from "../abis/GenesisEthZap.json" with { type: "json" };
import minterZapAbiJson from "../abis/MinterZap.json" with { type: "json" };
import { getAddresses } from "./addresses.js";
import type { HexAddress, TokenSide } from "./types.js";

const genesisEthZapAbi = genesisEthZapAbiJson as Abi;
const minterZapAbi = minterZapAbiJson as Abi;

export type EncodedTx = {
  to: HexAddress;
  data: EncodeFunctionDataReturnType;
  /** Set for payable native ETH zaps. */
  value?: bigint;
};

function requireZap(
  marketId: string,
  kind: "genesis" | "minter",
): HexAddress {
  const addresses = getAddresses(marketId);
  const zap =
    kind === "genesis" ? addresses.genesisZap : addresses.peggedTokenZap;
  if (!zap || zap === "0x0000000000000000000000000000000000000000") {
    throw new Error(`Market "${marketId}" has no ${kind} zap address`);
  }
  return zap;
}

export const encodeZap = {
  /** GenesisETHZap-style: native ETH → genesis shares. */
  genesisNativeAsset(args: {
    marketId: string;
    receiver: HexAddress;
    ethValue: bigint;
    minWrappedCollateralOut: bigint;
    minBaseAssetEquivalentOut?: bigint;
  }): EncodedTx {
    const to = requireZap(args.marketId, "genesis");
    return {
      to,
      value: args.ethValue,
      data: encodeFunctionData({
        abi: genesisEthZapAbi,
        functionName: "zapNativeAsset",
        args: [
          args.receiver,
          args.minWrappedCollateralOut,
          args.minBaseAssetEquivalentOut ?? 0n,
        ],
      }),
    };
  },

  /** GenesisETHZap-style: stETH (or collateral) → genesis shares. */
  genesisCollateral(args: {
    marketId: string;
    receiver: HexAddress;
    collateralAmount: bigint;
    minWrappedCollateralOut: bigint;
  }): EncodedTx {
    const to = requireZap(args.marketId, "genesis");
    return {
      to,
      data: encodeFunctionData({
        abi: genesisEthZapAbi,
        functionName: "zapCollateral",
        args: [
          args.collateralAmount,
          args.minWrappedCollateralOut,
          args.receiver,
        ],
      }),
    };
  },

  /**
   * Minter ETH zap (v1 naming): payable native → ha / hs.
   * USDC-family minter zaps use `baseAsset*` instead — see `minterBaseAssetToToken`.
   */
  minterNativeToToken(args: {
    marketId: string;
    side: TokenSide;
    receiver: HexAddress;
    ethValue: bigint;
    minWrappedCollateralOut: bigint;
    minTokenOut: bigint;
  }): EncodedTx {
    const to = requireZap(args.marketId, "minter");
    const functionName =
      args.side === "pegged"
        ? "zapNativeAssetToPegged"
        : "zapNativeAssetToLeveraged";
    return {
      to,
      value: args.ethValue,
      data: encodeFunctionData({
        abi: minterZapAbi,
        functionName,
        args: [
          args.minWrappedCollateralOut,
          args.receiver,
          args.minTokenOut,
        ],
      }),
    };
  },

  /** Minter USDC-family: ERC-20 base (USDC) → ha / hs. */
  minterBaseAssetToToken(args: {
    marketId: string;
    side: TokenSide;
    receiver: HexAddress;
    baseAssetAmount: bigint;
    minWrappedCollateralOut: bigint;
    minTokenOut: bigint;
  }): EncodedTx {
    const to = requireZap(args.marketId, "minter");
    const functionName =
      args.side === "pegged"
        ? "zapBaseAssetToPegged"
        : "zapBaseAssetToLeveraged";
    return {
      to,
      data: encodeFunctionData({
        abi: minterZapAbi,
        functionName,
        args: [
          args.baseAssetAmount,
          args.minWrappedCollateralOut,
          args.receiver,
          args.minTokenOut,
        ],
      }),
    };
  },

  /** Minter zap: underlying collateral (stETH / fxUSD) → ha / hs. */
  minterCollateralToToken(args: {
    marketId: string;
    side: TokenSide;
    receiver: HexAddress;
    collateralAmount: bigint;
    minWrappedCollateralOut: bigint;
    minTokenOut: bigint;
  }): EncodedTx {
    const to = requireZap(args.marketId, "minter");
    const functionName =
      args.side === "pegged"
        ? "zapCollateralToPegged"
        : "zapCollateralToLeveraged";
    return {
      to,
      data: encodeFunctionData({
        abi: minterZapAbi,
        functionName,
        args: [
          args.collateralAmount,
          args.minWrappedCollateralOut,
          args.receiver,
          args.minTokenOut,
        ],
      }),
    };
  },
};
