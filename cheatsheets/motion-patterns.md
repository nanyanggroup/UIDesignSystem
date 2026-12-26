# Need an effect? Pick one owner and one measurable contract

Start with the existing host engine. This condenses the supplied effect-catalog categories into product lookup rows; it is not a requirement to implement every effect or install every library. For optional setup/licensing use the [ecosystem guide](../integrations/motion-ecosystem.md). For a real change use the [acceptance slice](../templates/acceptance.md).

## Twelve product patterns cover recurring work

| Need this effect / lookup key | Use this stack | Avoid this pitfall / acceptance gate |
| --- | --- | --- |
| Switch / toggle (`SWITCH`) | Semantic switch/checkbox + CSS transform, Motion or native state animation | Thumb and label reflect the current/pending setting immediately; persist/reconcile failure. No animation lock, color-only state or double toggle. |
| FLIP layout reflow (`LAYOUT`) | Existing Motion `layout` or native layout/geometry transition; measured FLIP for a small Web surface | Stable item IDs, batched First/Last measurements, one transform owner. Do not animate every virtualized row or stretch text; test filter/reorder/scroll interruption. |
| Swipe cards (`SWIPE`) | Existing gesture runtime + spring/decay (Web pointer capture, native gesture engine) | Capture/grab offset, axis arbitration, threshold and release velocity. Support cancel/re-grab, keyboard/button alternatives and undo where supported; do not commit destructive writes just because travel ends. |
| Number ticker (`COUNT`) | Stable text + tabular figures; native/CSS/Motion interpolation only for meaningful low-frequency changes | Reserve sign, grouping, precision and unit width. Keep underlying value exact; don't count every live BI tick, fabricate intermediate finance values or announce each frame. |
| SVG stroke checkmark (`CHECK`) | Inline SVG `stroke-dasharray` / `stroke-dashoffset`, or native vector path | Reveal only after confirmed success; preserve a static status label and reduced-motion endpoint. A drawn check is not proof of a saved write. |
| Loader (`LOADER`) | Native progress control or small CSS/native indicator | Determinate only with a real denominator; never a fake 99% promise. Keep cancel/recovery and accessible status; stop loops when hidden/unmounted and provide a static reduced alternative. |
| Node / pipeline progress (`FLOW`) | DOM/native semantic nodes + SVG connectors; Canvas only when scale warrants | One operation state drives nodes/edges. Distinguish pending/running/success/warning/error/cancelled; particles cannot imply successful execution or duplicate result counts. |
| Deliberate stagger (`STAGGER`) | Small CSS delays / one Motion variant or native sequence | Cap total reveal time, not just each delay; skip on repeated workbench refresh/reduced motion. No unreadable transcript streaming one letter/card at a time. |
| Press ripple (`RIPPLE`) | Native platform feedback or clipped CSS/Motion layer | Start on intent; don't replace focus/pressed state, delay activation or let exiting feedback intercept clicks. Suppress decorative expansion under reduced motion. |
| Canvas transform controls (`RESIZE / DRAG / ROTATE`) | Existing editor model, pointer/gesture runtime and Canvas/SVG renderer (Konva when justified) | Convert screen → world coordinates under zoom/DPI; define bounds/aspect/snap. Keep visual preview separate from one committed undoable command; support cancel and numeric/keyboard alternatives. |
| Spring tuning (`SPRING`) | The installed platform's spring with its actual units | Specify mass/stiffness/damping or supported response parameters, overshoot and settle tolerance; carry interruption velocity. Do not copy spring numbers across engines or add bounce to compared text/data. |
| Bezier tuning (`BEZIER`) | CSS `cubic-bezier`, native timing curve or existing engine | Specify duration and control points for finite travel. A duration curve is not a velocity-preserving spring or 1:1 direct manipulation; retarget from presentation state. |

## Six stack choices prevent thirteen-library bloat

Within the standard React UI choice, [Animate UI](../integrations/animate-ui.md) can supply animated Radix/Base UI/React Aria primitives while retaining the project's styled components. It uses Motion underneath, so it is not a competing low-level engine or a native-platform replacement. Select it only after checking React/peer versions, composed accessibility and its MIT plus Commons Clause terms.

| Need | Select | Keep out / measure |
| --- | --- | --- |
| Standard UI layout and micro-interactions (the “85%” default) | Native CSS; existing Motion on Web when needed; SwiftUI, Compose, Avalonia or WPF animation on native hosts | “85%” is a selection heuristic, not measured coverage. Do not mix Shifty, TweenJS, Ola, Anime and Motion to tween the same UI. Keep an existing working engine; select by host and ownership, not a showcase. |
| Multi-part precision choreography: gears, robotic arms, SVG path travel | Web GSAP Timeline + inline SVG; `getPointAtLength()` for explicit path sampling, or version-compatible MotionPath tooling | Use one timeline with shared labels/progress, correct viewBox coordinates and teardown. Inspect license/plugin terms and existing dependencies first. Avoid a timer per gear/arm and per-frame framework state. |
| Hundreds–thousands of 2D particles / glowing data streams | Canvas 2D with bounded particle pools and `globalCompositeOperation = 'lighter'`, or PixiJS when its renderer/batching is justified; static SVG shell | Additive light is a visual choice, not status semantics. Cap count/DPR/overdraw, restore blend state, pause hidden loops and profile at target load. Thousands of animated DOM/SVG nodes can stall interaction; Canvas is not automatically free. |
| Genuine 3D or dense concurrent light-strand networks beyond the measured 2D budget | WebGL / Three.js (R3F in an existing React stack) + fragment shaders when appropriate | Profile draw calls, fill rate, shader complexity and GPU memory; lower quality and provide a static/2D fallback. A GPU renderer cannot guarantee DOM responsiveness or low-end smoothness; keep input/state separate and dispose GPU resources. |
| Complex mascot / stateful icon or authored vector asset | Rive for interactive state machines; Lottie for reviewed designer/AE exports | Review runtime/asset licenses and supported features. Budget vector nodes, masks, clipping and resolution; stop hidden playback, handle load failure and provide a static reduced-motion asset. Neither runtime owns business state. |
| Optional tactile micro-audio: industrial click / desktop acknowledgement | Web Audio API synthesis (oscillator/noise/envelope), with no audio-file dependency | Strictly opt-in, user-gesture-gated, rate-limited and governed by a visible mute preference. Honor autoplay restrictions; suspend/clean up the audio graph. No hover/keystroke spam, surprise sound or audio-only feedback in high-frequency B-end work. Native desktop needs a native audio path, not an assumed browser API. |

Separate property/lifecycle ownership explicitly if a specialist is genuinely needed alongside the host engine. Do not introduce an overlapping runtime merely to reproduce a small installed-engine effect. Check installed versions and measure before migrating.

## Product interaction is different from authored media

Manim, Remotion and Motion Canvas serve mathematical/explainer/video composition, not live application input, focus, permissions or safe retries. Two.js is a live 2D graphics renderer, not a video-only tool, but it is not a semantic UI component/navigation system either. gifenc encodes supplied frames; it does not capture the desktop or implement motion. Keep these optional pipelines separate from app runtime dependencies. Use the specialist table in the ecosystem guide for host/licensing limits.

## Three production rules constrain the spectacle

1. **Hard numbers over adjectives.** Replace “silky and futuristic” with a candidate contract: 160ms travel, 8px displacement, no overshoot, one retargetable owner, exact final state, reduced-motion instant endpoint. State dataset/device/build and measured frame cost separately; 60Hz gives 16.7ms and 120Hz 8.3ms for the entire pipeline. Proposed values are not benchmarks or universal tokens.
2. **Visual/logic isolation.** Tune the static component and motion in the existing isolated preview/fixture with deterministic realistic states before wiring business APIs. Keep the same component when integrating, and let application state drive it. The sandbox cannot prove permission, durable write, cancellation or native-host correctness; wire and test those at the real boundary afterward.
3. **80/20 restraint.** Treat 80% crisp, high-contrast functional grid and 20% focal hero/dashboard signature as an attention heuristic, not a pixel quota or a demand for decorative effects. High-frequency客服/中台 workflows may need no signature motion at all. Preserve readable text, stable layout and immediate actions before adding one focal effect; remove it if it competes with the task.

For every retained transition, test reversal at 30%/70%, rapid final intent, third target, cancellation and reduced motion as applicable. Run both deterministic state/geometry assertions and normal-speed host inspection. A standalone animation demo, screenshot or library choice is not production acceptance.
