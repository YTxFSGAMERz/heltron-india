import { readFile } from "node:fs/promises";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { doc, getDoc, getDocs, collection, setDoc } from "firebase/firestore";
const env = await initializeTestEnvironment({ projectId: "demo-heltron-nexus", firestore: {
  host: "127.0.0.1", port: 8085, rules: await readFile("firestore.rules", "utf8"),
} });
try {
  const guest = env.unauthenticatedContext().firestore();
  const customer = env.authenticatedContext("customer").firestore();
  const admin = env.authenticatedContext("staff", { admin: true }).firestore();
  await env.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), "orders/test"), { customer: { phone: "private" } });
  });
  for (const db of [guest, customer]) {
    await assertFails(getDoc(doc(db, "orders/test")));
    await assertFails(getDocs(collection(db, "orders")));
    await assertFails(setDoc(doc(db, "orders/forged"), { customer: {}, payment: { status: "PAID_VERIFIED" } }));
    await assertFails(setDoc(doc(db, "products/tampered"), { sellingPrice: 1 }));
    await assertFails(getDocs(collection(db, "support_tickets")));
    await assertFails(getDocs(collection(db, "partner_inquiries")));
  }
  await assertSucceeds(getDoc(doc(admin, "orders/test")));
  await assertSucceeds(setDoc(doc(admin, "products/approved"), { sellingPrice: 12000 }));
  await assertSucceeds(getDoc(doc(guest, "products/approved")));
  await assertSucceeds(setDoc(doc(guest, "support_tickets/valid"), { customerName: "Test", phone: "9876543210", type: "SERVICE_TICKET" }));
  await assertFails(setDoc(doc(guest, "support_tickets/invalid"), { customerName: "Test" }));
  await assertSucceeds(setDoc(doc(guest, "partner_inquiries/valid"), { businessName: "Test", phone: "9876543210" }));
  await assertFails(setDoc(doc(guest, "partner_inquiries/invalid"), { businessName: "Test", phone: "bad" }));
  console.log("Guest, customer and admin Firestore access checks passed against the local emulator.");
} finally { await env.cleanup(); }
