import type { Entry } from "./server/catalogue";
const copy = {
  "warranty-policy": {
    title: "Warranty policy",
    summary: "Find the terms for a model, register each unit and request a review if something changes.",
    body: `## Which terms apply

The terms issued with your unit and proof of purchase identify the applicable coverage. Save your invoice and model label. The current catalogue below is for new enquiries. An update to that list does not rewrite an earlier purchase.

## Coverage and exclusions

Coverage depends on the model and the cause of the fault. A replacement period and a pro-rata period provide different benefits. In a pro-rata period you may need to contribute to a replacement. For a rooftop package, a panel performance term does not describe the warranty for every component.

Ask Heltron to check the written exclusions for your unit, including the treatment of accidental damage, incompatible equipment or unauthorised repairs. Registration alone is not an approval or a rejection of a claim.

## Register or claim

Use Support to supply the model, purchase date and serial numbers with an order reference or dealer invoice. Keep the reference we return. We may ask for additional evidence to verify each unit.

To report a fault on a verified unit, open My warranties and choose Make a claim. For help without an account, contact the service team with the reference. We will explain the assessment and next step.`,
  },
  "cancellation-and-returns": {
    title: "Cancellations & returns",
    summary:
      "Use your private order page to request a change and keep the same reference throughout the review.",
    body: `## Before dispatch

Open your order and ask to cancel. Include the reason and anything the team should check. If you cannot open tracking, call Heltron or use Contact us with your reference. We will check the current fulfilment stage and explain the decision.

## After dispatch

Request a return or report a service issue. Tell us which units are affected, when they arrived and whether the product was damaged, incomplete or different from the confirmed order. Keep the invoice, product labels and any relevant photos.

Heltron reviews the applicable terms, timing, condition and reason. Wait for agreed collection instructions. A pickup request, receipt of the goods and the inspection decision are separate steps.

## Resolution and refunds

The team will confirm any repair, replacement, pickup charges or refund that applies. An approved refund still needs to be sent and reconciled. Ask for the amount, expected timing and transfer reference. A request or an approval alone is not proof of a transfer.

## Questions or a disagreement

Contact Heltron with your order reference and the decision you want reviewed. Keep bank passwords, card details and one-time codes private.`,
  },
  "privacy-policy": {
    title: "Privacy policy",
    summary:
      "What Heltron collects through this website, how it supports your request and how to contact us about your records.",
    body: `## Orders and enquiries

We use selected models, quantities, delivery PIN, order details and contact information to review availability, prepare an offer, arrange payment and delivery, and handle support. We keep approval, service and payment references for follow-up and reconciliation. Do not supply card details, passwords, bank PINs or payment codes.

## Accounts, links and local storage

For account security, Heltron stores a contact identifier, a password hash and a recovery key hash in Google Firestore. Sessions expire after 24 hours. Before a production SMS request, Cloudflare Turnstile processes security-check and network information to detect automated abuse. When you request a sign-in code, our delivery provider processes your email address or mobile number for SMS or WhatsApp. Codes expire in five minutes. Signing in is optional for shopping. A private tracking link can open one order. Keep it private. Sign out on a shared device.

This browser can store your room plan, cart, shortlist and latest draft identifier. Essential cookies identify the browser and support sign-in and private tracking. Access to a draft from a shared browser can persist until you sign out or clear site data.

## Service, applications and subscriptions

Warranty and service teams may need serial numbers, proof of purchase, photos and service notes. Recruitment staff review job applications and résumés. We handle newsletter subscriptions separately from service communications. Use the unsubscribe form on the guides page to withdraw newsletter consent.

## Service providers and sharing

Vercel hosts this website. Firebase provides authentication, records and file storage. Cloudflare provides automated-abuse checks for production SMS requests. Authorised staff and service partners may receive details needed for your request. Opening WhatsApp takes you to a separate service with its own privacy terms. Review the prepared message before sending it.

## Retention and requests

Retention depends on the record, ongoing service, payment reconciliation and applicable recordkeeping obligations. Ask us about the period for a specific record. To request access, correction, deletion, consent withdrawal or help with a privacy concern, use the privacy enquiry form. We may need to verify identity before acting.`,
  },
  "terms-and-conditions": {
    title: "Terms & conditions",
    summary:
      "How a saved selection becomes an order, what Heltron checks and when payment can be arranged.",
    body: `## Estimates and orders

Amounts on the site are in Indian rupees. Product prices, sizing results and delivery indications are estimates. Saving a draft creates a reference. It does not confirm the order, guarantee stock, book a visit or take payment.

## Confirmation and approval

Heltron checks the models, quantities, delivery area, fit, available stock, installation and applicable charges. An exchange may require inspection. A rooftop project may require a survey. Bulk, fleet and custom requests can require a quotation.

Heltron must confirm every order. Review the latest version, scope, amount and validity period. If the offer changes, accept the current version explicitly through your private order page or a verified WhatsApp reply. Opening a link does not approve an offer. Contact Heltron before proceeding if anything differs.

## Payment and delivery

Payment is arranged with Heltron after confirmation and any required approval. Online checkout payments are unavailable. Cash on delivery is available only when recorded on your confirmed offer. Request a receipt. Never share a payment password, PIN or one-time code.

A proposed date is subject to scheduling. Check the confirmed destination and what installation includes. Record any missing or damaged items and contact the team with your reference.

## Exchange and aftercare

A provisional credit depends on the eligible unit and the inspection. A separate collection estimate cannot be applied a second time to the same battery. Refer to the terms supplied for your purchased model and the cancellation and return process.

## Resolving concerns

Contact Heltron with the order reference, offer version and the issue you would like reviewed. Keep the written response and relevant purchase documents.`,
  },
} as const;
export type PolicyId = keyof typeof copy;
export const policies: Entry[] = Object.entries(copy).map(([id, v]) => ({
  ...v,
  id,
  type: "policy",
  published: true,
  image: "",
  author: "Heltron India",
  link: "",
  topic: "",
  effective: "2026-12-23",
  version: 0,
  updatedAt: 0,
}));
