import type { Abi } from "viem";
import minterAbiJson from "../abis/Minter.json" with { type: "json" };
import erc20AbiJson from "../abis/ERC20.json" with { type: "json" };
import aggregatorAbiJson from "../abis/HarborPriceAggregator.json" with { type: "json" };
import genesisEthZapAbiJson from "../abis/GenesisEthZap.json" with { type: "json" };
import minterZapAbiJson from "../abis/MinterZap.json" with { type: "json" };
import swapperAbiJson from "../abis/Swapper.json" with { type: "json" };
import swapExecutorAbiJson from "../abis/SwapExecutor.json" with { type: "json" };

export const minterAbi = minterAbiJson as Abi;
export const erc20Abi = erc20AbiJson as Abi;
export const harborPriceAggregatorAbi = aggregatorAbiJson as Abi;
export const genesisEthZapAbi = genesisEthZapAbiJson as Abi;
export const minterZapAbi = minterZapAbiJson as Abi;
export const swapperAbi = swapperAbiJson as Abi;
export const swapExecutorAbi = swapExecutorAbiJson as Abi;
