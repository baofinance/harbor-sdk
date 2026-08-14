export type HexAddress = `0x${string}`;

export type MarketStatus = "live" | "coming-soon" | "relaunch-pending";

export type MarketAddresses = {
  minter: HexAddress;
  peggedToken: HexAddress;
  leveragedToken: HexAddress;
  wrappedCollateralToken: HexAddress;
  collateralToken?: HexAddress;
  underlyingCollateralToken?: HexAddress;
  priceOracle: HexAddress;
  genesis?: HexAddress;
  reservePool?: HexAddress;
  stabilityPoolManager?: HexAddress;
  stabilityPoolCollateral?: HexAddress;
  stabilityPoolLeveraged?: HexAddress;
  feeReceiver?: HexAddress;
  genesisZap?: HexAddress;
  peggedTokenZap?: HexAddress;
  leveragedTokenZap?: HexAddress;
  [key: string]: HexAddress | undefined;
};

export type MarketConfig = {
  id: string;
  name: string;
  startBlock: number | null;
  status: MarketStatus;
  addresses: MarketAddresses;
};

export type AddressBook = {
  schemaVersion: number;
  chainId: number;
  chain: string;
  network: string;
  package: string;
  generatedAt: string;
  markets: Record<string, MarketConfig>;
};

export type TokenSide = "pegged" | "leveraged";

export type MintQuoteInput = {
  side: TokenSide;
  wrappedCollateralIn: bigint;
};

export type RedeemQuoteInput = {
  side: TokenSide;
  tokenIn: bigint;
};

export type MintQuote = {
  side: TokenSide;
  wrappedCollateralIn: bigint;
  incentiveRatio: bigint;
  allowed: boolean;
  /** Best available output from dry-run; use as basis for minOut. */
  outAmount: bigint;
  minOut: bigint;
  raw: readonly unknown[];
};

export type RedeemQuote = {
  side: TokenSide;
  tokenIn: bigint;
  incentiveRatio: bigint;
  allowed: boolean;
  wrappedCollateralOut: bigint;
  minOut: bigint;
  raw: readonly unknown[];
};

export type HarborPrices = {
  peggedTokenPrice: bigint;
  leveragedTokenPrice: bigint;
  aggregator: {
    minUnderlyingPrice: bigint;
    maxUnderlyingPrice: bigint;
    minWrappedRate: bigint;
    maxWrappedRate: bigint;
  };
};

export type MarketState = {
  collateralRatio: bigint;
  leverageRatio: bigint;
  config: unknown;
};
