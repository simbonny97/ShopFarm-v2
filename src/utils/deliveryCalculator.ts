import type { QuantitySize } from "@/types";

export interface DeliveryFeeBreakdown {
  baseFee: number;
  quantitySurcharge: number;
  totalDeliveryFee: number;
}

/**
 * Explicitly priced routes (source → destination), in naira.
 * Every route that is not listed here falls back to DEFAULT_BASE_FEE.
 * Routes are directional: only the exact pair above is special-priced.
 */
const ROUTE_BASE_FEES: Record<string, number> = {
  "wuse-gosa": 2000,
  "wuse-karmo": 2500,
  "wuse-kubwa": 4000,
  "gosa-kubwa": 3000,
  "karmo-nyanya": 3500,
};

export const DEFAULT_BASE_FEE = 3000;

export const QUANTITY_SURCHARGES: Record<QuantitySize, number> = {
  small: 500,
  medium: 1500,
  large: 2500,
};

export function calculateDeliveryFee(
  sourceMarketId: string,
  destinationMarketId: string,
  quantitySize: QuantitySize
): DeliveryFeeBreakdown {
  const baseFee =
    ROUTE_BASE_FEES[`${sourceMarketId}-${destinationMarketId}`] ??
    DEFAULT_BASE_FEE;
  const quantitySurcharge = QUANTITY_SURCHARGES[quantitySize];
  return {
    baseFee,
    quantitySurcharge,
    totalDeliveryFee: baseFee + quantitySurcharge,
  };
}
