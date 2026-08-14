import type { AddressBook, MarketConfig } from "./types.js";
import addressBookJson from "../addresses.json" with { type: "json" };

export const addressBook = addressBookJson as AddressBook;

export function listMarkets(status?: MarketConfig["status"]): MarketConfig[] {
  const markets = Object.values(addressBook.markets);
  return status ? markets.filter((m) => m.status === status) : markets;
}

export function getMarket(marketId: string): MarketConfig {
  const market = addressBook.markets[marketId];
  if (!market) {
    throw new Error(
      `Unknown Harbor market "${marketId}". Known: ${Object.keys(addressBook.markets).join(", ")}`,
    );
  }
  return market;
}

export function getAddresses(marketId: string) {
  return getMarket(marketId).addresses;
}
