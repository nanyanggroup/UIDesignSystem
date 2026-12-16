# Playwright: runnable fixture, then a product adapter

This package exercises a deliberately small local fixture. It proves that the recipe launches a browser, uses semantic locators, rejects `A07` for exact `07`, checks readback after reload, dismisses a dialog repeatedly, checks focus/console/overflow and captures three states. It does not test AutoMatePro, AichaNexus or a server-side write.

From this directory on Windows PowerShell:

```powershell
npm.cmd ci
npm.cmd test
```

Node 22+ and installed Edge are the default. If using Chrome set `$env:PW_CHANNEL='chrome'`. For a downloaded Chromium instead, remove `channel` from the config and run `npx.cmd playwright install chromium`; review any downloads first. The test server binds loopback and Playwright owns its lifecycle. Evidence defaults to ignored `test-results`; set `EVIDENCE_DIR` to a private output directory as needed.

## Adapt once in the real project

Use its existing Playwright setup if present. Replace `webServer.command`, `baseURL`, entry route and locators with the real app. Seed data at the supported API/fixture boundary, not by changing UI HTML. For writes, assert API/storage/file contents after reload, not a label alone. Use stable roles/labels; use explicit test IDs when roles cannot distinguish business objects.

Add the affected partial failure/cancel/retry cases from the [acceptance slice](../../templates/acceptance.md). Assert successful records are not replayed on retry. Add IME composition, permissions and 200% text if relevant. For Electron use the existing `_electron.launch` host and real window rather than testing a detached webpage.

For interruption, measure the real duration, reverse at 30% and 70%, try a third tab mid-flight, cancel drag and assert final intent. The fixture's five Escape cycles check dismissal and focus, **not** those timing/velocity cases. For cold-load stability use Chromium CDP cache disable/network throttling before navigation and a Layout Instability observer with session-window CLS; record interaction shifts separately, including those excluded by `hadRecentInput`. Save traces/video and inspect them. Do not use `networkidle` as universal readiness for polling/streaming apps.

Run all supported browsers/devices in the product CI, not only this scaffold's Edge matrix. Open saved captures before marking visual inspection complete. A phone viewport is still desktop browser emulation.
