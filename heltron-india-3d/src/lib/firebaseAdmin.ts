import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
// Preview credentials must explicitly identify their own project. Missing
// credentials leave checkout unavailable; there is no production fallback.
export function orderDatabase() {
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;
  const emulator = process.env.FIRESTORE_EMULATOR_HOST;
  if (projectId?.startsWith("demo-") && emulator && /^(127\.0\.0\.1|localhost):\d+$/.test(emulator)) {
    const app = getApps().find(a => a.name === "heltron-orders-test") ?? initializeApp({ projectId }, "heltron-orders-test");
    return getFirestore(app);
  }
  if (!projectId || !clientEmail || !privateKey) throw new Error("Order service is not configured");
  const app = getApps().find(a => a.name === "heltron-orders") ?? initializeApp({
    credential: cert({ projectId, clientEmail, privateKey: privateKey.replace(/\\n/g, "\n") }),
  }, "heltron-orders");
  return getFirestore(app);
}
