import type { AddressBook, MarketConfig } from "./types.js";
import addressBookJson from "../addresses.json" with { type: "json" };

export const addressBook = addressBookJson as AddressBook;

export function listMarkets(status?: MarketConfig["status"]): MarketConfig[] {
  const markets = Object.values(addressBook.markets);
  return status ? markets.filter((m) => m.status === status) : markets;
}

export function resolveMarketId(marketId: string): string {
  const aliases = (addressBook as { marketIdAliases?: Record<string, string> })
    .marketIdAliases;
  return aliases?.[marketId] ?? marketId;
}

export function getMarket(marketId: string): MarketConfig {
  const id = resolveMarketId(marketId);
  const market = addressBook.markets[id];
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
