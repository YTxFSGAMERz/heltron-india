# Heltron home power experience

The visitor should be able to answer two questions by playing with the house. What stays on when mains power fails? Which battery and inverter might suit those choices? Each scene should work with a mouse or touch alone. Scrolling offers another way to scrub the same sequence in either direction.

| Phase | What the visitor does | What should visibly happen | Acceptance check |
| --- | --- | --- | --- |
| 1 · The house and its circuit | Look around the garden, click the glass door, switch appliances, cut the grid, and follow the circuit to the NPS‑T1500. | The door slides open, the camera travels indoors, the fan turns, the lamp glows, the TV wakes, and the router lights up. The inverter changes source and shows the selected load. | Complete the journey using clicks alone, repeat with scroll, then rewind with all choices intact. Test with system animations disabled and with WebGL unavailable. |
| 2 · Follow one appliance | Switch on the fan and choose “Trace fan backup”. Repeat for the TV or router. | Frame the selected load, travel along its own AC branch to the inverter, then follow the DC lead back to the battery. Let the visitor pause at the inverter and see what it converts. | Every trace ends at the device that started it. Switching devices mid-flight or reversing direction must keep one camera in control. |
| 3 · Watch a cell work | Pause on a positive plate, orbit its sleeve and spine, then switch between charge and discharge. | Reveal the sleeve, active material, spine, separator, and opposing plate in order. Show ionic movement inside the cell separately from the external electrical path. | A visitor can identify how the spine and separator differ and return to the same exploded view. Confirm product-specific anatomy against an engineering reference. |
| 4 · Try an outage | Use the household choices to run an outage, add a fan halfway through, and restore mains. | Show what changes in the room, the inverter, and the estimated remaining backup. Once mains returns, show the change to charging. | Compare the same household at two loads. Introduce model-specific runtime and charging figures when Heltron supplies discharge curves and inverter operating data. |
| 5 · Find the right system | Choose first purchase or replacement, compare supported setups, and send the selected load to Heltron on WhatsApp. | Keep a known inverter pairing distinct from an example for an unidentified inverter. Carry the same household selection into the message. | With an unknown inverter, the enquiry includes the load, backup target, example setup, and a label-photo check. Match exterior details to the supplied multi-angle photos. |
| 6 · Extend the tour to the rest of Heltron | Enter the automotive or industrial exhibit, explore the Vision 2027 concept, or follow an old plate into the recycling story. | Give each exhibit a specific interaction, such as inspecting a confirmed automotive indicator or selecting a busbar on the illustrative lithium pack. End at the verified Bengaluru contact and warranty routes. | Keep the homeowner’s shortcut to the finder. Verify each exhibit’s SKU, feature, availability, location, and claims before publication. |

## Current milestone

Phases 1 and 2 are playable. Each appliance has its own AC cable and camera path. The trace pauses at the inverter, where the visitor can compare the appliance watts with the whole household. Follow the DC lead to the NPS-T1500, return along the same cable, or open the casing. Switching devices during playback keeps the current trace position. When WebGL is unavailable, a circuit diagram shares the same controls and stops.

For a quick review, enter the house, switch on the 75 W fan and the 9 W lamp, and choose **Trace lamp backup**. At the inverter, check for 9 W on the branch and 84 W in total. Follow the DC lead and choose **Return to lamp**. Scrub the AC section, switch to the fan, and check that the branch reads 75 W while the home still draws 84 W.

### Playable entrance

The reading lamp stands beside the sofa and is visible through the closed glass door. Clicking the door slides it aside and moves the camera through the opening at standing height. The doorframe and lamp keep their positions. Scrolling pauses or reverses that same move. Once inside, a click lights the lamp and the upholstery beside it. Back on the lawn, the visitor can still see the lit lamp through the window. The technical cutaway begins when they choose to trace the power.

The Blender garden bay shares its origin with the lounge. The camera rises from 1.54 m on the lawn to 1.62 m at the threshold. The sliding panel clears the camera before it crosses the track. Both fallback framings use the live camera with the lamp switched off and on. Compare the opening, threshold and interior at the same camera positions in the live view and the fallback on desktop and portrait. Test a click, a mid-move reversal and a full return. One lamp draws 9 W. Adding the 75 W fan should carry 84 W into the existing inverter and battery journey.

Phase 3 follows the continuity work. The visitor can already open the casing, lift a cell and orbit individual parts. Phase 3 adds the difference between charging and discharging inside the illustrative cell.

## Playback and review

- Use the supplied dusk house as the architectural reference for the opening. Keep the glazed patio door visible while visitors look around.
- Link the close-ups with one camera and named stops. A visitor can click through or use scroll to set any intermediate pose. Preserve a local still-mode control.
- For each new phase, review a forward and reverse capture, a click-only run, a narrow touch viewport, and the no-WebGL experience. Profile the largest shots on a physical mid-range Android device before a production launch.
- The first pass uses catalog running watts and illustrative construction. Keep the NPS‑T1500 visual example separate from the HTB‑150TT sizing entry until Heltron confirms their relationship.
