# Heltron storefront and operations

The implementation lives in the nested Next.js app. The [approved blueprint](https://chatgpt.com/space/page_000d0746d60c81918b5717f191da1176) contains the route map, business decisions and release criteria. Use this guide for the new commerce API in place of historical Firebase client-write instructions.

## Local verification on 23 December 2026

The review server for this session uses [port 3219](http://127.0.0.1:3219/products) and [staff access](http://127.0.0.1:3219/admin). The separate demo command below defaults to 3217. Both depend on local emulators. Use one set of emulators at a time.

| Check | Result |
| --- | --- |
| Clean install, Next.js production build, TypeScript, commerce ESLint, domain tests, nine commerce tests and asset inspection | Passed |
| Route inventory and search | 59 public and signed-out paths, 49 linked assets and destinations, 36 public URLs, 15 social images and 21 private pages verified |
| Responsive and automated accessibility checks | Chrome passed 145 layouts across five widths. A focused rerun passed 20 layouts after reserving loading space. Firefox passed 58 layouts. Enlarged text passed 116 layout checks. |
| Purchase | Chrome, Firefox and WebKit completed the retry, callback, revised offer, approval and revocation exercise. Chrome also passed 30 signed-in staff and account views and 14 intake forms. |
| Data | Direct access denied by Firestore and Storage rules. Emulator tests passed for claims, reservations, adjustments, concurrent approvals, payment reconciliation, returns, publications, private files and a ten-row synthetic recovery exercise. |
| Storefront lab | Ten local samples across product list, detail, checkout, account and admin had no WebGL canvas or scene downloads. Largest recorded layout shift was 0.011. |
| Homepage | Same-canvas return, accessibility, fallback layout, direct controls, power switch, current, cold scroll, hardware return on Radeon 660M and SwiftShader motion checks passed. 351 protected files matched the original hashes. |
| Lighthouse on the homepage | First run under concurrent test load exceeded desktop blocking time and mobile paint budgets. The isolated production rerun passed all budgets, with 100 in each category for both lab profiles. Desktop LCP was 467 ms and mobile LCP was 1,357 ms. |

The [local gallery](../artifacts/commerce/index.html) and [test evidence](../artifacts/commerce/verified/) are ignored workstation outputs. Tests used synthetic records and browser emulation. They do not replace physical phone, assistive technology, second GPU, production identity, malware scanning, messaging, live recovery or business sign-off checks.

## Review locally

Use Node 24.12, Java 21, the Firebase CLI and Google Chrome. From a clean copy of this directory, with ports 3217, 8085, 9099 and 9199 available, run

```sh
npm ci
npm run demo:commerce
```

The demo starts Auth, Firestore and Storage for `demo-heltron-nexus`. It has no live records. Closing the emulators discards their state. The demo credentials work only there. Use the loopback address exactly as shown for cookies.

- [Products](http://127.0.0.1:3217/products) has search, filters and comparison. [Quick order](http://127.0.0.1:3217/shop) is the list for known model numbers.
- [Load calculator](http://127.0.0.1:3217/load-calculator) reads saved room plans. The calculator keeps edits separate from the 3D room.
- [Customer account](http://127.0.0.1:3217/account) uses an Indian mobile number. For local testing use 9000003219. Press Send code, then run `node scripts/commerce/demo-code.mjs` in the nested app to retrieve the current code from the local emulator. [Track](http://127.0.0.1:3217/track) opens a single private order. A reference alone grants no access.
- [Staff](http://127.0.0.1:3217/admin) starts in Daily operations. Use `owner@heltron.example` with `local-demo-only-3217`. Substitute sales, inventory, finance, dispatch, service, partners, enquiries, recruitment, editor, publisher or reports for owner to check access boundaries. Never provision these identities in a real project.
- The storefront uses the existing public contact number. Opening WhatsApp prepares a message to a real number. Use the callback path for exercises. The automated tests restrict traffic to loopback.

### Review a revised offer

1. Select the 150 Ah tall tubular battery and request one exchange. The ₹11,999 estimate becomes ₹9,999 with the provisional credit. Save the request, reload it and request a callback.
2. Open the task in a separate staff browser, claim it and record contact and inspection. Prepare a revised offer with ₹1,500 exchange credit, no additional charge and a future expiry. Check the location, available stock, delivery scope and ₹10,499 total before confirming.
3. Reopen the order in the original browser or issue a private link after checking ownership. A replacement link invalidates the previous guest session. Opening the link does not approve a change. The customer can accept the displayed revision or question it. Sales can record a matching WhatsApp response with evidence. A disputed revision needs review.
4. Inventory reserves complete sets manually. A due time requests review. Release, extend or dispatch explicitly. Finance verifies receipts separately from delivery and cash collection. Online methods remain disabled. No payment gateway, automated WhatsApp, email delivery or real SMS was exercised.
5. Use Service for registrations and claims, Enquiries for contact work, Recruitment for applications and Content or Catalogue to preview, publish or restore a revision. Review changes with a separate publisher. Use Reports for aggregate reconciliation and Settings to audit changes.

The order page uses the server timestamp and the remaining offer lifetime. Once an unpaid, undispatched offer expires, ask Heltron for new terms by phone or WhatsApp. The customer must review any revised amount. Expiry leaves inventory holds in place for staff review. If delivery was already scheduled, dispatch must use **Clear expired schedule** and provide a reason. The server closes the dispatch and follow-up tasks and opens a sales review. Prepare a new offer, confirm it, and obtain fresh approval even if the total is unchanged. Orders with verified payments or dispatched goods follow the existing reconciliation and fulfilment rules.

The purchase test runs the browser clock ahead of the server, moves past expiry both before and after approval, and checks that renewal links contain only the reference and request. It also checks that receipt, WhatsApp decision and dispatch actions disappear for staff. The workflow tests separately submit expired decisions and payments against the server.

## Verification

For a clean build in a separate checkout with no live environment file, run the following checks before starting the demo. The rules command starts and stops its own emulators.

```sh
npm run lint
npm run lint:commerce
npm run test:domain
npm run test:commerce
npm run test:rules
npm run assets:inspect
npm run build
```

With the demo running, open a second terminal here and run `npm run verify:commerce`. It requires the demo-only health response, loads deny rules, checks the rendered pages, exercises the five legacy APIs and new workflows, rehearses a synthetic restore and runs Chrome journeys and axe. It creates synthetic test records. Use a disposable empty project. The default sweep can take several minutes. For the production-mode equivalent replace the dev command in the emulator invocation with `npm start -- --hostname 127.0.0.1 --port 3217` after building. The required local variables are exported in `scripts/commerce/emulator.mjs`. Keep the build and runtime project IDs aligned.

For Firefox or WebKit install the matching Playwright browsers and set `HELTRON_ENGINE=firefox` or `HELTRON_ENGINE=webkit`. The tests use the same loopback origin. For focused checks run `HELTRON_URL=http://127.0.0.1:3217 npm run qa:pages -- --zoom` or `npm run verify:commerce` with `HELTRON_WIDTHS=390,1440`. Run the homepage checks from AGENTS.md separately against a production server with HELTRON_URL set. Automated checks cannot certify WCAG conformance or physical device performance.

## Fast2SMS delivery

The account form uses Heltron's own phone challenge. Before production delivery, a [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/) token is verified by the server and bound to the requesting browser and origin. The server then submits one ten-digit Indian number and the generated six digits to the [Fast2SMS DLT SMS endpoint](https://docs.fast2sms.com/reference/dlt-sms-single) over HTTPS. Only the delivery adapter reads the [API key](https://www.fast2sms.com/app/settings/api-key). There is no provider-generated code, delivery fallback or automatic retry. Acceptance means queued. Check the Fast2SMS delivery report for actual receipt.

Before sending, confirm Heltron's principal entity registration, approved header, content template and telemarketer chain with the provider under [TRAI's sender guidance](https://www.trai.gov.in/advice-to-senders/). Use a service OTP template approved for this purpose with a single variable for the six digits, Heltron branding and a five-minute validity if stated. Match its wording and variable position exactly in DLT Manager. The application cannot verify external registration, consent or template approval.

| Server variable | Value |
| --- | --- |
| FAST2SMS_API_KEY | Private Fast2SMS authorization key. Use a sensitive Vercel Production variable. |
| FAST2SMS_SENDER_ID | Approved 3–6 letter header in its exact registered case. |
| FAST2SMS_MESSAGE_ID | Numeric Fast2SMS **Message ID** mapped in DLT Manager, distinct from the telecom DLT template ID. |
| FAST2SMS_TEST_NUMBER | Local live testing only. Restrict delivery to one consenting ten-digit Indian number without +91. |
| TURNSTILE_SITE_KEY | Public site key for the production account origin. |
| TURNSTILE_SECRET_KEY | Private server verification key. Use a sensitive Vercel Production variable. |

From the nested app, run `python3 scripts/commerce/setup-credentials.py local vercel` to enter the delivery and abuse-check settings interactively. The optional `github` target adds the Fast2SMS settings as repository Actions secrets only if a trusted workflow needs them. Existing remote settings are preserved unless `--replace-sms` is given for SMS or Turnstile rotation. The local test number stays on this machine.

Run these commands in the linked checkout with the Node version in `.nvmrc`. Use the [Fast2SMS API key dashboard](https://www.fast2sms.com/app/settings/api-key) and the approved DLT Manager entry. Enter credentials at the prompts only.

```sh
cd heltron-india-3d
vercel whoami
python3 scripts/commerce/setup-credentials.py vercel --dry-run
python3 scripts/commerce/setup-credentials.py local vercel
npm run dev:sms
```

For a workflow that needs real delivery, check `gh auth status` and use `python3 scripts/commerce/setup-credentials.py local vercel github` in place of the setup command above. This targets Actions secrets on `YTxFSGAMERz/heltron-india`. Simulated tests need no provider credentials. Keep the production MFA key in Vercel. Local phone testing generates its own temporary key and uses Firebase emulators.

Never prefix these values with NEXT_PUBLIC or commit them. The server intentionally returns the Turnstile site key to the account form; keep the Fast2SMS API key and Turnstile secret out of browser code, URLs, logs and screenshots. Never enable request-body tracing on the verification or provider endpoints.

1. With the local Firestore emulator running, use `npm run test:sms` for a mock-only integration test. It never contacts a carrier.
2. For a real, potentially billable development test, set the four variables in the nested app's ignored `.env.local`. Run `npm run dev:sms`. Open [the local account](http://127.0.0.1:3222/account). Request one SMS and enter it in the form. Confirm access to order history, sign out and check the delivery report. The terminal-only command below never sends SMS.
3. For Vercel production, set all three Fast2SMS variables, both Turnstile variables and the release settings below, then redeploy. GET /api/credentials should report `sms: true` and an attestation site key. These fields only check configuration. Verify a controlled handset before public launch. Check account funding, sender authorization and spending alerts. No SMS is sent to an alternate provider on failure.
4. SMS accounts use their own identity and one possession factor. Previously registered password accounts remain available through the alternate sign-in button. Do not infer ownership from a matching number.

### Signing in during checkout

Customers can choose **Sign in or join** before saving a draft when a verification channel is available. The account page accepts only the fixed checkout destination and returns customers to their basket after verification. They can also return without signing in. Previously saved guest orders still require an ownership review to link them.

Run `npm run qa:checkout-account` with the local Firestore emulator running and the Next development server stopped. This starts a local Next server on port 3226, intercepts Fast2SMS delivery in memory and uses a temporary key. It verifies the checkout round trip, delivery PIN and exchange preferences, order history, and denial of access after sign-out. Repeat with `HELTRON_ENGINE=webkit` or `HELTRON_ENGINE=firefox`. This test does not confirm carrier delivery.

## Local server-generated phone codes

From the nested app run `npm run dev:otp` and open [the local account page](http://127.0.0.1:3220/account). Use a synthetic ten-digit Indian mobile number. Select Generate code, then enter the six digits from the server terminal line marked `[Heltron local OTP]`. No SMS or WhatsApp messages are sent. The first successful verification creates an emulator customer. Later sign-ins during the same run reuse it. A new server run uses a fresh local key.

The development switch requires Next development mode, the isolated emulator project, a loopback host and no Vercel environment. The local code uses the same five-minute expiry, single-use transaction, cooldown and retry limits as delivered codes. It verifies development flow only and cannot establish phone ownership. Keep the terminal private. Never publish development logs.

## Build runtime

The [package manifest](../package.json) supports Node 24 starting at 24.12.0 and Node 26.x. Use `nvm use` for the pinned local setup or Node 26.x to match Vercel. The [Vercel commands](../vercel.json) use the committed lockfile and include the development packages required for compilation. They unset `npm_config_cache_dir` and `NPM_CONFIG_CACHE_DIR` before npm starts. The supported `npm_config_cache` setting still applies.

After updating a dependency, run `npm install-scripts ls` with npm 11.21.3 or npm 12. Inspect changes to each hook before approving a new version. The existing approvals apply only to the reviewed Firebase utility, esbuild and protobufjs versions.

## Read-only Vercel preview

A preview can run without live Firebase access. Set NEXT_PUBLIC_HELTRON_READ_ONLY=true for the preview build and runtime and leave HELTRON_ENV unset. The static catalogue remains browsable. Staff and customer logins, submissions and order creation stay disabled. Local emulator credentials do not work on Vercel. Remove the preview flag and rebuild for a fully configured staging environment. Verify real Firebase Admin token verification on that runtime before a production release.

## Existing Firebase project and staged release

The existing project is `heltron-india-prod`. Its default database has 15 ready composite indexes. The production rules and indexes are in [ops/firebase-transition](../ops/firebase-transition); its rules must remain identical to the final [deny-all rules](../firestore.rules). Deploy them before enabling commerce and confirm that anonymous, authenticated and admin-claim browser clients cannot read or write any root or nested collection. The public catalogue and all intake are served by Next.js, while trusted server writes use the isolated commerce namespace below. Do not redeploy the retired parent application or restore its direct browser Firestore writers. Treat all legacy root records as untrusted. The previous order rules permitted public reads and anonymous creates. Review available historical access logs and document the exposure assessment.

Hosted commerce collections sit under `heltronCommerce/v1/`. The emulator uses root collections for isolated fixtures. Existing root records have no automatic mapping into this namespace. TTL policies, production phone sign-in and uploads remain off. Keep staff access disabled until the owner authorizes enrolment.

### Customer release build

If a Git deployment returns HTTP 503 for `/api/session` or a bundled catalogue, check Vercel Production configuration separately from SMS delivery. The setup utility and staging command use the same [non-secret settings](../scripts/commerce/production-runtime.json).

```sh
python3 scripts/commerce/setup-credentials.py vercel --dry-run
python3 scripts/commerce/setup-credentials.py vercel --runtime-only
```

The first command only inspects names. The second adds missing runtime settings for future builds, preserves existing values, and never prompts for a messaging key. Check any conflicting values in the Vercel dashboard. The current deployment remains unchanged until a new release is deployed. Keep the staff dashboard closed and verify the guest order queue has an operator before enabling public intake.

Run `HELTRON_URL=http://127.0.0.1:3217 npm run qa:outage` against the local demo. It simulates an unavailable account backend, staff access denial and checkout interruptions. The purchase test separately drops a real emulator response after a successful write and checks that retrying returns the original reference.

Run `node scripts/commerce/stage.mjs` from the nested app to check the linked project and upload inventory. Run `npm run stage:commerce` to package the current working copies of tracked source, public assets and runtime configuration in a fresh local folder and deploy without assigning the public domain. The command excludes local secrets and tests. It does not reuse the old `.work/commerce-deploy` snapshot. New application paths must be reviewed and tracked before packaging. The script uses the local Vercel project link and the existing Vercel production variables. Run `npm run check:release -- <deployment-url>` with the exact URL printed by Vercel, then `npm run check:release` for the public alias. These read-only checks exit unsuccessfully for a bundled catalogue, a session backend outage, unexpected staff access behaviour, a missing account page or incomplete SMS and abuse-check configuration. A successful result cannot confirm delivery or a real order.

For phone UX checks, run `HELTRON_URL=http://127.0.0.1:3222 npm run qa:phone` against the local SMS development server. The browser fixture intercepts credential requests and exercises number correction, offline retry, expiry, keyboard navigation, zoom and reduced motion. Set `HELTRON_ENGINE` to `firefox` or `webkit` for the other engines. Use `npm run test:sms` to check the server and emulator separately. Unexpired browser-bound challenges remain valid when another browser requests or verifies a code; credential-version changes still invalidate stale registration or recovery challenges.

The latest protected deployment uses `--prod --skip-domain`. The earlier read-only preview and the retired authenticator prototype must stay out of the public alias. The Vercel production identity now has Firestore data read/write access to the default database through the heltron-vercel pool and website provider. The web app separates new collections from legacy intake with the prefix above. Staff endpoints remain disabled. SMS sign-in appears when the deployment has complete Fast2SMS and Turnstile configuration. Until then the guest path remains available.

Set `NEXT_PUBLIC_HELTRON_ACCOUNTS=true` and `NEXT_PUBLIC_HELTRON_FILES_DISABLED=true` for both build and runtime. Leave `NEXT_PUBLIC_HELTRON_READ_ONLY` and `HELTRON_WRITES_PAUSED` unset. The production runtime requires `HELTRON_FIREBASE_WIF=true`, `HELTRON_ENV=production`, `HELTRON_ORIGIN=https://heltron-india.vercel.app` and `HELTRON_APPROVED_PROJECT`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID` and `FIREBASE_ADMIN_PROJECT_ID` set to the existing project ID. The exact deployment URL is also accepted for same-origin protected testing. Retain the existing sensitive `HELTRON_MFA_KEY`. Changing it without migrating account identifiers will disconnect customers from their accounts. The build flags for the protected release were supplied per deployment. Carry them into future releases. Never promote a build lacking these settings.

- For email, configure a sending-only `RESEND_API_KEY` and `HELTRON_OTP_FROM` containing one plain email address on a verified domain.
- For WhatsApp, configure a sensitive `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_AUTH_TEMPLATE` and `WHATSAPP_TEMPLATE_LANGUAGE`. The template must be approved for authentication and accept one numeric code in its body and copy-code button. Check provider pricing before enabling traffic.
- Enable at least one channel and redeploy. GET /api/credentials returns configuration flags only. Complete signup, sign-out, sign-in and recovery with a controlled real inbox or number before public launch. Each channel identifies a separate account. Never merge orders on contact matches alone.
- The server uses a random six-digit code, a keyed verifier and a browser-bound challenge. It enforces expiry after five minutes, five verification attempts, a one-minute contact cooldown and an eight-send browser window. Production SMS also requires server-verified Turnstile attestation and enforces atomic hourly and daily provider ceilings. Passwords use scrypt with a unique salt. A separate one-time recovery key plus a new code resets the password and revokes old sessions. The browser receives the recovery key once after signup or recovery. Never log request bodies or cookies. Email verification alone does not provide phishing-resistant MFA.
- With local demo emulator variables exported, run `node --import tsx scripts/commerce/customer-mfa.mjs`. Both providers are mocked in memory. The Vercel firewall applies a separate per-IP cap of 120 requests per minute on /api/. Alert on rate-limit and provider-budget exhaustion, message volume, delivery failures and database usage. Configure TTL or an approved cleanup job for expired challenges, sessions and rate limits. Expiry checks run on every use even without TTL.

## Release controls

| Area | Required setup |
| --- | --- |
| Vercel | Set the root to heltron-india-3d and use Node 26.x. The [build settings](../vercel.json) apply to Git builds and staged uploads. Separate preview and production settings. Restrict previews. Check the canonical www domain and redirect to one HTTPS origin. |
| Firebase | Use separate projects. Set HELTRON_ENV to staging or production, HELTRON_ORIGIN to the exact origin without a trailing slash, HELTRON_APPROVED_PROJECT and FIREBASE_ADMIN_PROJECT_ID to this environment’s ID, HELTRON_PRODUCTION_PROJECT to the production ID and FIREBASE_BUCKET to its actual project bucket. Remove all emulator settings. |
| Identity | Keep the current federated runtime keyless. The separate Firebase Admin credential path is for future staff and storage integration. Configure NEXT_PUBLIC_FIREBASE_PROJECT_ID, NEXT_PUBLIC_FIREBASE_API_KEY, NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN and NEXT_PUBLIC_FIREBASE_APP_ID before building. Never ship server secrets in public variables. |
| Access | Install firestore.rules, storage.rules and firestore.indexes.json. Verify indexes and expiry policies before enabling writes. All browser access goes through the server. Enable phone sign-in, approved domains, SMS budgets and staff email verification with TOTP. Enrol the first owner out of band and provision heltronCommerce/v1/staff/{uid} with matching id, name, roles [owner], active true and version 1. Check revocation with two browsers. |
| Uploads | Provide a dedicated worker with updated ClamAV definitions and restricted bucket access. Run `npx tsx scripts/commerce/scan-files.ts` at least every five minutes on that worker. The worker reclaims expired unattached uploads before publishing its health heartbeat and scans only files already attached to a case. Intake fails closed when that heartbeat is stale or the global 40-file/120 MiB queue, five-file browser budget or five-file case reservation is full. Monitor scan age, deletion failure and queue capacity. Verify an expired unattached, a rejected and a clean attached sample before opening document intake. |
| Operations | Approve contacts, locations, jobs, product imagery, SKUs, warranty terms, prices, coupons, exchange basis, taxes, installation, stock counts and COD coverage. Reconcile the static nine-product catalogue with admin revisions and the separately managed homepage. Publish reviewed policies before accepting real requests. Assign queue owners and a backup. |
| Monitoring | Alert on save failures, denied access spikes, stale tasks, unresolved receipts, overdue reservations and scan failures. Limit logs to trace IDs and categories. Validate privacy, retention, incident response and cost limits. Review content security policy against the actual Auth and site domains before enforcing. |

### Cutover and recovery

- `scripts/commerce/rehearsal.mjs` uses synthetic normalized rows in an isolated collection. It proves idempotency and snapshot recovery for the fixture. It does not convert a live legacy database. Reconcile a controlled export separately, including duplicate references, timestamps, historical prices, serials, verified receipts and stock counts. Never infer ownership from phone matches. Back up private objects and test restoration with an isolated project.
- Set HELTRON_WRITES_PAUSED=true and redeploy to pause commerce mutations while preserving sign-in and reads. Keep one active writer. Record the deployment, rules, index status and last source revision. Verify private access, the saved draft flow, coverage, service, compatibility and landing page before enabling orders.
- If a release fails, pause writes, restore the last compatible deployment and reconcile the intervening event log. Use publication history for erroneous content. Avoid overwriting newer purchases with an old snapshot. Recheck guest revocation and processed receipts before reopening.
- Short-lived request keys, guest access records and rate limits have expiry fields. Approve separate schedules for business records, recruitment data, attachments, audit evidence and backups. Include subcollections and related objects in any removal procedure. There is no automatic purge of business records in this build.
