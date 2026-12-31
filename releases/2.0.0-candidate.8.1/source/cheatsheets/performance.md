# Measure the real expensive path

- State build mode, dataset, hardware, refresh rate and baseline. 60 Hz = 16.7ms/frame; 120 Hz = 8.3ms/frame for the whole render pipeline.
- Web: trace scripting/style/layout/paint/composition. Transform/opacity often avoid layout but are not universally free. Batch layout reads and writes; avoid React state per pointer frame and ancestor CSS-variable updates driving a child.
- Test blur/transparency/shadow/mask cost on supported low-end hardware. Add `will-change` or a new library only when measurement justifies it. Do not equate a smaller blur radius with a performance pass.
- Reserve media/loading dimensions; match skeleton geometry to measured states. Run slow, cold-cache load and delayed interaction responses. Track layout shifts with session windows and separately inspect post-input movement; do not hide content to mask shifts.
- Profile production bundles and loading waterfalls before adding lazy loading. Record gzip initial JS and LCP under the same conditions when load performance is in scope; use field p75 LCP/INP/CLS when available. Do not fabricate field measurements from a lab run.
- Desktop: move expensive work off the UI dispatcher, virtualize when data size warrants it and test GPU/material fallbacks. Browser compositing rules do not describe every XAML renderer.
- Native mobile: check SDK/library architecture, UI-runtime gesture work and release builds on the slowest supported device. Emulation/Expo Go cannot establish device smoothness.
- Run `crafting-interface-motion/references/interruption-performance.md` from the installed skills for affected transitions. Capture traces and report exact limits of the test.
