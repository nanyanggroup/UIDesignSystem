# Playwright: runnable fixture, then a product adapter

This package exercises a deliberately small local fixture. It proves that the recipe launches a browser, uses semantic locators, distinguishes `07`/`A07`/no-match `7`, preserves the saved ID across an unsaved query and reload, dismisses a dialog repeatedly and checks interruptible tab travel. It checks focus/console/overflow and captures default, saved, preview and tab states. It does not test AutoMatePro, AichaNexus or a server-side write.

`design-system.spec.mjs` runs in the separate `design-system` project. It drives the specimen and two example pages, runs the product, batch and CDP-rendered typography verifiers on clean and deliberately broken copies (including serif fallback, collapsed type scale/weights, oversized logo, inline metadata and a residual empty-list border), proves semantic token changes propagate to both pages in computed styles, checks library topic links carry scope without a recommendation shelf, rapid selection, reduced motion, and first-screen visibility at narrow/200% sizes including long names. Use `npx.cmd playwright test --project=design-system` to run this project only.

## Keyboard lookup followed by a write

Run `node ../evaluation/verify-input.mjs scenario.json` here after installing the pinned dependencies. Use a disposable offline HTML fixture, no external scripts or storage. Put the JSON beside the page:

```json
{"html":"page.html","input":"#search","query":"A07","review":"#confirm","records":"#ledger .id","expected":"A07","confirm":["Enter"]}
```

Start with no committed rows. `records` selects one exact ID per committed row across **all** records, not the current selection or a success notice. `review` must be visible after release. `confirm` lists fresh keys ending in consent. For an existing Playwright page call `checkHeldEnter(page, scenario)` from `verification/evaluation/verify-input.mjs`. Keep the original lookup key from activating the next control, including its browser default. Preserve other repeats such as arrow navigation.

Exit 1 blocks a premature, missing, duplicate or wrong write. Exit 2 means unverified (missing scenario, dependencies or unreachable review). Only exit 0 passes this path. The checker samples DOM records through 800 ms after consent. For delayed or remote writes verify the authoritative ledger separately. Never replay against production.

## Run the fixture suite

From this directory on Windows PowerShell:

```powershell
npm.cmd ci
npm.cmd test
```

Node 22+ and installed Edge are the default. If using Chrome set `$env:PW_CHANNEL='chrome'`. For a downloaded Chromium instead, remove `channel` from the config and run `npx.cmd playwright install chromium`; review any downloads first. The test server binds loopback and Playwright owns its lifecycle. Evidence defaults to ignored `test-results`; set `EVIDENCE_DIR` to a private output directory as needed.

## The interruption fixture checks position and final intent

Six tests run across desktop, phone-width emulation and reduced-motion projects (18 cases). A semantic three-tab control changes selection/panel on intent. Its 600ms linear Web Animations API underline starts each replacement from the **rendered position**, not the previous target. This deliberately simple transition demonstrates position continuity, not velocity-preserving spring physics.

The driver pauses/seeks the browser's real animation to exactly 30% and 70%, verifies position against independently measured tab geometry, reverses and checks continuity at replacement time zero within 0.75 CSS pixels. It then resumes normal playback and waits for the final endpoint and no remaining animations. A separate case retargets to a third tab mid-flight and checks the new panel/selection immediately. No fixture-only clock or application test hook substitutes for rendering.

The reduced-motion project must actually report the configured media preference and select endpoints without travel. Another case switches the preference on during a paused 70% transition, verifies cancellation/settlement, then uses End to select/focus the final tab without animation. Captures include interrupted and settled states; an interrupted underline intentionally trails the already selected destination.

A five-retarget case pauses the real browser timeline between rapid inputs, verifies each new animation's starting position and checks the final overview/panel and idle timeline. It catches input locks and destination resets, but controlled seeking does not measure normal-speed feel or a real user's input timing.

This is a fixed-viewport teaching fixture. It does not implement resize retargeting, drag/re-grab, spring velocity, gesture cancellation or physical-device performance. Add those at the actual product boundary when relevant. The five Escape cycles remain dialog/focus checks, not motion timing evidence.

## Adapt once in the real project

Use its existing Playwright setup if present. Replace `webServer.command`, `baseURL`, entry route and locators with the real app. Seed data at the supported API/fixture boundary, not by changing UI HTML. For writes, assert API/storage/file contents after reload, not a label alone. Use stable roles/labels; use explicit test IDs when roles cannot distinguish business objects.

Add the affected partial failure/cancel/retry cases from the [acceptance slice](../../templates/acceptance.md). Assert successful records are not replayed on retry. Add IME composition, permissions and 200% text if relevant. For Electron use the existing `_electron.launch` host and real window rather than testing a detached webpage.

For interruption, adapt the fixture's independent geometry and final-intent assertions to the actual animation engine. For native/spring/gesture paths, also check velocity, re-grab and drag cancellation; deterministic seeking alone cannot establish those. For cold-load stability use Chromium CDP cache disable/network throttling before navigation and a Layout Instability observer with session-window CLS; record interaction shifts separately, including those excluded by `hadRecentInput`. Save traces/video and inspect them. Do not use `networkidle` as universal readiness for polling/streaming apps.

Run all supported browsers/devices in the product CI, not only this scaffold's Edge matrix. Open saved captures before marking visual inspection complete. A phone viewport is still desktop browser emulation.
