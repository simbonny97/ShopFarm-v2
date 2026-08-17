import type { Order } from "@/types";

/**
 * Demo orders for the Phase 1.5 UI only.
 * These are isolated sample records and are never shown as a real
 * authenticated user's data. Replaced by Firestore (orders collection)
 * in the Firebase phase.
 */
const DAY = 86_400_000;
const NOW = Date.now();

export const MOCK_ORDERS: Order[] = [
  {
    id: "o-1001",
    orderNumber: "SF-1001",
    buyerId: "buyer-demo-1",
    buyerName: "Ngozi Okafor",
    buyerPhone: "+234 801 234 5678",
    buyerAddress: "12 Aminu Kano Crescent, Wuse II, Abuja",
    sellerId: "s-farmfresh",
    sellerName: "FarmFresh Agritech",
    sourceMarketId: "wuse",
    destinationMarketId: "kubwa",
    items: [
      {
        productId: "fresh-tomatoes",
        productName: "Fresh Tomatoes",
        quantitySize: "medium",
        productPrice: 5000,
        deliveryFee: 5500,
        total: 10500,
      },
    ],
    status: "CONFIRMED",
    createdAt: NOW - 2 * DAY,
  },
  {
    id: "o-1002",
    orderNumber: "SF-1002",
    buyerId: "buyer-demo-1",
    buyerName: "Ngozi Okafor",
    buyerPhone: "+234 801 234 5678",
    buyerAddress: "12 Aminu Kano Crescent, Wuse II, Abuja",
    sellerId: "s-greenvalley",
    sellerName: "Green Valley Farms",
    sourceMarketId: "gosa",
    destinationMarketId: "kubwa",
    items: [
      {
        productId: "red-onions",
        productName: "Red Onions",
        quantitySize: "large",
        productPrice: 4500,
        deliveryFee: 5500,
        total: 10000,
      },
    ],
    status: "PENDING",
    createdAt: NOW - 1 * DAY,
  },
];
