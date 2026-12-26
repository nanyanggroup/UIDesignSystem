---
name: verifying-product-interfaces
description: "Verifies UI changes through real actions, independent outcome assertions, persistence and inspected evidence. Use after editing web, Avalonia/WPF desktop, or Maestro/Expo mobile interfaces."
---

# Prove the reachable task in the final host

Before editing, write the expected outcome independently of implementation, including must-include, must-exclude and unresolved business facts. Choose a case that a plausible wrong implementation would fail. Use `.ai-design/templates/acceptance.md` when installed; read [evidence rules](references/evidence.md). Keep first-attempt results separate from retries and source/demo checks separate from the packaged product.

1. Reproduce the failing scenario on unchanged code where practical. Record the revision, fixture, runtime, viewport/DPI and result. Use isolated test data and output directories.
2. Implement one coherent change. Run the same scenario through real controls. Assert affected data and dependent feedback, not only a screenshot or ViewModel command.
3. Cover the primary path and its affected failure/cancel/retry path, keyboard/IME where relevant, rapid interruption and reduced motion. Check actual artifacts or persisted readback after reload/restart for writes.
4. Capture affected states. Open and inspect every capture used to support a visual claim. Inspect motion at normal speed and key frames. A screenshot path existing proves no visual result.
5. After fixing a finding, rerun its full path and nearby regression controls. Separate automated assertions, visual inspection and tests blocked by missing tools/devices.

Installed recipes live under `.ai-design/verification`: `web/README.md` (Playwright), `desktop/README.md` (in-process WPF/Avalonia and ffmpeg), `mobile/README.md` (Maestro/Expo). They are adapters, not a claim that this project is already integrated. Do not report their example fixture as verification of the user's product.

Report what passed, the evidence inspected, what remains unverified and the delivery state. Do not create another thread or claim independent review unless a separate reviewer actually ran it and the task permits that.
