import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  runTransaction,
  type DocumentSnapshot,
  type DocumentData,
} from "firebase/firestore";
import { db } from "@/Lib/firebase";
import type { NewOrder, Order, OrderStatus } from "@/types";
import { reserveInventoryForItems } from "./inventoryService";

const ORDERS = "orders";
const PRODUCTS = "products";

/* eslint-disable @typescript-eslint/no-explicit-any */
function docToOrder(docSnap: DocumentSnapshot<DocumentData>): Order {
  const d = docSnap.data() as any;
  const createdAtRaw = d?.createdAt;
  const createdAtMs =
    typeof createdAtRaw?.toMillis === "function"
      ? createdAtRaw.toMillis()
      : typeof createdAtRaw === "number"
        ? createdAtRaw
        : Date.now();
  return {
    id: docSnap.id,
    orderNumber: d.orderNumber ?? `SF-${docSnap.id.slice(-6).toUpperCase()}`,
    buyerId: d.buyerId ?? "",
    buyerName: d.buyerName ?? "",
    buyerPhone: d.buyerPhone ?? "",
    buyerAddress: d.buyerAddress ?? "",
    sellerId: d.sellerId ?? "",
    sellerName: d.sellerName ?? "",
    sourceMarketId: d.sourceMarketId ?? "",
    destinationMarketId: d.destinationMarketId ?? "",
    items: d.items ?? [],
    status: d.status ?? "PENDING",
    createdAt: createdAtMs,
    inventoryAdjusted: d.inventoryAdjusted ?? false,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const seq = String(Math.floor(Math.random() * 9000) + 1000);
  return `SF-${y}${m}${d}-${seq}`;
}

/**
 * Allowed status transitions.
 * Key = current status, Value = set of allowed next statuses.
 */
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["READY"],
  READY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

/**
 * Validate whether a status transition is allowed.
 */
export function isValidStatusTransition(
  current: OrderStatus,
  next: OrderStatus
): boolean {
  return ALLOWED_TRANSITIONS[current]?.includes(next) ?? false;
}

/**
 * Create orders with atomic inventory reservation.
 * Each order item consumes 1 unit of product.quantity.
 * If any product has insufficient inventory, the entire operation fails.
 */
export async function createOrders(inputs: NewOrder[]): Promise<Order[]> {
  // Collect all items across all orders for inventory check
  const allItems: Array<{ productId: string; quantity: number }> = [];
  for (const input of inputs) {
    for (const item of input.items) {
      allItems.push({ productId: item.productId, quantity: 1 });
    }
  }

  // Atomically reserve inventory for all items
  await reserveInventoryForItems(allItems);

  // Create orders
  const created: Order[] = [];
  for (const input of inputs) {
    const orderData = {
      orderNumber: generateOrderNumber(),
      buyerId: input.buyerId,
      buyerName: input.buyerName,
      buyerPhone: input.buyerPhone,
      buyerAddress: input.buyerAddress,
      sellerId: input.sellerId,
      sellerName: input.sellerName,
      sourceMarketId: input.sourceMarketId,
      destinationMarketId: input.destinationMarketId,
      items: input.items,
      status: "PENDING" as OrderStatus,
      createdAt: serverTimestamp(),
      inventoryAdjusted: true,
    };
    const docRef = await addDoc(collection(db, ORDERS), orderData);
    const snap = await getDoc(docRef);
    created.push(docToOrder(snap));
  }
  return created;
}

export async function getBuyerOrders(buyerId: string): Promise<Order[]> {
  const q = query(
    collection(db, ORDERS),
    where("buyerId", "==", buyerId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(docToOrder);
}

export async function getSellerOrders(sellerId: string): Promise<Order[]> {
  const q = query(
    collection(db, ORDERS),
    where("sellerId", "==", sellerId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(docToOrder);
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  const snap = await getDoc(doc(db, ORDERS, orderId));
  if (!snap.exists()) return null;
  return docToOrder(snap);
}

/**
 * Update order status with validation.
 * Only allows valid forward transitions.
 * On cancellation, restores inventory if it was adjusted.
 */
export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus
): Promise<void> {
  // Read current order to validate transition and check inventory state
  const orderRef = doc(db, ORDERS, orderId);
  const orderSnap = await getDoc(orderRef);

  if (!orderSnap.exists()) {
    throw new Error("Order not found.");
  }

  const orderData = orderSnap.data();
  const currentStatus = orderData.status as OrderStatus;
  const inventoryAdjusted = orderData.inventoryAdjusted ?? false;

  // Validate transition
  if (!isValidStatusTransition(currentStatus, newStatus)) {
    throw new Error(
      `Cannot transition from ${currentStatus} to ${newStatus}.`
    );
  }

  // If cancelling and inventory was adjusted, restore inventory atomically
  if (newStatus === "CANCELLED" && inventoryAdjusted) {
    await runTransaction(db, async (transaction) => {
      // Update order status
      transaction.update(orderRef, {
        status: newStatus,
        inventoryAdjusted: false,
      });

      // Restore inventory for each item
      const items = orderData.items as Array<{
        productId: string;
        quantity: number;
      }>;
      for (const item of items) {
        const productRef = doc(db, PRODUCTS, item.productId);
        const productSnap = await transaction.get(productRef);

        if (productSnap.exists()) {
          const productData = productSnap.data();
          const currentQuantity: number = productData.quantity ?? 0;
          const restoredQuantity = currentQuantity + 1; // each order item consumed 1 unit
          transaction.update(productRef, {
            quantity: restoredQuantity,
            inStock: true,
          });
        }
        // If product was deleted, skip restore gracefully
      }
    });
  } else {
    // Simple status update without inventory changes
    await updateDoc(orderRef, { status: newStatus });
  }
}
