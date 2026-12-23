---
name: heltron-design
description: Use for changes to Heltron India's storefront, catalogue, checkout, editorial, customer, tracking or staff screens, including visual reviews, new components, forms, animations and mobile layouts.
---

Read [DESIGN.md](../../../DESIGN.md) from this nested application. Identify the customer's or staff member's task, the page family and the primary action. Review the neighbouring route and shared patterns in `src/commerce/ui` before editing. Read the nested project instructions. Keep the 3D homepage, its assets and its session behaviour intact.

1. Choose the guide's red showcase, white workspace and black technical treatments. Use the real wordmark, local fonts, components, CSS tokens and approved product data. Make copy-only changes in place. Document each new reusable pattern in the guide.
2. Implement the smallest complete interaction, including empty, pending, invalid, offline, successful and stale states where relevant. Check both anonymous and permitted roles. Preserve estimates, order references and manual verification. Product images and claims must match the catalogue. Keep secrets, session tokens and personal details out of public props and logs.
3. Exercise the primary task with the keyboard, reduced motion, zoom and a phone-sized viewport. Check 320, 390, 768, 1024 and 1440 CSS pixels. Check the failed action and retry. Confirm Back returns to the same plan. Use local demo Firebase emulators for writes. Never point test traffic at a live project.
4. Run the relevant checks in the guide and report the paths, device types, evidence and any untested conditions. Distinguish a simulated phone from a physical device. Leave launch approvals with Heltron.
