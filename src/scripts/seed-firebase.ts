import { db } from "../lib/firebase";
import { collection, doc, setDoc } from "firebase/firestore";
import { PRODUCTS } from "../data/products";
import { APPLIANCES } from "../data/appliances";
import { PINCODES } from "../data/pincodes";
import { DEALERS } from "../data/dealers";

export async function seedFirestore() {
  console.log("Seeding Heltron products, appliances, pincodes, and dealers to Firestore...");

  // 1. Seed Products
  for (const product of PRODUCTS) {
    await setDoc(doc(collection(db, "products"), product.id), product);
    console.log(`✓ Seeded Product: ${product.name}`);
  }

  // 2. Seed Appliances
  for (const appliance of APPLIANCES) {
    await setDoc(doc(collection(db, "appliances"), appliance.id), appliance);
    console.log(`✓ Seeded Appliance: ${appliance.name}`);
  }

  // 3. Seed Pincodes
  for (const [pin, info] of Object.entries(PINCODES)) {
    await setDoc(doc(collection(db, "pincodes"), pin), info);
    console.log(`✓ Seeded Pincode: ${pin}`);
  }

  // 4. Seed Dealers
  for (const dealer of DEALERS) {
    await setDoc(doc(collection(db, "dealers"), dealer.id), dealer);
    console.log(`✓ Seeded Dealer: ${dealer.name}`);
  }

  console.log("All collections seeded successfully into Firestore!");
}
