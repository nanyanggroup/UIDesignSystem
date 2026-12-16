# Verification is an edit-and-test loop

Pick the actual host: [Web / Playwright](web/README.md), [Windows desktop](desktop/README.md), or [Mobile / Maestro and Expo](mobile/README.md). These recipes separate runnable scaffold checks from product integration. No recipe writes to production or enables a remote service by default.

Write an [acceptance slice](../templates/acceptance.md) before editing. Reproduce → edit → drive real controls → assert outcomes and readback → capture → personally inspect → fix → rerun. Keep the same fixture for before/after. Name what the driver bypasses: a routed WPF event is not an OS mouse click, and a mobile-sized browser is not a phone.

Run the application's normal tests alongside the UI slice. Keep only regression tests for public behavior callers rely on; screenshots, traces and scratch scripts need not become permanent tests. Evidence must never be auto-marked inspected. Report unrun checks as blocked.
