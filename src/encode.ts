import {
  encodeFunctionData,
  type EncodeFunctionDataReturnType,
} from "viem";
import { erc20Abi, minterAbi } from "./abis.js";
import { getAddresses } from "./addresses.js";
import type { HexAddress } from "./types.js";

export type EncodeMintPeggedArgs = {
  marketId: string;
  wrappedCollateralIn: bigint;
  receiver: HexAddress;
  minPeggedOut: bigint;
};

export type EncodeMintLeveragedArgs = {
  marketId: string;
  wrappedCollateralIn: bigint;
  receiver: HexAddress;
  minLeveragedOut: bigint;
};

export type EncodeRedeemPeggedArgs = {
  marketId: string;
  peggedIn: bigint;
  receiver: HexAddress;
  minWrappedCollateralOut: bigint;
};

export type EncodeRedeemLeveragedArgs = {
  marketId: string;
  leveragedIn: bigint;
  receiver: HexAddress;
  minWrappedCollateralOut: bigint;
};

export type EncodeApproveArgs = {
  token: HexAddress;
  spender: HexAddress;
  amount: bigint;
};

export type EncodedTx = {
  to: HexAddress;
  data: EncodeFunctionDataReturnType;
};

export const encodeTx = {
  approve(args: EncodeApproveArgs): EncodedTx {
    return {
      to: args.token,
      data: encodeFunctionData({
        abi: erc20Abi,
        functionName: "approve",
        args: [args.spender, args.amount],
      }),
    };
  },

  mintPeggedToken(args: EncodeMintPeggedArgs): EncodedTx {
    const { minter } = getAddresses(args.marketId);
    return {
      to: minter,
      data: encodeFunctionData({
        abi: minterAbi,
        functionName: "mintPeggedToken",
        args: [args.wrappedCollateralIn, args.receiver, args.minPeggedOut],
      }),
    };
  },

  mintLeveragedToken(args: EncodeMintLeveragedArgs): EncodedTx {
    const { minter } = getAddresses(args.marketId);
    return {
      to: minter,
      data: encodeFunctionData({
        abi: minterAbi,
        functionName: "mintLeveragedToken",
        args: [args.wrappedCollateralIn, args.receiver, args.minLeveragedOut],
      }),
    };
  },

  redeemPeggedToken(args: EncodeRedeemPeggedArgs): EncodedTx {
    const { minter } = getAddresses(args.marketId);
    return {
      to: minter,
      data: encodeFunctionData({
        abi: minterAbi,
        functionName: "redeemPeggedToken",
        args: [args.peggedIn, args.receiver, args.minWrappedCollateralOut],
      }),
    };
  },

  redeemLeveragedToken(args: EncodeRedeemLeveragedArgs): EncodedTx {
    const { minter } = getAddresses(args.marketId);
    return {
      to: minter,
      data: encodeFunctionData({
        abi: minterAbi,
        functionName: "redeemLeveragedToken",
        args: [args.leveragedIn, args.receiver, args.minWrappedCollateralOut],
      }),
    };
  },

  /** Convenience: approve wrapped collateral to the market minter. */
  approveWrappedCollateral(args: {
    marketId: string;
    amount: bigint;
  }): EncodedTx {
    const { minter, wrappedCollateralToken } = getAddresses(args.marketId);
    return encodeTx.approve({
      token: wrappedCollateralToken,
      spender: minter,
      amount: args.amount,
    });
  },
};
