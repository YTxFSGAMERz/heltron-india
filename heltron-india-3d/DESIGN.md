# Heltron design guide

Heltron sells power equipment. Give visitors enough information to choose a compatible model, see the cost and reach someone who can confirm the order. Staff need to recognise a request, see what changed and take the next action safely. Use this guide together with [.agents/skills/heltron-design](.agents/skills/heltron-design/SKILL.md) for every subpage and staff view.

## Where the brand lives

The storefront opens at `/`. Keep the opt-in 3D experience on `/experience` independent. Never mount the shop header, floating chat, a second canvas, scroll manager or a fixed bottom toolbar there. Scope commerce styles under `.ht`. Keep the existing cart provider and the planner's saved-state reader. The customer should return from a product to their own room and load.

| Setting | Application | Review |
| --- | --- | --- |
| Signature red | Use #DF041A for one important action, the Heltron wordmark, selected controls and the rising sweep in the product photograph. Fill primary actions black on hover, keyboard focus and press. | White on red is 5.04 to 1. Keep normal-size labels white. |
| Working surface | Use white, black and neutral greys derived from them. Use #111 for type, #555 for secondary information and #F5F5F5 for grouping. Keep borders on inputs strong enough to distinguish them. | No blue, navy, green, yellow or gold accents, even in forms, WhatsApp, visited links, charts, warnings, autocompletion or focus rings. |
| Technical detail | Use black panels sparingly, with white text and neutral dividers. Use a large measurement beside its unit. | Ensure the smallest secondary text is legible. Avoid red body text on black. |
| Wordmark | Use the authentic transparent `/finder/heltron-wordmark.png` as an alpha mask in red on white or white on red and black. Keep the original proportions. Minimum width 88 px, typical 128 px. | Leave at least half the letter height clear on every side. Name the home link “Heltron India home”. Never redraw, stretch or shadow the letters. |

Use the supplied photographs at their natural proportions. The battery image can sit under a white and red arc drawn from the campaign banners. Keep casing, terminals and label visible. Never attach one model's rating plate to another model. Caption a family view or illustration honestly. No placeholder badges, fabricated installations, invented customer counts or unverified showroom pins. Keep the visual studies out of sales.

## Typography, spacing and responsive behaviour

- Use the local Barlow Condensed ExtraBold (800) for short, uppercase editorial and product display headings. Its SIL Open Font License ships beside the WOFF2. Aim for 40–64 px, with a compact line height around 1. Use larger lettering only for a short showcase that survives zoom. Keep long text and operational headings in Plus Jakarta Sans.
- Use Plus Jakarta Sans Variable 400–800 for everything the reader must scan, including controls, the rupee sign and prices. Use system sans-serif as fallback. Body and inputs start at 16 px with about 1.6 line spacing. Short labels may be 12–14 px. Section headings run 28–40 px. Use tabular figures in columns. Give unit symbols and model numbers their correct case. Format INR using the Indian digit grouping convention.
- Centre the working area at up to 1,280 px. Align a 4-column phone view, an 8-column tablet and a 12-column desktop on a 4 px rhythm. Begin with 16, 24 and 40 px outside gutters. Use 8–16 px for related controls, 24–32 px between groups and 40–72 px for section changes. Give editorial text a measure of about 65 characters.
- At 320 and 390 px, put a single labelled menu, the wordmark and cart on one line. Keep a full-width action in normal flow where space is narrow. At 768 px, stack the order summary when needed. At 1,024 and 1,440 px, use two balanced columns for a product or a form and its summary. Staff views may use a sidebar and a reading pane. Keep private information out of list previews.
- Keep horizontal scrolling local to labelled comparison and data tables. A phone user should see the label and first value together. Restore the previous list position when closing a record. Allow zoom, wrap model names, provide safe breaks for identifiers and retain visible keyboard focus below the header.

## Patterns to reuse

Find the implementation in [src/commerce/ui](src/commerce/ui) and the matching page in [src/app](src/app). Start with the reader's next decision. Do not use a grid of interchangeable panels for a story, an order or a long policy.

| Pattern | Use and example | Interaction and accessibility |
| --- | --- | --- |
| Header and breadcrumbs | Products, Solutions, Support and Company. The active trail might be Products / Batteries / HTB-150TT. | Provide a skip link and labelled menu buttons. Escape closes the open panel and restores focus. Include direct links to the calculator, store finder, account and cart. |
| Range showcase | A short statement, a real product and the next action, such as “Explore batteries”. | Keep the heading in HTML and make decorative curves silent. Preserve the key subject on phone crops. |
| Product and price | Show model, capacity, voltage, warranty and estimated price together. Explain exchange credit separately. | Give the photograph concise alt text. Label the estimate, payment timing and availability. Explain a missing or changed model before checkout. |
| Compare and filters | Compare up to three models by a common attribute. Use the same label order for each column. | Label inputs. Offer Clear and Apply on phones. Explain the limit before selection four. Keep filter state on return. Avoid comparing Ah directly with VA. |
| Specifications and diagrams | Present connections, battery count and ratings in a black technical section. | Use real headings and definition lists. Include a text equivalent for any diagram. Name the unit and assumptions behind an estimate. |
| Primary action | Use the shared 8 px corner radius and a red background with a white label, for example “Order on WhatsApp”. Add one restrained arrow or an appropriate icon. | Aim for at least 48 px high and 44 px targets. A visible two-tone ring survives all backgrounds. Keep the name and width stable while saving. |
| Other actions | Use an outlined button for “Call Heltron”, plain links for navigation and explicit wording for destructive actions. | Buttons cause changes. Links navigate. Describe disabled methods with “Coming soon”. A disabled control never collects credentials. |
| Fields and PIN checks | Use visible labels and one short hint, with the correct autocomplete and input mode. Offer manual review when a valid PIN is missing. | Link errors to fields, announce save errors, focus the first invalid field and preserve input on retry. Do not invent delivery times or cash eligibility. |
| Phone verification | Mask the mobile number except its last four digits. Keep one labelled numeric input for paste and autofill. | Use the server’s remaining validity and cooldown. Keep Resend and Change number visible, preserve input on failed requests, and announce expiry without reading out every second. |
| Order summary and timeline | Group items, credits, charges, offer version and balance. Show “Draft saved”, “Request received” and “Order confirmed” as distinct facts. | Print the reference and status. Never imply receipt of a message, payment or dispatch from a click. Require the exact changed version and amount for approval. |
| Status and feedback | Use an icon or shape with a short text label such as “Inspection needed”. Use direct labels on report values. | Use polite live status for success, an alert for errors, text alongside every colour and a retry that cannot double-submit. Keep focus inside a modal until it closes. |
| Interrupted checkout | Keep the estimate and selected quantities visible. Show model codes and a call action when save status is uncertain. | Retry the same selection with the original request key. Show a reference only after the server acknowledges it. |
| Staff list and details | Show reference, age, owner, next step and due time. Keep the selected task and principal action visible. | Use named columns, real buttons, a close or Back control and focus restoration. Keep notes after a conflict. Recheck permission and revision on the server. |
| Editorial and policies | Use short sections, useful anchor links, source dates and readable lists. Show a revision and effective date when approved. | One H1, ordered heading levels, keyboard-accessible contents and unclipped print output. Provide working enquiry and dispute paths. |

## Motion

Primary buttons sweep from red to black left to right in 360 ms and reverse on exit. Use the shared rules in `src/app/globals.css`. Outlined actions use the same corners and sweep. Put the compact menu to the left of the wordmark on every page. Keep icon buttons and selectors distinct.

The storefront hero slides background photos right to left while the product, copy and controls stay fixed. Pause offscreen and offer a pause button. Reduced motion keeps one still image and immediate button feedback.

Use 160–220 ms for colour changes, press feedback and a 3–4 px arrow shift. A photo may move slowly by 2–3% on hover. Settle drawers, panels and comparisons in 240–320 ms with a fast start and a gentle finish. Use opacity and transform. Leave primary content visible while JavaScript loads. Keep native scrolling. Respect reduced motion by removing movement and keeping text, pressed states and feedback immediate.

## Language and failure states

Use everyday Indian English. Write “Request a survey”, “Approve ₹10,499” and “We saved your draft”. Mention a service, payment or warranty only when the record supports it. Keep staff notes, exact addresses and phone numbers out of links and guest pages. Offer the next useful action for missing products, empty lists, offline saves, expired links, denied access and a newer offer. Avoid fake countdowns, scarcity or guarantees.

## Acceptance review

From this nested project use Node 24.12. Run `npm run lint`, `npm run test:domain`, `npm run assets:inspect` and `npm run build`. Use the local emulator workflow for writes. Run `npm run qa:routes` and the commerce browser checks against a loopback production preview. For the homepage boundary follow [AGENTS.md](AGENTS.md). Check these tasks on phones and desktops.

1. Start with a saved room, filter products, compare models, open one and return to the unchanged 3D plan.
2. Type a valid unlisted PIN, save a draft, simulate the loss of WhatsApp and request a callback. Confirm a failed save keeps the cart. Follow a revised offer as a guest.
3. Claim the task as staff, trigger a concurrent change, review the new total, confirm and check the stock and payment history.
4. Inspect the above at 320, 390, 768, 1,024 and 1,440 px, 200% text zoom, keyboard-only, reduced motion and under a slow connection. Review focus order, accessible names, screen reader announcements and contrast. Distinguish emulation from real devices in the handover.
