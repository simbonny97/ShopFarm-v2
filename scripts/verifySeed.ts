import { initializeApp, cert, getApps, type ServiceAccount } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

function initFirebaseAdmin() {
  if (getApps().length > 0) return;
  const keyPath = join(__dirname, "serviceAccountKey.json");
  const raw = readFileSync(keyPath, "utf-8");
  const serviceAccount = JSON.parse(raw) as ServiceAccount;
  initializeApp({ credential: cert(serviceAccount) });
}

const REQUIRED_IDS = [
  "seed-tomatoes-wuse",
  "seed-onions-gosa",
  "seed-pepper-karmo",
  "seed-yam-kubwa",
  "seed-rice-nyanya",
  "seed-garri-mararaba",
  "seed-plantain-wuse",
  "seed-chicken-gosa",
];

async function main() {
  initFirebaseAdmin();
  const db = getFirestore();
  const snap = await db.collection("products").get();

  console.log(`\nTotal products in Firestore: ${snap.size}\n`);

  let allPresent = true;

  for (const id of REQUIRED_IDS) {
    const doc = await db.collection("products").doc(id).get();
    if (!doc.exists) {
      console.log(`  MISSING: ${id}`);
      allPresent = false;
      continue;
    }
    const d = doc.data()!;
    const issues: string[] = [];
    if (typeof d.price !== "number") issues.push("price not number");
    if (typeof d.quantity !== "number") issues.push("quantity not number");
    if (d.quantity > 0 && d.inStock !== true) issues.push("inStock should be true");
    if (!d.sellerId) issues.push("missing sellerId");
    if (!d.sellerName) issues.push("missing sellerName");
    if (!d.marketId) issues.push("missing marketId");
    if (!d.marketName) issues.push("missing marketName");
    if (!d.imageUrl) issues.push("missing imageUrl");
    if (!d.createdAt) issues.push("missing createdAt");

    const status = issues.length === 0 ? "OK" : "ISSUES: " + issues.join(", ");
    console.log(`  ${id} | ${d.name} | ${d.marketName} | ₦${d.price} | qty:${d.quantity} | inStock:${d.inStock} | ${status}`);
  }

  let seedCount = 0;
  snap.forEach((doc) => { if (doc.id.startsWith("seed-")) seedCount++; });

  console.log(`\n  All seed products present: ${allPresent ? "YES" : "NO"}`);
  console.log(`  Seed products count: ${seedCount}/${REQUIRED_IDS.length}`);
  console.log(`  Duplicates: ${seedCount > REQUIRED_IDS.length ? "YES" : "NO"}`);
}

main().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
