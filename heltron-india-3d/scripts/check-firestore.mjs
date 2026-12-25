import { readFile } from "node:fs/promises";
import { initializeTestEnvironment, assertFails } from "@firebase/rules-unit-testing";
import { doc, getDoc, getDocs, collection, setDoc, deleteDoc } from "firebase/firestore";
import { ref, uploadBytes, getBytes, listAll, deleteObject } from "firebase/storage";
import assert from "node:assert/strict";
assert.match(process.env.FIRESTORE_EMULATOR_HOST || "", /^127\.0\.0\.1:8085$/);
assert.equal(process.env.FIREBASE_STORAGE_EMULATOR_HOST, "127.0.0.1:9199");
const firestoreRules = await readFile("firestore.rules", "utf8");
assert.equal(
  await readFile("ops/firebase-transition/firestore.rules", "utf8"),
  firestoreRules,
  "the production transition config must use the canonical deny-all rules",
);
const env = await initializeTestEnvironment({
  storage: { host: "127.0.0.1", port: 9199, rules: await readFile("storage.rules", "utf8") },
  projectId: "demo-heltron-nexus",
  firestore: { host: "127.0.0.1", port: 8085, rules: firestoreRules },
});
try {
  for (const user of [
    env.unauthenticatedContext(),
    env.authenticatedContext("customer"),
    env.authenticatedContext("staff", { admin: true }),
  ]) {
    const db = user.firestore();
    for (const name of [
      "orders",
      "products",
      "cases",
      "caseDetails",
      "support_tickets",
      "partner_inquiries",
      "complaints",
      "warranty_registrations",
      "enquiries",
      "files",
      "staff",
      "subscriptions",
      "payments",
      "inventory",
      "guestGrants",
      ...["credentials","customerSessions","loginChallenges","accountAttempts","rateLimits","customers","guestSessions","orderContacts"].flatMap(name=>[name,"heltronCommerce/v1/"+name]),
      "editorDrafts",
      "orders/id/offers",
    ]) {
      const row = doc(db, name + "/test");
      await assertFails(getDoc(row));
      await assertFails(getDocs(collection(db, name)));
      await assertFails(setDoc(row, { status: "forged" }));
      await assertFails(deleteDoc(row));
    }
    const bucket = user.storage("gs://demo-heltron-nexus.appspot.com");
    const file = ref(bucket, "private/application/forbidden.pdf");
    await assertFails(uploadBytes(file, Buffer.from("local rules check")));
    await assertFails(getBytes(file));
    await assertFails(listAll(ref(bucket, "private/")));
    await assertFails(deleteObject(file));
  }
  console.log(
    "Firestore and Storage direct reads, listing, writes and deletions denied for anonymous, customer and admin-claim clients.",
  );
} finally {
  await env.cleanup();
}
