# Order security rollout

Do not merge or activate this change until the Firebase project and server identity are configured. The previous public Firestore order rules must be replaced urgently; keep all order placement unavailable during the transition if necessary.

1. Confirm the Firebase project matches the intended production project. Create a dedicated least-privilege service account for order persistence (not a general project administrator). Configure its credentials through Vercel's encrypted, server-only `FIREBASE_ORDER_WRITER_SERVICE_ACCOUNT_JSON` production environment variable. Never commit or expose the credential. Use workload identity instead of long-lived keys where supported.
2. Test the new API with a separate Firebase emulator or staging project. Verify successful persistence, Firestore rules, failure handling, and authorized administrative access. Do not use real customer data.
3. Release the server-mediated checkout and deploy the updated Firestore rules in a coordinated maintenance window. The order collection rejects all client creates, reads except explicit admin claims, and non-admin updates/deletes. Firebase Admin SDK authorization is controlled by IAM, not these rules. Set necessary administrator claims before deploying rules.
4. Verify public client reads/writes are rejected, the server can create legitimate orders, and credentials never appear in browser bundles. Set up abuse controls (rate limiting, anti-bot checks, monitoring) and idempotency before taking real orders.
5. Online payments are deliberately unavailable; integrate a payment provider with server-side signed webhook verification before accepting online payment. Exchange credits remain provisional pending inspection. PIN codes outside the confirmed directory require manual confirmation.
6. Remaining work: validate and protect all other inquiry/support writes and review the legacy application, retention, payment, refund and delivery workflows. Do not describe this patch as a complete security certification.

The server fails closed with HTTP 503 when credentials are absent or persistence fails. No fabricated dispatch status, payment confirmation or invoice is shown.
