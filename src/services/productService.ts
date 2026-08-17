import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  type DocumentSnapshot,
  type DocumentData,
} from "firebase/firestore";
import { db } from "@/Lib/firebase";
import type { Product, ProductInput } from "@/types";

const PRODUCTS = "products";

/* eslint-disable @typescript-eslint/no-explicit-any */
function docToProduct(docSnap: DocumentSnapshot<DocumentData>): Product {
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
    sellerId: d.sellerId ?? "",
    sellerName: d.sellerName ?? "",
    name: d.name ?? "",
    description: d.description ?? "",
    price: d.price ?? 0,
    quantity: d.quantity ?? 0,
    marketId: d.marketId ?? "",
    marketName: d.marketName ?? "",
    imageUrl: d.imageUrl ?? "",
    category: d.category ?? "",
    unit: d.unit ?? "",
    organic: d.organic ?? true,
    rating: d.rating ?? 5,
    reviewsCount: d.reviewsCount ?? 0,
    inStock: d.inStock ?? true,
    createdAt: createdAtMs,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function getProducts(): Promise<Product[]> {
  const q = query(collection(db, PRODUCTS), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(docToProduct);
}

export async function getProduct(id: string): Promise<Product | null> {
  const snap = await getDoc(doc(db, PRODUCTS, id));
  if (!snap.exists()) return null;
  return docToProduct(snap);
}

export async function getProductsBySeller(sellerId: string): Promise<Product[]> {
  const q = query(
    collection(db, PRODUCTS),
    where("sellerId", "==", sellerId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(docToProduct);
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const docRef = await addDoc(collection(db, PRODUCTS), {
    ...input,
    rating: 5,
    reviewsCount: 0,
    inStock: true,
    createdAt: serverTimestamp(),
  });
  const snap = await getDoc(docRef);
  return docToProduct(snap);
}

export async function updateProduct(
  id: string,
  patch: Partial<ProductInput>
): Promise<Product | null> {
  const ref = doc(db, PRODUCTS, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;

  // Auto-sync inStock based on quantity
  const updateData: Record<string, unknown> = { ...patch };
  if (patch.quantity !== undefined) {
    updateData.inStock = patch.quantity > 0;
  }

  await updateDoc(ref, updateData);
  const updated = await getDoc(ref);
  return docToProduct(updated);
}

export async function deleteProduct(id: string): Promise<void> {
  await deleteDoc(doc(db, PRODUCTS, id));
}

/**
 * Find other sellers offering the same product name.
 * Normalizes names (case-insensitive, trims whitespace) for comparison.
 * Excludes products from the same sellerId.
 */
export async function getOtherSellers(
  productName: string,
  currentSellerId: string
): Promise<Product[]> {
  const allProducts = await getProducts();
  const normalised = productName.trim().toLowerCase();
  return allProducts.filter(
    (p) =>
      p.name.trim().toLowerCase() === normalised &&
      p.sellerId !== currentSellerId
  );
}
