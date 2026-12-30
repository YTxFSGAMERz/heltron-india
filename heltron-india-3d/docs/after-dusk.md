# After Dusk development guide

Run commands inside `heltron-india-3d`. The parent owns the reference site and Git metadata. The [return and screen-fit results](../artifacts/return/report.md) and [file inventory](../artifacts/checkpoints/files.json) are generated evidence, excluded from deployment.

## Local preview

Use the Node version in `.nvmrc` (24.12.0). The release has its dependencies and compiled preview installed. On a clean checkout, install with `npm ci` using the committed lockfile. The public GLBs, AVIFs, fonts and fallback images are ready to serve. A visitor needs neither Blender nor an external account.

```sh
export NEXT_TELEMETRY_DISABLED=1
npm run lint
npm run test:domain
npm run assets:inspect
npm run qa:section-published
npm run build
npm start -- --hostname 127.0.0.1 --port 3100
```

[Launch the preview](http://127.0.0.1:3100/experience). Development uses `npm run dev`. Only run one Next server on the release output at a time. Use the production build for profiling.

## Explore it

Graphics selection is automatic. A compatible driver gets real-time WebGL. The stage starts at the display’s pixel density up to 1.75 and can drop to 1.25 during heavy work. A data saver, at most two reported cores or at most 2 GB of reported device memory selects lighter shading and a 1.1 cap. A CPU rasterizer or unavailable driver gets rendered views with direct appliance picks, a working simulator and distinct inspection angles. Only the visible stop loads.

A branded loading screen covers the first render. It releases the stage once fonts and a live frame or the matching fallback image are ready. The initial HTML contains the muted exterior loop. The browser can start the correct portrait, wide or cinema crop before hydration, then change it when the screen turns. If autoplay is denied, the matching animated WebP carries the motion. When the home is drawn the poster dissolves and the opening media element is released. The camera stays in the garden until someone enters or scrolls.

1. Move the mouse across the garden to see the view and glass reflections respond. Enter via the glass door, **Step inside**, or native scrolling. The keyboard skip link leads to the planner. The header, planner and report each offer a WhatsApp draft for the selected household.
2. Set appliance counts in the planner and compare the 75 W and 30 W fans. The initial room uses 208 W unless the browser has a saved household. Select **WhatsApp quote** to check a draft for the current choices. A replacement with an unknown inverter gets an example and a label-check request. There is no automatic send.
3. Use **View inverter** or go to [chapter three](http://127.0.0.1:3100/experience#pedestal). The inverter starts on every visit. Press the power symbol to switch off. The LCD, current trail and appliances go dark. Press again to resume the same load and supply. **Simulate power cut** runs a separate 400 ms outage and transfer to backup. Follow a powered appliance, then return to the room. Use **Replay blackout** to repeat the outage.
4. Select a physical appliance on mains or backup. The camera moves close. Selecting an appliance that is off adds one unit. Selecting a powered appliance keeps its quantity. The floor lamp and each recessed fitting have different paths on the shared Lights circuit. Scroll along the wire or use **Trace to battery**. Click the case or scroll to inspect it. Studio, X-ray, Cutaway and Thermal follow one another in either direction. Each tab jumps to that view’s native position. Drag the section slider to hold a depth until the next mode. Horizontal dragging or the arrow controls orbit the model. Vertical scrolling remains native.
5. In **Anatomy**, separate the layers by scrolling or using the slider. Hover a layer or focus its number to see the name. Click the part or press Enter to move closer. Orbit the detail. From a close-up, one scroll in either direction returns to the full assembly. Escape or selecting the same part also works. Switching parts directly keeps the assembly in view. The charge or discharge selection persists.
6. In the technology section, try the three lens states, lift the cover to see the cast straps, and switch from the 4S cells to the controller. The last section compares runtime estimates and opens a prefilled WhatsApp draft. Check its text without sending.

## One gesture per shot

[Open the final report in the local preview](http://127.0.0.1:3100/experience#battery-match). Pause for 13 seconds and scroll up once. The four-cell pack should enter immediately. Keep scrolling up one gesture at a time. The fifteenth reaches the house. Watch [the same 15 inputs on both versions](../artifacts/return/comparison.mp4) or compare the [desktop and phone recordings](../artifacts/return/review.html) and the [narrow, landscape and compact layouts](../artifacts/return/review.html#fit) offline. The player uses the neighbouring media files, so keep the folder together.

A small vertical wheel gesture or swipe moves one shot forward. Up goes back over the same path. The 16 destinations are the garden, glass doorway, evening planner, chosen appliance, conduit, inverter, Studio, X-ray, Cutaway, Thermal, exploded assembly, heritage, tall tubular, SMF, lithium and final home report. Waiting never advances a shot. Selecting a device or tab goes directly to its own spot on the same track.

[Checkpoint navigation](../src/components/finder/checkpoints.ts) observes real wheel and touch input with passive listeners. It groups trackpad impulses, ignores zoom and horizontal gestures and issues a native scroll to the adjacent anchor. The camera and text stay on that shot if momentum crosses a second boundary. Reversing direction changes the destination. The browser still handles PageDown, Home, End, scrollbar dragging and find-in-page. For those precise inputs the older short framing adjustment from [journey.ts](../src/components/finder/journey.ts) still applies between compositions.

When the next wheel gesture arrives before the previous one has landed, advance from that destination. A sustained wheel motion can continue through the route. A gentle continuous trackpad stroke can cross a stop once it reaches it. A fading tail stays on its first stop. Landscape screens at least 480 CSS pixels wide place the controls next to the scene. Narrow and portrait screens stack them. Rotating the phone preserves the current position, including the fixed 960 px depth scan.

The camera follows its own path and speed limits, including when the browser disables smooth scrolling. The OS reduced-motion preference instead uses direct changes with gentle object and lighting motion. The scene pauses on hidden tabs. Aiming at a physical switch, orbiting a model or dragging the section slider takes priority over the ambient motion.

The rendered version loads clips by scene and saved household. The 95 clips under `public/experience/motion` are alternate takes, including different circuits and products. Each uses the real scene and camera. Static exposures stay available when data saving is on or playback fails. The precision Cutaway still uses the original Blender section sequence. To rebuild clips locally, start the production preview and run `npm run assets:shots -- --nvidia` with Chrome and FFmpeg available. Set `SHOTS` to a regular expression to rebuild a subset.

Run the following from the project with the production preview running. The default checkpoint check disables WebGL. The GPU passes verify the same shots in both directions and sample motion during each hold.

```sh
npm run qa:return
npm run qa:return -- --nvidia
npm run qa:viewport
npm run qa:viewport -- --nvidia
npm run qa:viewport -- --frames
npm run qa:revisit
npm run qa:revisit -- --nvidia
npm run qa:revisit -- --frames
npm run qa:route-memory
npm run qa:route-memory -- --nvidia
npm run qa:route-memory -- --frames
npm run qa:checkpoints
npm run qa:checkpoints -- --mobile --throttle
npm run qa:checkpoints -- --hardware --mobile
npm run qa:checkpoints -- --nvidia
npm run qa:checkpoints -- --nvidia --reduce
npm run qa:checkpoints -- --nvidia --instant
npm run qa:reel -- --nvidia
npm run qa:reel -- --reverse --nvidia
npm run qa:reel -- --reverse --mobile --nvidia
```

The return-trip test waits at the report through its resource timeout, sends fifteen upward gestures, then checks sustained input, a strong first impulse followed by a softer stroke, delayed events and a decaying flick. It counts wheel deltas separately from native landing animations so the browser cannot advance its own destination. It compares the lounge and three batteries at a fixed animation time across two WebGL context resets. It also covers 30 rotations and resizes, two 36-step browser toolbar changes and both exits from an idle Anatomy view with a simulated 2 GB device-memory hint. The final touch test makes three upward moves from the report with overlapping and delayed swipes.

The viewport test sends 22 real browser touch sequences with portrait and landscape size changes. It covers moving browser controls on a fixed track, changing page height and rotating mid-swipe. Verify all three rendering paths. Each gesture should land on the adjacent checkpoint with the camera sized to its new container. The results are saved as `artifacts/return/swipes-*.json`. The frames run also delays the JavaScript bundles and checks the opening movie advances, follows six viewport changes and falls back to moving WebP when the browser cannot load MP4.

The revisit test repeats the full trip eight times in the same tab, alternating 390 × 844 and 844 × 390. Each return uses fifteen touch gestures. It checks allocation counts against the previous visit at the same aspect ratio. A short return reuses a single compressed Cutaway sequence and its matching orbit mesh. The test waits for the 60-second expiry and verifies the compressed copies are gone. The measurements are stored in `artifacts/return/repeat-*.json`. WebGL runs opt out of following system battery saver in the disposable test browser so its frame intervals can be compared with the desktop refresh rate. No user settings are changed.

The route test visits Warranty and returns six times. The test uses weak references to identify any retained homepage after garbage collection. It checks that the renderer shrinks its drawing buffer to 1 × 1 while off the homepage and restores its full resolution on the same canvas. Results are in `artifacts/return/navigation-*.json`. For manual profiling, avoid retaining DOM nodes in the browser console.

Run `node scripts/qa/idle-release.mjs --nvidia` to check that two idle cycles free textures and geometry without any model requests or shader relinking on re-entry. On a computer with a single GPU, omit `--nvidia`. The memory hint selects the constrained profile on the test computer. Use a physical phone for sustained device frame rate, browser chrome and thermal checks. See [measurements and limits](../artifacts/return/report.md).

Forward recordings and contact sheets live under `artifacts/checkpoints/`. Reverse recordings start on the report after a full idle interval and are saved in `artifacts/return/`. Each reverse recording has a matching `-journey.jpg` showing the 16 complete stops in order, sampled at the end of each hold. Use `npm run qa:reel -- --mobile --frames` to record the phone layout without WebGL.

## Cutaway pacing

Open [Cutaway at 50%](http://127.0.0.1:3100/experience#view-Cutaway). At 1190 × 509, moving the scrollbar down by 120 CSS pixels takes the section to 55%. Another 120 pixels takes it to 60%. From the midpoint, the same upward movements give 45% and 40%. A wheel gesture lands at the next inspection mode. A vertical touch drag sweeps the cut until you release it. Dragging the slider or using its arrow keys holds the chosen depth, from 3% through 97%, until you leave Cutaway. Returning to it resumes the automatic scan.

Only the automatic 21–79% scan gets 960 extra CSS pixels. The HTML anchors include that distance before hydration. The stage converts the physical offset back to the original story position. Keep the legacy rail tied to the original run so it still moves one pixel per pixel of vertical scrolling.

Run `npm run qa:cutaway` against the production preview. Add `-- --nvidia` for the RTX. The test uses both reported pointer positions, tracks the first plane when entering from either direction, moves the slider by keyboard, sends mobile touch events and checks Still mode. It writes screenshots and results under `artifacts/cutaway/`. The [browser test helpers](../scripts/qa/browser.mjs) distinguish a story position from an absolute scrollbar percentage. For a 50% screenshot use `goTo(page, 0.5, true)`. For a centered cut use the Cutaway tab or `goTo(page, 0.503)`.

## Fixed-camera Cutaway

The default **Stepped** view removes the front wall and shortens the grid and separator at different heights in each bay. The copper-coloured tubes show a schematic positive plate. The animation illustrates their arrangement. It does not simulate a charging rate, fill level or loss of active material. **Straight** clips the original battery with a parallel plane. Both use the same depth range. Mouse or touch dragging around the vertical axis switches the stepped view to its matched 3D assembly. Reset the camera to recover the exact frame.

### Rebuild a battery

Use the project Node runtime, Blender with Cycles, Chrome, FFmpeg with libx264 and ffprobe. The site can serve the prebuilt files directly. A complete render writes 95 square 1536 px exposures for every model. The four keys are `compact100`, `pulse1600`, `tall200` and `jumbo220`. They identify geometric references for HTB-100TT, HTB-150TT, HTB-200TT and HTB-220JT. NPS-T1500 and PULSE1600 remain artwork studies on the 150TT geometry. HTB-100TT still uses the provisional 486 × 183 × 318 mm envelope.

```sh
# Rebuild one model, including its case, AO, orbit GLB and all sizes.
npm run assets:sections -- compact100

# Reuse a complete set of Cycles PNGs after an encoder change.
npm run assets:sections -- --pack-only compact100

# Rebuild the silent fallback and poster from the decoded 768 px plates.
npm run assets:sections -- --video-only compact100

# Check the published files. Omit the model name to verify all four.
npm run qa:section-assets -- compact100

# Verify the exposed tube edges in all four sizes and the three delivery tiers.
node_modules/.bin/tsx scripts/qa/section-tubes.mjs
```

Omit the model list on the first command to rebuild all four. Use `BLENDER_BIN` if the executable is outside the search path. Keep partial renders out of a release pack. Each model has an intermediate folder in `.work/sequence`. The review MP4 in `artifacts/sections` is encoded at 24 fps from frames reconstructed from the delivered bytes. Playback on the page follows the visitor's position in either direction.

### Browser memory and image stability

- For editing or export, `npm run assets:section-png` reconstructs the four 1152 × 1152 sequences from the shipped bytes. Each archive under `artifacts/sections` expands to 95 transparent PNGs named `003.png` to `097.png`. The number is the section depth. This optional local export uses GNU tar and xz. Allow 510 MB of temporary space, plus the archives. Import the files in numerical order at 24 fps to reproduce the review playback. [Archive sizes and hashes](../artifacts/sections/exports.json).
- The first plate supplies the case, lid, terminals and silhouette. The encoder stores the changing 16 × 8 pixel blocks inside the six bays. It packs them into one WebP and a sparse undo list in an HFS1 file. The browser maintains a single 16-bit tile table, seeks in either direction and closes the decoded bitmap after upload.
- On the largest sequence, a compatible WebCodecs decoder can transfer packed BGRA or RGBA. The GPU reads the native order directly. The decoded surface closes before upload and the temporary byte array is released when the upload finishes. Smaller and unsupported views use ImageBitmap. The test repeats the 3%, 50% and 97% desktop screenshots with WebCodecs disabled and compares the complete displayed image. [Upload and memory measurements](../artifacts/sections/upload.json) keep timing trials separate from the release render tests.
- Only the chosen model and one resolution load near the section. The site chooses 576 px on small or constrained screens and 768 px otherwise. The offline inspector also includes the 1152 px originals.
- Without WebGL, the upper shell stays in a transparent poster. A muted H.264 crop seeks to the requested depth inside the aperture. The keyboard and slider work from 3% through 97%.
- `npm run qa:section-assets` inspects each orbit GLB, texture and instance table. It checks the actual video frame counts, reconstructs all exposures using the runtime index and verifies exact reverse and random seeks. The 25 MiB estimate includes the base asset, matched orbit geometry, atlas, address texture and projection target. It excludes application code, the room, shared lighting and screen buffers.

### Review motion

The [offline frame viewer](../artifacts/sections/inspect.html) contains the four full-size 1152 px sequences in one HTML file. Open it in a browser, choose a battery, then press Play or use the left and right arrow keys. Choose **Tubes**, **Lid** or a point on the case to inspect individual pixels. **Save PNG** exports the exact selected depth on a transparent background without the selection box. This viewer uses the same index decoder and image bytes as the site. It stays outside the application bundle.

After validating the assets, run `npm run qa:section-review` to regenerate the viewer and check its 380 frames with WebGL and the network disabled. The test exercises backward seeks, the magnifier, keyboard controls, the PNG download and responsive layouts. See [the report](../artifacts/sections/review.json).

Run a local production build and point `HELTRON_URL` at it if the port differs from 3100. The first three checks sample the displayed WebGL buffer during native scrolling and recheck the returned position after input stops. Readbacks intentionally stall rendering. Use the separate graphics profiles for frame timings.

```sh
npm run qa:section-film
npm run qa:section-film -- --nvidia
npm run qa:section-film -- --software
npm run qa:section-video
npm run qa:section-delivery
```

The [delivery check](../artifacts/sections/served.json) compares the HTML and all 24 sequence files served by Next with the production build. It checks cache revalidation on every file and byte ranges on the four MP4s.

Use `node scripts/qa/first-scroll.mjs` to measure the first wheel approach in fresh desktop, compact and phone-sized browser contexts. The [timing file](../artifacts/direct/current/timing.json) reports the first depth, the next displayed frame interval, nearby long tasks and the change in shader program count. A normal approach should add zero new programs during inspection. These timings exclude the separate pixel probe, which reads only frames drawn after the wheel test starts.

The WebGL checks deliberately delay the frames until the orbit mesh is ready. The poster must stay in place with no extra textures. They also check that a real drag in Still mode gives back its extra texture on return to Studio. A separate test crosses the section in both directions, checking every draw for an obsolete cut face when the camera moves between chapters.

Use `npm run qa:section-memory` for the two desktop windows. Append `-- --nvidia` on this laptop to use the discrete adapter. For an optional paired comparison, add `--compare=http://127.0.0.1:3101 --previous=.work/pre-sequence/site` after the npm separator. Run one browser check at a time. Each profile visits the section four times, including a drag and reset. The result separates tracked WebGL allocations and the operating system’s proportional memory readings. Neither number is a physical VRAM reading.

To compare with a saved build, serve its copy of `.next` and `public` on a separate loopback port. Set `SECTION_SITE` to that directory. Run the same film test against it with `-- --control` and `-- --control --nvidia`. Then target the current build and run `npm run qa:section-comparison -- --nvidia`, with `SECTION_CONTROL` pointing to the saved server. The comparison preserves native browser timings, uses matching crops and keeps the labels outside the recordings. The measured pixel differences include intentional camera travel in the old build. The test records changes in resolution separately.

## Locate a change

| Need | File |
|---|---|
| Catalog, documented equipment, label studies and unresolved details | [catalog.json](../src/config/catalog.json) and [brand.config.ts](../src/config/brand.config.ts) |
| Shared load, efficiency, battery count, Peukert and inverter checks | [power.ts](../src/lib/power.ts) |
| Household, circuit copy and quote | [sizing.ts](../src/components/finder/sizing.ts) and [energyState.ts](../src/components/finder/energyState.ts) |
| Ceiling fittings, physical cords and camera waypoints | [fixtures.ts](../src/components/finder/fixtures.ts), [circuits.ts](../src/components/finder/stage/circuits.ts) and [follow.ts](../src/components/finder/stage/follow.ts) |
| Semantic product reference, headings and metadata | [page.tsx](../src/app/page.tsx) and [HomeFinder.tsx](../src/components/finder/HomeFinder.tsx) |
| Act timings, layer names, overlays and layout | [journey.ts](../src/components/finder/journey.ts) and [nexus.css](../src/components/finder/nexus.css) |
| Camera, lighting, gesture handoff, resources and optics | [stage directory](../src/components/finder/stage/) |
| Opening and non-WebGL controls | [Arrival.tsx](../src/components/finder/Arrival.tsx) and [FrameView.tsx](../src/components/finder/FrameView.tsx) |
| Model generation, decals and packing | [Blender scripts](../scripts/blender/), [printing](../scripts/graphics/render_labels.mjs), [packing](../scripts/build-assets.mjs) |

## Rebuild the physical assets

The verified tools are Blender 5.3.1, Chrome 159, Node 24.12 and the pinned project dependencies. Set `BLENDER_BIN` for another executable. The sticker printer accepts `CHROME_BIN` and Playwright QA accepts `CHROME_PATH`. OptiX is selected where available. Set `HELTRON_CPU=1` for CPU Cycles. The fixed lounge imports the retained `design/nexus-room-lighting.blend` and local surfaces. Blender runs in the background with a clean startup. It writes intermediate bakes into `.work`, preserving the artist sources.

```sh
npm run assets:build -- --webp
npm run assets:inspect
```

The full build renders the 2048 × 1024 stickers, runs the assembly scripts, packs WebP textures, builds per-parent instance tables, applies Meshopt and creates Cycles proofs. To work on an individual model, add its basename, for example `npm run assets:build -- --webp pulse1600`. Use the full build first to populate the shared inputs. If the room, camera or crop changed, run `npm run assets:arrival` against a current local preview to capture fresh wide and portrait AVIFs. Rebuild the production preview afterwards.

For a repeatability check, keep a copy of the previous seven GLBs in a fresh directory inside `.work` before rebuilding. Pass that directory to `node scripts/qa/rebuild-check.mjs .work/previous-models`. It checks hashes first. If two exports differ, it checks transforms, instancing, oriented surfaces and decoded RGBA differences. The test allows reordered and retriangulated flat caps with matching boundaries, winding, area and vertices.

### Lighting, entrance and fallback views

Run `npm run assets:studio -- --nvidia` before the web build when changing the studio cards or Three.js version. The script uses the pinned renderer and the same [studio probe](../src/components/finder/stage/studioProbe.ts) as the runtime recovery path. It writes six mip levels per face, filtered in linear light. The program keeps the original roughness mapping, then quantises four low mantissa bits and gzips the RGBA16F data. The uploaded map is 1,048,320 bytes. Older browsers can regenerate it locally.

After rebuilding the site, start localhost and capture the corresponding views with the following commands. Rebuild once more to include the projected hit coordinates.

```sh
npm run assets:arrival -- --nvidia
npm run assets:frames -- --nvidia
npm run assets:device-stills -- --nvidia
```

The Wide, Cinema and Portrait loops are 96 frames each. FFmpeg builds silent video and animated WebP from the same camera. The 142 staged WebPs are independent files so an appliance change never downloads the whole sequence. The four larger catalog decals are reserved for high-resolution product inspection.

### Optional GPU texture packing

KTX is optional for the current WebP release. To provision the local Linux build tool, run `npm run tools:ktx` for the pinned Khronos 4.4.2 download. Keep the experimental output separate from the production loader.

After the WebP build, run the following commands from this directory. GPU and portable files share the raw assemblies. The last four commands create and compare isolated copies. They leave both public sets intact.

```sh
npm run assets:build -- --gpu --pack-only
npm run assets:inspect -- --gpu
npm run assets:build -- --webp --pack-only --verify
node scripts/qa/rebuild-check.mjs .work/repack/webp
npm run assets:build -- --gpu --pack-only --verify
node scripts/qa/rebuild-check.mjs .work/repack/gpu --gpu
```

The optional GPU set requires matching textures and Basis transcoders. The current production preview uses the WebP GLBs in `public/models` across compatible devices.

If repacking changes scene appearance, refresh the public stills and clips with the steps above.

### Optional smaller KTX2 comparison

```sh
npm run assets:build -- --preview --ktx --pack-only
npm run assets:inspect -- --preview
npm run qa:ktx
```

Run these after the full WebP build and with the production preview running for the browser test. This separate test uses UASTC for data slots and ETC1S for colour slots. It intercepts local GLB requests and feeds them the staged files from `.work/ktx-preview`.

### Compare graphics and memory

**Single-GPU machines.** Use `--host-only` consistently on the comparison, review, section evidence and handoff commands if there is no separate NVIDIA device. This requires full motion and section coverage on a hardware renderer and SwiftShader. The summary explicitly excludes discrete GPU checks. Historical RTX evidence is kept separately under its own build ID.

```sh
npm run qa:compare-graphics -- --host-only --with-timing
node scripts/qa/review-graphics.mjs --host-only
npm run qa:section-evidence -- --host-only
node scripts/qa/handoff.mjs --host-only
```

The full benchmark checks both adapters. If the discrete GPU becomes unavailable **after** the two Cutaway tests, paired section memory tests and full motion captures, `--host-graphics` lets the separate graphics benchmark and tour report the host GPU alone. Pass that flag to `scripts/qa/compare-graphics.mjs`, `scripts/qa/review-graphics.mjs` and `scripts/qa/handoff.mjs`. The resulting report names its limited coverage and still checks the current build's RTX, integrated and software motion results. Never substitute observations from an earlier build.

Run the following commands sequentially against the production preview. The `--nvidia` option applies only to that browser process on the hybrid test laptop. A second laptop may have just one adapter.

```sh
npm run qa:quality
npm run qa:quality -- --nvidia
npm run qa:temporal
npm run qa:temporal -- --nvidia
node scripts/qa/residency.mjs
node scripts/qa/residency.mjs --nvidia
npm run qa:graphics -- --tag=final --repeat=3
npm run qa:graphics -- --tag=final --repeat=3 --nvidia
npm run qa:compare-graphics
node scripts/qa/review-graphics.mjs
```

The residency test swaps the four catalog assemblies 20 times in one tab. It returns to Studio after every pass and checks the WebGL allocation totals, resource counts, shader count, canvas identity and active decoders. Each Basis file should load just once, even after the idle worker has retired. The quality test checks that the shadow follows the cut at 3%, 50% and 97% depth.

The quality test changes the display while Studio is active. It checks actual texture allocations when moving from a compact window to 3840 × 2160, down to 1920 × 1080, back to 3840 × 2160, and finally to the starting size. At the larger size, the edge filter skips the extra history texture if it would exceed 6 MiB. The screen capture includes the complete interface. The 3D drawing buffer covers only the stage at its capped density.

The comparison checks the archived control under `artifacts/graphics/control` against the current production build. To acquire a new control, run both graphics commands against the previous site, using a different tag and setting `HELTRON_URL` and `--site` to that preview and its project directory. Pass the new tag to `npm run qa:compare-graphics -- --baseline=TAG`. Keep the two runs on the same host. The viewer reads the PNGs next to it and works offline.

Each profile includes three fresh Chrome processes. The statistics separate Linux process PSS, V8 heap and backing storage, and the sizes of live WebGL resources reported by the instrumented WebGL calls. These measures overlap. A texture upload is an allocation estimate and excludes the default drawing buffer and any driver copies. Readbacks and explicit garbage collection run in QA only. The independent scrolling tests below measure frame timing.

To isolate repeated battery changes from Chrome’s response recording, run the memory test with two local production previews. Start the current preview on 3100 and the frozen comparison on 3102. The scripts check the full initial HTML of each against the corresponding local build. The default comparison directory is `.work/pre-graphics/site`. Pass `--previous=PATH` for a different local build. Omitting `--compare` runs a single site for diagnosis. A full handoff requires both.

```sh
npm run qa:scroll-cost -- --compare=http://127.0.0.1:3102 --nvidia
npm run qa:scroll-cost -- --compare=http://127.0.0.1:3102
npm run qa:memory -- --compare=http://127.0.0.1:3102 --nvidia
npm run qa:memory -- --compare=http://127.0.0.1:3102
```

The [scroll test](../scripts/qa/scroll-cost.mjs) records style, layout, script and task time per native scroll event on forward and reverse sweeps. It also checks that planner controls stay in place and the renderer tracks the scrollbar. The [memory test](../scripts/qa/renderer-memory.mjs) uses a separate local profile for each build with DevTools network recording disabled. It returns to the same 208 W Studio after each five-swap cycle. Medians use cycles two through ten. Avoid other benchmarks during these runs. Inspect [scroll timings](../artifacts/graphics/scroll/) and [long visits](../artifacts/graphics/memory/) separately from the frame and visual checks.

To compare process memory across cold browsers, run each paired memory check twice in each order. Append `--current-first` to reverse the start order. Set `MEMORY_OUT` to a different project-local folder for each additional pair. Results always list the reference build first. Chrome’s combined proportional set size can vary between fresh processes, even with the same WebGL allocations.

The home and comparison packs prepare up to four surface jobs at a time. Each job frees a place as soon as it finishes. The reflection starts after the other surfaces are ready. When adding a new finish, share a program only if the materials have the same lighting path, UV and vertex inputs. Keep the per-draw selector uniform so the derivative calculations inside each formula remain valid.

The memory test records the program count when the Studio first becomes still. The browser may still be compiling hidden layers in idle callbacks. The test then visits X-ray, Cutaway, Thermal and Anatomy before taking its measurements in Studio. Resource equality is checked on samples with the same rendering history, including the count of compiled programs.

### Compare display refresh rates

The test laptop used its existing power-saver profile throughout. A [blank-page check](../artifacts/performance/independent-refresh/blank.json) measured 30 Hz on the normal Chrome path. For a second run, a disposable Chromium process can opt out of following system power saver through [Chromium’s battery saver feature](https://github.com/chromium/chromium/blob/main/chrome/browser/performance_manager/user_tuning/battery_saver_mode_manager.cc). This setting applies to the test process only. The display still uses vsync. The profile measures the empty page before the website and writes results to a separate directory.

```sh
node scripts/qa/cadence.mjs --nvidia
npm run qa:scroll-cost -- --compare=http://127.0.0.1:3102 --independent-refresh --nvidia
npm run qa:scroll-cost -- --compare=http://127.0.0.1:3102 --independent-refresh
npm run qa:profile -- --circuits --independent-refresh --nvidia
npm run qa:profile -- --circuits --independent-refresh
npm run qa:profile -- --independent-refresh --nvidia
npm run qa:profile -- --independent-refresh
npm run qa:compare-graphics -- --with-timing
node scripts/qa/review-graphics.mjs
```

Compare the [paired scroll sweeps](../artifacts/graphics/scroll/independent-refresh/) and [frame profiles](../artifacts/performance/independent-refresh/) with the ordinary runs. Unpaced results measure throughput and cannot establish displayed frame rate. A phone-sized test on the laptop cannot certify a handset.

The [local review](../artifacts/graphics/index.html) with timing shows the weighted frame rate across both room sweeps alongside the matching memory and image comparisons. The [Full HD walkthrough](../artifacts/graphics/tour/playthrough.mp4) and [smaller review copy](../artifacts/graphics/tour/review.mp4) show the seven chapters and the return trip. The video frame rate is an encoding setting. Use the independent profiles to evaluate actual rendering speed.

The 1920 × 1080 master stays local. The 1280 × 720 review copy uses the same captured frames. After a Full HD run on NVIDIA, use the capture directory printed by the script as `CAPTURE_DIR` to refresh the smaller copy.

```sh
ffmpeg -hide_banner -loglevel error -f concat -safe 0 -i "$CAPTURE_DIR/list.txt" \
  -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v h264_nvenc -preset p6 -tune hq -rc vbr -b:v 0 -cq 24 \
  -movflags +faststart artifacts/graphics/tour/review.mp4
```

## Repeat QA

Start with a production build on the loopback address. These browser checks run one at a time. They test the no-click introduction, 779 native positions in each direction, rapid reversals, blocked autoplay, small displays, stored loads, and CPU and network throttling.

```sh
npm run qa:seamless
npm run qa:seamless -- --hardware
npm run qa:seamless -- --nvidia
npm run qa:automatic
npm run qa:automatic -- --software
npm run qa:automatic -- --hardware
npm run qa:automatic -- --nvidia
npm run qa:section-published
npm run qa:section-delivery
npm run qa:section-review
node scripts/qa/walkthrough.mjs --current --software
```

The motion suite records memory twice at every turnaround. It keeps the raw endpoint, where idle resources may be released, and checks exact counts after restoring identical visible models. [The current report](../artifacts/seamless/handoff.md) explains the additional 50-swap and lighting comparisons. A mobile viewport on a host adapter is an emulation. Record physical phone results separately.

Run in another terminal while the preview is active. `HELTRON_URL` defaults to the loopback address on port 3100. For reproducible local output, run the browser tests sequentially.

```sh
npm run qa:routes
npm run qa:static
npm run qa:motion
npm run qa:motion -- --hardware
node scripts/qa/keyboard.mjs
npm run qa:direct
npm run qa:switch
npm run qa:current
node scripts/qa/first-scroll.mjs
node scripts/qa/walkthrough.mjs --current
node scripts/qa/entry-timing.mjs
node scripts/qa/first-approach.mjs
node scripts/qa/interaction-regressions.mjs
node scripts/qa/walkthrough.mjs
node scripts/qa/walkthrough.mjs --touch
node scripts/qa/walkthrough.mjs --switch
node scripts/qa/walkthrough.mjs --nvidia --full-hd
npm run qa:accessibility -- --hardware
npm run qa:layout
npm run qa:mechanisms
npm run qa:continuity
npm run qa:profile
npm run qa:profile -- --circuits
npm run qa:performance
```

The direct interaction audit uses real mouse, keyboard and touch input on desktop, phone, tablet and reduced-motion profiles. It checks both power keys, all seven layer close-ups, mid-flight interruption, slider extremes, scroll and orbit handoff. `?audit=1` exposes projected target coordinates and read-only render measurements. The script uses those coordinates for browser input. Normal visits expose no test controls.

The [circuit audit](../scripts/qa/current.mjs) replays 27 wheel events over the marked 609 × 509 room. It measures camera displacement and control positions, selects real appliances and individual downlights, checks the illuminated lines in rendered pixels and verifies both directions of the Studio sequence. It intercepts the outgoing WhatsApp request in Chromium before it leaves the local test browser. [Review the capture](../artifacts/direct/current.mp4) and [first-scroll timings](../artifacts/direct/current/timing.json).

The [switch and wheel test](../scripts/qa/switch-scroll.mjs) recreates the reported 858 × 601 viewport with a saved 228 W household on backup. It clicks the marked point at (698, 174), verifies the source and quote on restore and checks that an interrupted transfer stays off. It also measures native wheel travel and intermediate camera positions in all seven chapters with system motion disabled. [View the results](../artifacts/direct/switch-scroll/results.json).

The [entrance test](../scripts/qa/entry-timing.mjs) samples camera updates as the door opens at 858 × 601 and 1440 × 900. It checks a click and a series of wheel steps using ordinary motion. It runs without video capture so a delay sending screenshots to the recorder cannot distort the [camera measurements](../artifacts/direct/entry-timing.json).

The [first approach](../scripts/qa/first-approach.mjs) runs the 228 W setup in two separate Chromium processes. One starts at the wiring and the other visits the house and lounge first. After a 2.1 second reading pause, both use the mouse wheel to approach the inverter. The [sampled frames](../artifacts/direct/first-approach.json) track the number of shader programs and any delay between rendered frames. This catches stalls that can disappear on the second visit.

The [regression checks](../scripts/qa/interaction-regressions.mjs) delay the home model to verify that the loader blocks early input and the live door works after the reveal. They also check a near miss on the inverter, explicit replay, an occluded lens, and the [inverter](http://127.0.0.1:3100/experience#pedestal) and [assembly](http://127.0.0.1:3100/experience#inside-nps) links in normal sessions. Four reduced-motion runs switch from Cutaway to Thermal and check that the resized view renders once and stays idle.

The walkthrough requires FFmpeg with libx264. It captures the Chromium compositor locally and checks the stage for blank frames before encoding [the review recording](../artifacts/direct/playthrough.mp4). The [short switch recording](../artifacts/direct/switch.mp4) shows the reported 228 W setup with OS animations disabled. The desktop recordings mirror the pointer because Chromium omits the system cursor. The [phone recording](../artifacts/direct/touch.mp4) uses a 390 × 844 emulated viewport, touch events and the browser’s own vertical scrolling. These recordings are outside the public directory.

The default motion audit uses Chromium with ANGLE SwiftShader and `--disable-smooth-scrolling`. This turns off browser easing while retaining native input and the site’s camera animation. The GPU passes use the browser's normal scroll animation. Both configurations cover desktop, phone and reduced-motion profiles. Run `node scripts/qa/keyboard.mjs` and, where available, `node scripts/qa/keyboard.mjs --nvidia` for short key presses immediately after wheel input on the public page. These checks use real keyboard input and scroll positions. The [implementation notes](../DECISIONS.md#rendering-and-qa) document the intermittent software compositor issue. The hardware reports are in the handoff, with the hardware captures under `.work`. Use the [standard motion sheets](../artifacts/motion-audit/) alongside the [Blender sheet](../artifacts/blender/assemblies.jpg).

The [circuit profile](../scripts/qa/device-profile.mjs) starts on the saved 228 W plan. It times room travel, physical Wi-Fi and laptop picks followed by scroll, each inspection material and a reverse pass at three sizes. The default profile still covers the entrance, appliances, stack and lab. Each run compares actual render counts with a blank page in the same Chrome process. GPU timer queries measure GPU work separately from presentation.

### NVIDIA on a hybrid laptop

With the local server running, `npm run preview:nvidia` opens the actual homepage in a temporary Chrome window. Use `npm run preview:nvidia -- --room` to start at the planner. The terminal prints the WebGL renderer after the 3D scene loads. Close the window to end the session. The separate profile keeps your regular Chrome data untouched. Append `--check` after the npm argument separator for a headless check.

When the NVIDIA adapter is available, run the following checks from the nested project. The browser launcher sets PRIME variables only on the test process under Linux. Each check reads the renderer from the actual Heltron canvas and fails if Chrome selected another adapter. The recording also requires FFmpeg with the H.264 NVENC encoder.

```sh
npm run qa:nvidia
npm run qa:assembly -- --nvidia
node scripts/qa/keyboard.mjs --nvidia
npm run qa:current -- --nvidia
node scripts/qa/walkthrough.mjs --current --nvidia
npm run qa:profile -- --circuits --nvidia
```

Results stay separate from the normal hardware and SwiftShader runs. NVIDIA screenshots go in `.work/nvidia-audit` and `.work/nvidia-current`, the video in `artifacts/direct/nvidia` and the profile in `artifacts/performance/discrete`. The handoff collects matching NVIDIA results for the current build. Run timing checks individually after other captures finish. For other high-performance adapters, use `--high-performance` and a project-local `PROFILE_OUT` directory. Use `--unpaced` only for throughput diagnostics. These headless runs cannot certify physical Android frame rate.

Run `npm run qa:assembly` on the default GPU as well. The test visits Anatomy 40 times from Studio and 40 times through all inspection modes with a fixed camera. It inspects actual pixels in seven bands and checks the printed label separately. Look for the two PNG sheets and JSON reports under `artifacts/audit/assembly-frames*`. Each sheet shows the first, eleventh, twenty-first, thirty-first and last visit of each sequence.

Run `node scripts/qa/android-path.mjs` on the standard hardware adapter to exercise the Android user agent in Chrome. The Playwright Pixel 7 profile requests native antialiasing and emulates touch while the operating system requests less motion. The [16 captures](../artifacts/audit/android-path/contact.jpg) cover the home, room travel, a physical router tap, inverter power cycle, inspection, report and return. The Galaxy A54 check still needs the physical phone.

For the optional Firestore rules check, the local test environment has a project-only Java runtime, Firebase CLI and cached emulator. Use the isolated configuration below in a subshell. The demo project is local and the rules tests include expected denied writes.

```sh
(
  export HOME="$PWD/.work/firebase-home" XDG_CONFIG_HOME="$PWD/.work/firebase-home/config"
  export XDG_CACHE_HOME="$PWD/.work/firebase-home/cache" FIREBASE_EMULATORS_PATH="$PWD/.tools/emulators"
  export FIREBASE_CLI_DISABLE_USAGE=1 CI=true
  export PATH="$PWD/.tools/jre21/bin:$PWD/.tools/firebase/node_modules/.bin:$PATH"
  export JAVA_TOOL_OPTIONS="-Djava.io.tmpdir=$PWD/.work/tmp -Duser.home=$HOME -XX:ActiveProcessorCount=3"
  npm run test:rules
)
```

### Local verification records

The [previous seamless release handoff](../artifacts/seamless/handoff.md) gives the measured timings and links to the recordings. Check the [file inventory](../artifacts/seamless/changes.json) against the same working tree. The earlier `scripts/qa/handoff.mjs` collector expects a historic KTX2 preview and its matching evidence.

Use `node scripts/qa/idle-release.mjs` and repeat with `--nvidia` to compare the same warmed assemblies before and after two idle periods. The efficient profile returns through the exterior so that all garden resources have been used before comparing counts.

Run `npm run qa:preservation` last on the original workstation. It reads the local baseline, archived paths and snapshot checksum in `artifacts/audit/`. The current archive, `_legacy-backup/before-seamless.tar.gz`, contains all 438 original tracked files in this subdirectory. The previous stills and removed audio source also have individual copies in `_legacy-backup/before-seamless/`. The generated reports and recovery copies are local and stay outside the deployed site.
