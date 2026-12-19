import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

// Keep the service account in a server-only encrypted environment variable.
export function getOrderDatabase() {
  const raw = process.env.FIREBASE_ORDER_WRITER_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error("Order persistence is not configured.");
  const credential = JSON.parse(raw);
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "heltron-india-prod";
  if (credential.project_id !== projectId || !credential.client_email || !credential.private_key)
    throw new Error("Invalid order persistence configuration.");
  const name = "heltron-order-writer";
  const app =
    getApps().find((entry) => entry.name === name) ||
    initializeApp(
      {
        projectId,
        credential: cert({
          projectId,
          clientEmail: credential.client_email,
          privateKey: credential.private_key,
        }),
      },
      name,
    );
  return getFirestore(app);
}
