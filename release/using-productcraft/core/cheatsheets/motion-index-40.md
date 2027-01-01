# 40-item motion index: who controls time?

Use this after checking the product-state rules in `motion-patterns.md`. Original numbers and labels come from the team's effect notes; they identify lookup entries, not verified library choices or a demand to implement all 40. First ask who controls time: input-driven interaction, business/stage events, or authored film/video. Keep product state independent of any animation runtime.

| # + original label | Timing owner | Useful behavior | Suggested path and first check |
| --- | --- | --- | --- |
| 01 CUT | Authored | Hard cuts for deliberate rhythm | Timeline/video editor; check timing base and no hidden state |
| 02 SIGNAL | Process / real data | Waveform or real signal indication | Event/time-driven SVG/Canvas; intermittent loss must be visible, never fake a signal |
| 03 SWITCH | Input | Toggle state | Native control/CSS/Motion; immediate state, rapid reverse, no animation lock |
| 04 COUNT | Input/data | Number change | Stable text + tabular figures; exact value, no fake intermediate finance values or live-tick animation |
| 05 WAVE | Authored/brand | Wave motion | CSS/Anime.js from the real trigger source; cap total reveal, don't queue action entries |
| 06 ORBIT | Authored/teaching | Orbit/rotation | Manim for reproducible teaching; real simulation values need validated model, units and bounds |
| 07 BEZIER | Input/authored | Curve proof, path shaping | Native tween/Shifty; specify duration/control points, not a velocity-preserving spring |
| 08 ROSETTE | Authored/brand | Rotational pattern | SVG/Two.js; fixed origin, direction and correspondence; never imply different parts are the same object |
| 09 LIKE | Input | Like/acknowledgement | SVG/Lottie/Rive where justified; input feedback only, state persisted separately |
| 10 BOUNCE | Authored/brand | Bounce/landing | TweenJS/keyframes; define gravity/contact/decay; avoid overshoot for precise targets |
| 11 VOXEL | Authored/brand | Voxel/point/depth | 2D perspective first; LUME/Three/R3F only if rotating 3D is required; check low-end/static fallback |
| 12 PALETTE | Video/export | Palette/frame export | gifenc; check banding, alpha edges, duration and loop seam |
| 13 RESIZE | Input | Resize object | Existing editor/Canvas; screen↔world coordinates, bounds/aspect/snap, committed undoable command |
| 14 LAYERS | Video/export | Layer compositing | Remotion/timeline; verify time base, layering and overlap |
| 15 FLOW | Process/real data | Node/flow progress | Timestamp/event-driven SVG/Canvas; real stage owns status; interruption marks the break |
| 16 LAYOUT | Input/data | Reflow/reorder | Motion `layout`/native layout transition/FLIP; stable IDs, one owner, no virtualized-row explosion or text stretch |
| 17 SMOOTH | Input | Follow/smooth tracking | Existing engine/spring; retarget from current position/velocity, test reversal and grab |
| 18 STAGGER | Authored/brand | Delayed sequence | CSS/Motion variants; cap total time, skip/reduce on repeat workbenches and reduced motion |
| 19 SINE | Authored/math | Wave/function | Manim or model-driven canvas for teaching; real simulation uses validated units/bounds |
| 20 FOLLOW | Input | Pointer/object follow | Pointer capture + engine; track 1:1 for direct manipulation, avoid obstructing precise input |
| 21 MORPH | Input/authored | Shape change | SVG/Two.js or native shape; correspondence points and identity must be truthful |
| 22 LOADER | Process | Waiting | Native progress/indicator; determinate only with real denominator, else staged/indeterminate; failure exits |
| 23 PENDULUM | Authored | Pendulum motion | TweenJS/keyframes; physical pivot/amplitude decay; no excess swing at precise stop |
| 24 HELIX | Authored/brand | Helix/3D pattern | 2D or Three/R3F if depth needed; check low-end/static fallback and licensed assets |
| 25 FRAMES | Video/export | Frame sequence/playhead | Player/editor; verify first/last frame and separate playback from interaction |
| 26 DRAG | Input | Drag/transform | Konva Transformer/editor runtime; anchors/coordinates/undo, cancel and non-drag alternative |
| 27 TIMECODE | Video/audio | Timecode/sync | Remotion/timeline; check time base, sync and overlap |
| 28 TRACE | Process/real data | Trace/path transmission | Event-driven SVG/Canvas; static shell stays readable, interruption shows the break, direction from data |
| 29 SWIPE | Input | Swipe/card gesture | Gesture runtime; threshold, axis arbitration, cancel/re-grab, keyboard/button alternative, no destructive commit on travel |
| 30 SPRING | Input | Spring feel | Installed spring with real units; carry interruption velocity, check overshoot/bounds; “spring look” ≠ physical spring |
| 31 RIPPLE | Input | Press/radial feedback | CSS/Motion/native feedback; starts at intent, doesn't replace focus/pressed, no click interception |
| 32 VECTOR | Authored/math | Vector/field | Manim/validated model; check coordinate direction, units and boundary |
| 33 CURVES | Authored/input | Curve path/editing | Native/SVG path; same start/end/duration comparison; trails are not measurements |
| 34 SPIRO | Authored/brand | Spiro/curve generation | SVG/Two.js; stable origin/points; no false identity via morph |
| 35 CHECK | Process/input | Success checkmark | Inline SVG/native; reveal only after confirmed success, keep static label, reduced-motion endpoint; not proof of write |
| 36 ARC | Authored/brand | Arc/throw motion | Keyframes/TweenJS; check contact, amplitude decay and precise endpoint |
| 37 TUNNEL | Authored/brand | Depth/tunnel | 2D/WebGL only if measured budget allows; static/2D fallback and GPU disposal |
| 38 PIXELS | Video/export | Pixel/dither export | gifenc; check palette, transparency edges and loop seam |
| 39 ROTATE | Input | Rotate object | Editor/Canvas/Konva; coordinate system, anchor, value readback, undo and keyboard alternative |
| 40 LOOP | Authored/brand | Seamless loop | CSS/engine; compare position/speed/brightness across seam, no repeated first frame pause, pause when hidden |

## Selection boundaries

- For live signals show the last sample time and gaps. At joined path segments inspect endpoint and tangent continuity unless the turn is intentional. Ola can smooth a display target; it cannot supply an authoritative value or prove spring velocity continuity.
- Konva Transformer changes scale, not stored width/height. Verify the committed transform, anchors and undo after reload. Test a non-drag pointer path separately from keyboard access.
- Check asset and dependency rights before delivery. With sound or haptics off, preserve the same information visually and through accessible state; test reduced motion independently.
- Product UI owns input/state events; authored video/teaching tools own frame timelines. A demo of a pipeline does not prove production flow; a looping brand animation does not prove focus, cancellation or persistence.
- Pick the smallest engine already in the host. Do not add a Web animation stack to WPF/iOS/Android to copy an effect. Record target host, existing stack, minimal native option, dependency cost/license and fallback; a catalog label does not identify the library actually used upstream.
- For every product effect, test state-first, rapid reversal, third target, cancellation/reduced motion, and no hidden fake progress. For video/teaching effects, verify timing base, frames, overlap, loop seam and static/alternative fallback.
- See `cheatsheets/motion-patterns.md` for the recurring product patterns and `integrations/motion-ecosystem.md` for optional integration boundaries.
