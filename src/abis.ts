import type { Abi } from "viem";
import minterAbiJson from "../abis/Minter.json" with { type: "json" };
import erc20AbiJson from "../abis/ERC20.json" with { type: "json" };
import aggregatorAbiJson from "../abis/HarborPriceAggregator.json" with { type: "json" };

export const minterAbi = minterAbiJson as Abi;
export const erc20Abi = erc20AbiJson as Abi;
export const harborPriceAggregatorAbi = aggregatorAbiJson as Abi;
