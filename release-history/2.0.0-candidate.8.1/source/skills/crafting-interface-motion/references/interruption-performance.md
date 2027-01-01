# Try to interrupt it before calling it finished

For each open/close, expand, tab swap or drag:

1. Reverse near 30% and 70% of the measured transition duration.
2. Toggle five times rapidly, then assert the **last intended state**, not merely no exception.
3. Switch to a third tab/view while the first transition is running.
4. Press Escape during entry/exit, then Tab. Check closed content is not focusable and focus returns correctly.
5. Grab a moving surface, cancel a pointer, lose capture, background/resume and resize. Check no jump, stuck overlay or stale callback.
6. Run reduced motion and keyboard equivalents. Closing a modal must consume its dismissal gesture without activating a destructive control beneath it.

Use a controlled clock/animation time where available to hit boundaries. Real-time waits alone are nondeterministic; also record a normal-speed attempt to judge feel. State tests and motion inspection answer different questions.

When a component wraps animated/headless primitives, keep their focus scope, ARIA relationships and disabled behavior intact. Assert that exiting content becomes unfocusable, Escape returns focus without click-through, and a live reduced-motion change cancels travel without waiting for a missing completion callback. Exercise touch/keyboard without hover and stop hidden icon/background loops. Upstream accessibility claims do not establish these properties in your composed host.

## Measure the expensive path

60 Hz provides 16.7ms per frame; 120 Hz provides 8.3ms for the entire pipeline. Capture a trace on supported hardware under realistic data/CPU load. Separate scripting, style recalculation, layout, paint and composition. Transform/opacity often avoid layout; they are not a guarantee of GPU acceleration or free rendering.

Batch reads before writes. Avoid framework state updates per pointer frame and inherited CSS-variable changes on large ancestors for a child transform. Avoid permanent `will-change`; justify layer promotion from a trace. Test blur, translucent surfaces, masks and shadows on a low-end device, Safari where supported, and desktop GPU fallback. A blur under 20px can still be expensive.

For Expo, keep gesture updates in the supported UI runtime and cross back to application logic at semantic events, not every frame. For Avalonia/WPF, profile dispatch/render work and GPU fallback rather than applying browser rules literally. Version-gate Motion/Reanimated APIs; do not convert upstream version notes into universal bans.

Linear motion is useful for constant progress/time, spinners or marquees when those are justified. Spring, easing and duration values must match units and APIs in the actual host. Pure fades and instant transitions are valid choices, including for reduced motion.
