# Heltron v2 delivery record

## Return trip and responsive stage

The [local build](http://127.0.0.1:3100/#battery-match) passed [133 checks](../artifacts/return/report.md#verification). In the [side-by-side recording](../artifacts/return/comparison.mp4), the same 15 upward wheel inputs leave the original at Cutaway and return the update to the house. The [interactive review](../artifacts/return/review.html) shows each checkpoint at desktop and phone sizes with WebGL on and off.

After 50 model changes per trial, the combined median memory footprint of Chrome, the renderer and the GPU process fell by 17.55 MiB on the RTX 3050 and 25.00 MiB on the Radeon 660M over four fresh pairs each. The updated scene retained 6.63 MiB of decoded images after visiting every model, down from 20.52 MiB. The standard Lighthouse runs passed. One of five extra desktop starts recorded 195 ms of blocking time against the 150 ms target. The four Android emulation runs hit 60 of 60 return stops across 16 rotations. Physical phone checks remain open.

- [x] Reproduce the missed checkpoints when returning from the report. Track the destination across deliberate wheel gestures, group momentum and reverse from the live position. Verify full travel with fifteen successive inputs, small swipes, keyboard shortcuts and quick reversals.
- [x] Separate initial deferred layout from native scrolling. Keep native search positions. Share orientation, viewport sizing and checkpoint rounding between the responsive presentation and the camera.
- [x] Retain linked materials for the reverse comparisons, retire exterior-only storage past the room and use the sampled channel for occlusion. Retain compressed image sources for re-entry and context restoration. Check that idle release drops geometry and texture counts while preserving linked programs.
- [x] Fit the planner and report on short portrait and landscape screens. Verify saved replacement households and the no-WebGL layout across 31 sizes. Check 70 sizes with first-system, replacement, power, section, part and report views.
- [x] Preserve the current scene across thirty size changes and minimize drawing-buffer reallocations during browser toolbar movement.
- [x] Keep the same active finger when browser bars change the track or the device rotates. Verify 22 gesture and resize combinations on each of the RTX, Radeon and pre-rendered paths. Keep explicit touch cancellation, touch zoom and native scrolling available.
- [x] Test a firm impulse followed by sustained lighter scrolling. Verify forward, reverse, coalesced and inertial input. Capture all 16 return stops individually on desktop and phone, with and without WebGL.
- [x] Share compatible finishes and dispose the single-use glass capture materials. Check fixed-time images and the linked shader count. Preserve the ambient fan, foliage, contact shadows and glass movement.
- [x] Start the three-crop exterior film before hydration. Check the portrait and landscape handoff, blocked playback, failed video and persistent planner state.
- [x] Retire the large Cutaway textures on exit and reuse a single compressed pair for short return trips. Check shell stability through a full sweep.
- [x] Test eight round trips with a 2 GB device-memory hint on both graphics adapters and repeat with WebGL unavailable. Verify stable resource counts per orientation and compressed source expiry.
- [x] Verify six returns from Warranty on each renderer. Release previous HTML stages, responsive media queries and the full-size drawing buffer while off the homepage.
- [x] Limit simultaneous surface compilation and group compatible house finishes. Check the image output and return path on both GPUs and the software renderer.
- [ ] Confirm sustained scrolling during real mobile address bar changes and thermal throttling on a physical handset.

[Local preview](http://127.0.0.1:3100/) · [Measurements and limitations](../artifacts/return/report.md) · [Repeat the browser checks](../docs/after-dusk.md#one-gesture-per-shot)

## Directional scrolling and animated stops

The latest interaction choice takes precedence over the previous rule for settling only in gaps. Use the [preview](http://127.0.0.1:3100/), [real browser recording](../artifacts/checkpoints/one-scroll.mp4) and [desktop frames](../artifacts/checkpoints/nvidia-desktop/contact.jpg).

- [x] Map the seven chapters onto 16 repeatable stops. Test every stop down and back with a single one-pixel wheel movement each time.
- [x] Keep the document native. Group trackpad deltas and accommodate asynchronous compositor events on a loaded browser. Check an immediate reversal, a large burst, Home, End and PageDown.
- [x] Move the camera and light while the visitor waits. Keep the route, fan, inspection scan and cell animation active. Protect a manual measurement and the optical targets from unwanted camera drift.
- [x] Render and decode 95 fallback clips, including each fixture route and all four tubular models. Reuse the original calculated section frames. Load by scene.
- [x] Verify the production build, pinned dependencies, domain tests, all seven GLBs and 380 published Cutaway frames. Run Lighthouse and the accessibility checks against the production preview.
- [ ] Verify frame pacing and power consumption on a physical mid-range Android handset.

See [the reproduction instructions](../docs/after-dusk.md#one-gesture-per-shot) and [handoff](../artifacts/checkpoints/handoff.md) for evidence and limitations.

## Previous local release · Seamless scrolling and instant animation

Use [localhost](http://127.0.0.1:3100/), the [hands-free opening](../artifacts/seamless/nvidia/opening.mp4) and the [walkthrough](../artifacts/seamless/preview.mp4). The [report](../artifacts/seamless/handoff.md) covers timings, caveats and [changed paths](../artifacts/seamless/changes.json).

- [x] Restore the lockfile installation before edits, preserve the original code and confirm all 32 protected file digests.
- [x] Remove the bottom bar, audio, preferences, floating quote and reserved height. Keep the three requested WhatsApp links.
- [x] Start the exterior and stagger the headline before live graphics load. Test a fresh page with no input and verify the animated image path with video playback denied.
- [x] Keep headings readable and settle only incomplete compositions. Check both directions at 779 positions per direction on each of Radeon, NVIDIA and the rendered fallback. No empty, missing, obscured or overflowing panels were detected.
- [x] Preserve free wire, Cutaway and exploded controls, direct picks, saved households, keyboard alternatives, zoom and native touch. Verify constrained and landscape cases.
- [x] Check the seven GLBs and all 380 Blender exposures. Revisit evicted assets twice per profile and confirm identical warm allocations on the same canvas.
- [x] Run the production build, types, lint, domain and route checks, accessibility, 276 motion captures and Lighthouse. The isolated run met all budgets. Repeated cold starts showed timing variation, recorded in the report.
- [ ] Confirm touch smoothness, battery draw and thermal throttling on a physical mid-range Android handset. Host GPU results and Chromium emulation do not establish phone frame rates.

## Earlier release history

The following entries describe previous production previews. Audio and graphics selectors were removed in the current local release. Earlier artifact paths may require the original local archive.

The seven-act homepage is implemented and locally verified. [Open the local preview](http://127.0.0.1:3100/) or [review the visual summary](../artifacts/HIGHLIGHTS.jpg). The [handoff](../artifacts/HANDOFF.md) links the measurements, uncertainties and full file inventory.

| Milestone | Status | Acceptance evidence |
|---|---|---|
| M0 · Dual audit and safe scaffold | Passed | The [preservation manifest](../artifacts/audit/changes.json) accounts for all 440 originals. Parent remains on `codex/heltron-nexus`. 27 pages and five API contracts retained. |
| M1 · Dusk residence and flagship | Passed | Connected entrance, lamp, fan, TV, router, laptop and inverter, 505 × 190 × 412 mm HTB-150TT and seven independently movable groups. [Cycles proofs](../artifacts/blender/assemblies.jpg) |
| M2 · Companion models | Passed | All seven models in the [GPU set](../artifacts/audit/gpu/models.json), [WebP set](../artifacts/audit/models.json) and [preview encoding](../artifacts/audit/ktx/models.json) passed. [Repacking](../artifacts/audit/gpu/rebuild.json) checks the shipped files. |
| M3 · Native journey and sizing | Passed | 208 W gives 4 h 43 min. All five circuits, native navigation, buyer types, saved choices and the quote tested. [Room and lab](../artifacts/audit/mechanisms/desktop-contact.jpg) |
| M4 · Optics, controls and audio | Passed | Studio, X-ray, solid section, thermal, orbit, ion direction, sound opt-in, lens cycle, balancing, context restoration. [Mobile controls](../artifacts/audit/mechanisms/touch-contact.jpg) |
| M5 · Report and local QA | Passed locally | 92 views each on NVIDIA, Radeon and SwiftShader, 114 continuity samples, 200 general and 162 power-state fallback checks, 16 accessibility views and two simulated [Lighthouse runs](../artifacts/performance/summary.json). [Acceptance data](../artifacts/audit/acceptance.json) |

## Direct interaction follow-up

- [x] Replaced in-scene pins with direct selection, keyboard alternatives, camera movement and material reactions. Retained the physical models, desktop timeline and mobile controls.
- [x] Confirmed a 400 ms mains cut and automatic takeover using the planner’s simulation control. Replay remains a separate action. Both physical inverter switches now control output directly.
- [x] Tested every layer, idle and focused labels, free orbit, rapid switching, the 8 px return threshold and both extremes of manual separation. [Interaction results](../artifacts/direct/results.json)
- [x] Verified canvas resizing in the draw pass against a live browser recording. [Walkthrough](../artifacts/direct/playthrough.mp4)

## Power control and pacing follow-up

- [x] Reproduced the 858 × 601 browser comment with 228 W on backup. The power symbol now turns the inverter off and back on independently of the 400 ms demonstration. A fresh visit starts powered. The plan and quote survive. [On, off and restored](../artifacts/direct/switch-scroll/switch-contact.jpg)
- [x] Verified 120 CSS pixels of native wheel travel in all seven chapters. At the reported viewport each step advances 0.83% of the journey. The camera moves even with system animations disabled. **System** and **Still** remain available. [Wheel and power checks](../artifacts/direct/switch-scroll/results.json)
- [x] Measured the first approach with two fresh Chromium processes at 858 × 601. During the power control pass the largest frame interval fell from 233.4 to 33.5 ms on the short route and from 200.1 to 33.5 ms through the house. The [entrance test](../artifacts/direct/entry-timing.json) records current click and wheel timings. [Before](../artifacts/direct/first-approach-before.json) · [After](../artifacts/direct/first-approach.json)
- [x] Verified local production build `b37K1x0L1E5HXUUOUC114`. All three renderers passed across desktop, phone and reduced-motion profiles, including mouse, touch and WebGL restoration. Native keyboard and find-in-page checks passed. The [layout audit](../artifacts/audit/layout.json) covered six inverter states at 27 screen sizes. [Switch recording](../artifacts/direct/switch.mp4) · [Verification log](../artifacts/audit/verification.txt)

## Planner and circuit follow-up

- [x] Reproduced the Home camera hold and the 228 W setup at 609 × 509. The [same 1,080 CSS pixels](../artifacts/direct/current/comparison.json) now move the camera 70.2 cm through the room. The previous view moved 3.9 mm. The planner stayed fixed.
- [x] Checked all five [visible downlights](../artifacts/direct/current/ceiling.jpg) at 20% scroll on three screen sizes. Every pick followed its own wire. The planner stayed at 228 W.
- [x] Verified 51 [rapid jumps](../artifacts/direct/current/jumps.json) from the wiring into the inspection section and back. The early version peaked at 111 calls. The graphics release used at most 89.
- [x] Give the fan, floor lamp, TV, Wi-Fi router, laptop and each recessed light a direct pick and trace. Preserve counts and turn on an unselected device at one unit.
- [x] Put the personalized WhatsApp quote first. Keep the blackout, replay and inverter key independent. Check the 437 W replacement draft and intercept its destination locally.
- [x] Link Studio, X-ray, Cutaway and Thermal to native positions in both directions. Preserve manual tabs, slider control and explicit Still mode.
- [x] Verified the release build with [device and wheel checks](../scripts/qa/current.mjs), [first-scroll timings](../artifacts/direct/current/timing.json), the three rendering paths and a [compact recording](../artifacts/direct/current.mp4).
- [x] Confirmed the RTX 3050 renderer and NVENC in the [NVIDIA walkthrough](../artifacts/direct/nvidia/current.mp4). [The assembly comparison](../artifacts/audit/assembly-comparison.png) shows 80 of 80 consistent returns to Anatomy on the RTX. The Radeon also passed all 80.
- [x] Checked native multisampling separately in the [emulated Android browser](../artifacts/audit/android-path/contact.jpg). A touch test waited for the 273 W laptop load and the 200 Ah model before following the wire on both desktop and mobile.

## Graphics and memory follow-up

This section and the next record benchmarks from the earlier builds. For the current adapter coverage and figures, see the [release report](../artifacts/HANDOFF.md) and [fixed-camera checks](#fixed-camera-cutaway-follow-up).

- [x] Rebuilt the lounge lighting, glass, cushions, floor, fixtures and exterior. Preserved the previous proofs, home, arrival images and handoff under [the graphics archive](../_legacy-backup/graphics/).
- [x] Reused one tube across all 17 circuits. Verified [the sampled geometry](../artifacts/audit/circuit-buffers.json). Introduced high-detail compressed decals, GPU timing, partial redraws, idle refinement and a contact shadow that follows the cut.
- [x] Compared the local production build to the [control](../artifacts/graphics/index.html) at 609 × 509, 1440 × 900 and 390 × 844 on the RTX 3050 and Radeon 660M. Across 36 fresh browser sessions, the upgrade reduced renderer PSS by 9.35–11.47% and tracked WebGL allocations by 55.75–58.27% on return to the lounge. The [long visits](../artifacts/graphics/memory/) with 50 swaps per adapter and build passed after accounting for idle shader preparation.
- [x] Kept the power-saver samples and [measured scroll separately at 60 Hz](../artifacts/graphics/scroll/independent-refresh/). The compact room sweep rose from 47.8 to 59.8 frames/s on the RTX and from 51.8 to 59.8 on the Radeon. The latter reached 51.8 at 1440 × 900.
- [x] Verified recovery after a lost context, an absent decoder, repeated selections, navigation and idle periods. The [acceptance results](../artifacts/audit/acceptance.json) cover RTX, Radeon and SwiftShader, including 384 frames sampled for edge stability across the two GPUs. Reviewed the [seven-chapter recording](../artifacts/graphics/tour/review.mp4), which returns to the same powered 273 W room.

## Cutaway pacing follow-up

- [x] Reproduced the two 1190 × 509 pointer positions on the [original HTB-100TT](../artifacts/cutaway/before/results.json). Reserve an additional 960 px only for Cutaway and preserve each other chapter’s native distance.
- [x] [Compared identical wheel gestures](../artifacts/cutaway/comparison.mp4) in both directions. The new scan advances about five percentage points per 120 px instead of fifteen at this size. The new first planes measured 21.50% and 78.49% when entering from opposite sides.
- [x] [Repeated the 42% example](../artifacts/cutaway/window/results.json) on the ordinary preview with a saved 437 W replacement load. Tested the model, slider, drag to 75%, a manual hold and return to the 50% midpoint.
- [x] Kept focus while handing the readout from automatic scanning to manual input. Checked the [RTX 3050 results](../artifacts/cutaway/nvidia/results.json) at desktop and mobile sizes, the full keyboard range, vertical swipes and Still mode.
- [x] Repeated both targets on the [Radeon 660M](../artifacts/cutaway/host/results.json). Both adapters gave the same 4.90 percentage points of section movement per 120 px. [All 17 anchor offsets](../artifacts/cutaway/results.json) matched the inserted distance.

## Fixed-camera Cutaway follow-up

- [x] Preserve the home-first opening, all earlier work, the 960 px scan extension, HTML range, keyboard handoff, tabs and original clipping plane. Archive the working reference under `.work/pre-sequence/`.
- [x] Render 95 depths for each of four sizes in Cycles on the RTX 3050. Verify [all 12 delivery files](../artifacts/sections/validation.json) in forward, reverse and random order and inspect each companion Meshopt GLB. Keep the exterior fixed.
- [x] Verify all three display sizes, the depth slider, free orbit, projection, reset, missing files, model replacement with pending requests, loss and restoration of context and resource counts over four visits. On this build [Radeon](../artifacts/sections/host/results.json) and [SwiftShader](../artifacts/sections/software/results.json) each passed 13 scenarios.
- [x] Check the [silent film without WebGL](../artifacts/sections/no-webgl/results.json), both orientations, keyboard seeking, still motion and the 42% example in the [ordinary local build](../artifacts/cutaway/window/results.json).
- [x] Review the [same wheel inputs](../artifacts/sections/comparison.mp4) on the older and newer builds. Verify [tube alignment](../artifacts/sections/tube-alignment.json) and the [offline viewer](../artifacts/sections/inspect.html) with the same 380 exposures used for [transparent PNG export](../artifacts/sections/exports.json).
- [x] [Measure first entry](../artifacts/sections/priming.json), resolve the extra shader compilation and compare both [desktop upload paths](../artifacts/sections/upload.json) at the same three depths. The current [software and hardware sweeps](../artifacts/sections/results.json) show zero changed lid pixels and exact reverse travel.
- [x] Verified local production build `NWDNjV_PfWpH3UMYf_gR4` on the Radeon 660M and SwiftShader. The [verification log](../artifacts/audit/verification.txt) records 76 passed checks and separates the unavailable RTX runs. Both renderers passed 92 scroll views and the interaction checks. [Lighthouse](../artifacts/performance/summary.json) scored 100 for desktop performance and 99 for simulated mobile. Both scored 100 for accessibility and SEO.

## External release checks

- Repeat the discrete GPU pass when the driver is available again. The [earlier RTX pass](../artifacts/sections/preflight/index.json) covered these same frame files before the final shader and upload changes. The adapter did not recover after suspend.
- The target phone is a Galaxy A54 5G running Chrome at 60 Hz with battery saver off. Physical testing remains open. A desktop viewport emulation cannot establish sustained 60 FPS or thermal behaviour on that device.
- Confirm the ten business and technical records in [the handoff](../artifacts/HANDOFF.md) before promoting the studies as products, promising runtimes or publishing a showroom pin.
- Production deployment, live WhatsApp sends, account changes and updates to the parent repository are outside the local release.
