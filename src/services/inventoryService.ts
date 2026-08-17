import {
  doc,
  getDoc,
  runTransaction,
} from "firebase/firestore";
import { db } from "@/Lib/firebase";

const PRODUCTS = "products";

/**
 * Inventory rules:
 * - One successful order consumes ONE unit of product.quantity.
 * - quantity represents available inventory count.
 * - When quantity reaches 0, inStock is set to false.
 * - When quantity > 0, inStock is set to true.
 *
 * Each order item decrements quantity by 1 per item in the order.
 * Multiple items in the same order each consume 1 unit.
 */

/**
 * Atomically verify and decrement inventory for multiple products.
 * All products must have sufficient inventory or the entire transaction fails.
 * Returns true on success.
 */
export async function reserveInventoryForItems(
  items: Array<{ productId: string; quantity: number }>
): Promise<boolean> {
  return runTransaction(db, async (transaction) => {
    // First pass: read all products to verify availability
    const productRefs = items.map((item) => ({
      ref: doc(db, PRODUCTS, item.productId),
      quantity: item.quantity,
    }));

    const snaps = await Promise.all(
      productRefs.map((pr) => transaction.get(pr.ref))
    );

    // Verify all products exist and have sufficient inventory
    for (let i = 0; i < snaps.length; i++) {
      const snap = snaps[i];
      const item = items[i];

      if (!snap.exists()) {
        throw new Error(`Product "${item.productId}" not found.`);
      }

      const data = snap.data();
      const currentQuantity: number = data.quantity ?? 0;

      if (currentQuantity < item.quantity) {
        throw new Error("Insufficient inventory for one or more products.");
      }
    }

    // Second pass: decrement all products
    for (let i = 0; i < snaps.length; i++) {
      const snap = snaps[i];
      const item = items[i];
      const currentQuantity: number = (snap.data()?.quantity ?? 0) as number;
      const newQuantity = currentQuantity - item.quantity;

      transaction.update(productRefs[i].ref, {
        quantity: newQuantity,
        inStock: newQuantity > 0,
      });
    }

    return true;
  });
}

/**
 * Restore inventory for a cancelled order.
 * Uses a transaction to safely increment quantity and update inStock.
 */
export async function restoreInventory(
  productId: string,
  quantityToRestore: number = 1
): Promise<boolean> {
  return runTransaction(db, async (transaction) => {
    const ref = doc(db, PRODUCTS, productId);
    const snap = await transaction.get(ref);

    // If product was deleted, skip restore gracefully
    if (!snap.exists()) {
      return true;
    }

    const data = snap.data();
    const currentQuantity: number = data.quantity ?? 0;
    const newQuantity = currentQuantity + quantityToRestore;

    transaction.update(ref, {
      quantity: newQuantity,
      inStock: true,
    });

    return true;
  });
}

/**
 * Check if a product has sufficient inventory.
 */
export async function checkInventory(
  productId: string,
  requiredQuantity: number = 1
): Promise<{ available: boolean; currentQuantity: number }> {
  const snap = await getDoc(doc(db, PRODUCTS, productId));
  if (!snap.exists()) {
    return { available: false, currentQuantity: 0 };
  }
  const data = snap.data();
  const currentQuantity: number = data.quantity ?? 0;
  return {
    available: currentQuantity >= requiredQuantity,
    currentQuantity,
  };
}
