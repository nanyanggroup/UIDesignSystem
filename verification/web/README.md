# Playwright: runnable fixture, then a product adapter

This package exercises a deliberately small local fixture. It proves that the recipe launches a browser, uses semantic locators, rejects `A07` for exact `07`, checks readback after reload, dismisses a dialog repeatedly and checks interruptible tab travel. It checks focus/console/overflow and captures default, saved, preview and tab states. It does not test AutoMatePro, AichaNexus or a server-side write.

From this directory on Windows PowerShell:

```powershell
npm.cmd ci
npm.cmd test
```

Node 22+ and installed Edge are the default. If using Chrome set `$env:PW_CHANNEL='chrome'`. For a downloaded Chromium instead, remove `channel` from the config and run `npx.cmd playwright install chromium`; review any downloads first. The test server binds loopback and Playwright owns its lifecycle. Evidence defaults to ignored `test-results`; set `EVIDENCE_DIR` to a private output directory as needed.

## The interruption fixture checks position and final intent

Five tests run across desktop, phone-width emulation and reduced-motion projects (15 cases). A semantic three-tab control changes selection/panel on intent. Its 600ms linear Web Animations API underline starts each replacement from the **rendered position**, not the previous target. This deliberately simple transition demonstrates position continuity, not velocity-preserving spring physics.

The driver pauses/seeks the browser's real animation to exactly 30% and 70%, verifies position against independently measured tab geometry, reverses and checks continuity at replacement time zero within 0.75 CSS pixels. It then resumes normal playback and waits for the final endpoint and no remaining animations. A separate case retargets to a third tab mid-flight and checks the new panel/selection immediately. No fixture-only clock or application test hook substitutes for rendering.

The reduced-motion project must actually report the configured media preference and select endpoints without travel. Another case switches the preference on during a paused 70% transition, verifies cancellation/settlement, then uses End to select/focus the final tab without animation. Captures include interrupted and settled states; an interrupted underline intentionally trails the already selected destination.

This is a fixed-viewport teaching fixture. It does not implement resize retargeting, drag/re-grab, spring velocity, five rapid animated toggles, gesture cancellation or physical-device performance. Add those at the actual product boundary when relevant. The five Escape cycles remain dialog/focus checks, not motion timing evidence.

## Adapt once in the real project

Use its existing Playwright setup if present. Replace `webServer.command`, `baseURL`, entry route and locators with the real app. Seed data at the supported API/fixture boundary, not by changing UI HTML. For writes, assert API/storage/file contents after reload, not a label alone. Use stable roles/labels; use explicit test IDs when roles cannot distinguish business objects.

Add the affected partial failure/cancel/retry cases from the [acceptance slice](../../templates/acceptance.md). Assert successful records are not replayed on retry. Add IME composition, permissions and 200% text if relevant. For Electron use the existing `_electron.launch` host and real window rather than testing a detached webpage.

For interruption, adapt the fixture's independent geometry and final-intent assertions to the actual animation engine. For native/spring/gesture paths, also check velocity, re-grab and drag cancellation; deterministic seeking alone cannot establish those. For cold-load stability use Chromium CDP cache disable/network throttling before navigation and a Layout Instability observer with session-window CLS; record interaction shifts separately, including those excluded by `hadRecentInput`. Save traces/video and inspect them. Do not use `networkidle` as universal readiness for polling/streaming apps.

Run all supported browsers/devices in the product CI, not only this scaffold's Edge matrix. Open saved captures before marking visual inspection complete. A phone viewport is still desktop browser emulation.
