/**
 * ShopFarm Seed Script — Phase 4
 *
 * Seeds 8 initial marketplace products into Firestore using the
 * Firebase Admin SDK. This script runs OUTSIDE the browser and
 * does NOT weaken client-side security rules.
 *
 * Setup:
 *   1. Download a service-account key from Firebase Console → Project Settings → Service Accounts
 *   2. Save it as scripts/serviceAccountKey.json (this file is git-ignored)
 *   3. Run: npm run seed
 *
 * Idempotent: uses deterministic document IDs so re-running the script
 * updates existing products instead of creating duplicates.
 */

import { initializeApp, cert, getApps, type ServiceAccount } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

/* ------------------------------------------------------------------ */
/*  Firebase Admin init                                                */
/* ------------------------------------------------------------------ */

function initFirebaseAdmin() {
  if (getApps().length > 0) return;

  const keyPath = join(__dirname, "serviceAccountKey.json");
  let serviceAccount: ServiceAccount;

  try {
    const raw = readFileSync(keyPath, "utf-8");
    serviceAccount = JSON.parse(raw) as ServiceAccount;
  } catch {
    console.error(
      "\n⚠  Could not read scripts/serviceAccountKey.json\n" +
        "   Download it from Firebase Console → Project Settings → Service Accounts\n" +
        "   Save it as scripts/serviceAccountKey.json\n"
    );
    process.exit(1);
  }

  initializeApp({
    credential: cert(serviceAccount),
  });
}

/* ------------------------------------------------------------------ */
/*  Seed seller account                                                */
/* ------------------------------------------------------------------ */

const SEED_SELLER_EMAIL = "seed@shopfarm.dev";
const SEED_SELLER_PASSWORD = "ShopFarmSeed2024!";
const SEED_SELLER_NAME = "ShopFarm Market";
const SEED_SELLER_PHONE = "+234 800 000 0001";

async function ensureSeedSeller(): Promise<string> {
  const auth = getAuth();
  try {
    const existing = await auth.getUserByEmail(SEED_SELLER_EMAIL);
    console.log(`✓ Seed seller exists: ${existing.uid}`);
    return existing.uid;
  } catch {
    // User does not exist — create it
  }

  const userRecord = await auth.createUser({
    email: SEED_SELLER_EMAIL,
    password: SEED_SELLER_PASSWORD,
    displayName: SEED_SELLER_NAME,
    phoneNumber: undefined, // phone validation may not be enabled
  });

  // Write the Firestore user profile with seller role
  const db = getFirestore();
  await db.doc(`users/${userRecord.uid}`).set({
    fullName: SEED_SELLER_NAME,
    email: SEED_SELLER_EMAIL,
    phone: SEED_SELLER_PHONE,
    role: "seller",
    createdAt: FieldValue.serverTimestamp(),
  });

  console.log(`✓ Created seed seller: ${userRecord.uid} (${SEED_SELLER_EMAIL})`);
  return userRecord.uid;
}

/* ------------------------------------------------------------------ */
/*  Seed products                                                      */
/* ------------------------------------------------------------------ */

interface SeedProduct {
  /** Deterministic document ID — prevents duplicates on re-run */
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  marketId: string;
  marketName: string;
  imageUrl: string;
  category: string;
  unit: string;
  organic: boolean;
}

const SEED_PRODUCTS: SeedProduct[] = [
  {
    id: "seed-tomatoes-wuse",
    name: "Fresh Tomatoes",
    description:
      "Juicy, sun-ripened tomatoes harvested this morning at the Wuse farms. Perfect for stews, soups and salads.",
    price: 5000,
    quantity: 40,
    marketId: "wuse",
    marketName: "Wuse",
    imageUrl:
      "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80",
    category: "Vegetables",
    unit: "per basket",
    organic: true,
  },
  {
    id: "seed-onions-gosa",
    name: "Red Onions",
    description:
      "Bold, crisp red onions grown in Gosa. Long-lasting and excellent for fried stews and garnishes.",
    price: 4500,
    quantity: 60,
    marketId: "gosa",
    marketName: "Gosa",
    imageUrl:
      "https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=600&q=80",
    category: "Vegetables",
    unit: "per bag",
    organic: true,
  },
  {
    id: "seed-pepper-karmo",
    name: "Fresh Pepper (Atarodo)",
    description:
      "Hot and aromatic atarodo pepper from Karmo. The essential base for rich Nigerian pepper sauces.",
    price: 3800,
    quantity: 35,
    marketId: "karmo",
    marketName: "Karmo",
    imageUrl:
      "https://images.unsplash.com/photo-1587330979094-e2c94bbefb0e?auto=format&fit=crop&w=600&q=80",
    category: "Vegetables",
    unit: "per bag",
    organic: true,
  },
  {
    id: "seed-yam-kubwa",
    name: "White Yam",
    description:
      "Big, fresh tubers of white yam from Kubwa. Perfect for pounded yam, porridge or roasting.",
    price: 8500,
    quantity: 25,
    marketId: "kubwa",
    marketName: "Kubwa",
    imageUrl:
      "https://images.unsplash.com/photo-1597003923793-98f9a5bd5a8e?auto=format&fit=crop&w=600&q=80",
    category: "Roots & Tubers",
    unit: "per 4 tubers",
    organic: true,
  },
  {
    id: "seed-rice-nyanya",
    name: "Local Rice",
    description:
      "High-quality Nigerian-grown rice from Nyanya. Soft, non-sticky and great for jollof.",
    price: 65000,
    quantity: 20,
    marketId: "nyanya",
    marketName: "Nyanya",
    imageUrl:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
    category: "Grains",
    unit: "per 50kg bag",
    organic: false,
  },
  {
    id: "seed-garri-mararaba",
    name: "Garri",
    description:
      "White garri, freshly processed in Mararaba. Smooth to eat — great for soaking or making eba.",
    price: 45000,
    quantity: 30,
    marketId: "mararaba",
    marketName: "Mararaba",
    imageUrl:
      "https://images.unsplash.com/photo-1607301405390-d831c0178e5d?auto=format&fit=crop&w=600&q=80",
    category: "Roots & Tubers",
    unit: "per 50kg bag",
    organic: false,
  },
  {
    id: "seed-plantain-wuse",
    name: "Plantain",
    description:
      "Ripe, sweet plantains from Wuse. Great fried, roasted or boiled with sauce.",
    price: 6000,
    quantity: 28,
    marketId: "wuse",
    marketName: "Wuse",
    imageUrl:
      "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&q=80",
    category: "Fruits",
    unit: "per bunch",
    organic: true,
  },
  {
    id: "seed-chicken-gosa",
    name: "Frozen Chicken",
    description:
      "Clean, well-dressed frozen chicken from Gosa Poultry Farm. Halal-processed and farm-raised.",
    price: 9500,
    quantity: 50,
    marketId: "gosa",
    marketName: "Gosa",
    imageUrl:
      "https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&w=600&q=80",
    category: "Meat & Poultry",
    unit: "per bird",
    organic: false,
  },
];

async function seedProducts(sellerId: string, sellerName: string) {
  const db = getFirestore();
  const productsRef = db.collection("products");

  let created = 0;
  let updated = 0;
  const skipped = 0;

  for (const product of SEED_PRODUCTS) {
    const docRef = productsRef.doc(product.id);
    const existing = await docRef.get();

    const data = {
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
      marketId: product.marketId,
      marketName: product.marketName,
      imageUrl: product.imageUrl,
      category: product.category,
      unit: product.unit,
      organic: product.organic,
      sellerId,
      sellerName,
      rating: 5,
      reviewsCount: 0,
      inStock: true,
    };

    if (existing.exists) {
      // Update existing seed product (idempotent)
      await docRef.update(data);
      updated++;
      console.log(`  ↻ Updated: ${product.id} (${product.name})`);
    } else {
      // Create new seed product
      await docRef.set({
        ...data,
        createdAt: FieldValue.serverTimestamp(),
      });
      created++;
      console.log(`  + Created: ${product.id} (${product.name})`);
    }
  }

  console.log(`\nSeed complete: ${created} created, ${updated} updated, ${skipped} skipped`);
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

async function main() {
  console.log("═══════════════════════════════════════");
  console.log("  ShopFarm Seed Script — Phase 4");
  console.log("═══════════════════════════════════════\n");

  initFirebaseAdmin();

  console.log("1. Ensuring seed seller account…");
  const sellerId = await ensureSeedSeller();

  console.log("\n2. Seeding marketplace products…");
  await seedProducts(sellerId, SEED_SELLER_NAME);

  console.log("\nDone! 🌾");
}

main().catch((err) => {
  console.error("\n❌ Seed failed:", err);
  process.exit(1);
});
