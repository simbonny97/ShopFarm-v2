import type { Market } from "@/types";

export const MARKETS: Market[] = [
  { id: "wuse", name: "Wuse" },
  { id: "gosa", name: "Gosa" },
  { id: "karmo", name: "Karmo" },
  { id: "kubwa", name: "Kubwa" },
  { id: "nyanya", name: "Nyanya" },
  { id: "mararaba", name: "Mararaba" },
  { id: "gwagwalada", name: "Gwagwalada" },
  { id: "kuje", name: "Kuje" },
];

export const MARKET_EMOJIS: Record<string, string> = {
  wuse: "🌽",
  gosa: "🥬",
  karmo: "🌶️",
  kubwa: "🍠",
  nyanya: "🍚",
  mararaba: "🥔",
  gwagwalada: "🥕",
  kuje: "🍌",
};

export function getMarketById(id: string | undefined): Market | undefined {
  return MARKETS.find((market) => market.id === id);
}

export function getMarketName(id: string | undefined): string {
  return getMarketById(id)?.name ?? id ?? "";
}
