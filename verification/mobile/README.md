# Mobile: adapt the real app, then run on a device

[smoke.yaml](smoke.yaml) is a Maestro adapter for a test build exposing stable accessibility IDs. It intentionally has **no fake passing mobile app** bundled. Replace its account IDs and strings with the actual product's fixture and persistence contract. `Saved 07` after relaunch must come from durable readback, not a cached success label. Seed an isolated account before the flow and define a safe reset; do not add `clearState` before the relaunch assertion.

With the CLI, app and device already installed:

```powershell
maestro test -e APP_ID=com.example.yourapp --test-output-dir .amp/in/artifacts/maestro-run verification/mobile/smoke.yaml
```

Maestro local iOS requires macOS/Xcode; Windows cannot run an iOS simulator. For Windows Android, check the current Maestro platform support: use its supported WSL2/Android ADB bridge or cloud flow if the native CLI is unsupported. Do not claim success from YAML parsing or assume an Android emulator is attached. `adb devices` and `maestro --version` are prerequisites. Keep authentication out of the YAML and source control.

## Expo integration

Use the project's existing SDK, development build and test IDs (`testID` on the controls). Run `npx.cmd expo-doctor` for dependency diagnostics, then the project's Android/iOS build command. Installing a missing native dependency uses `npx.cmd expo install <package>` to match the SDK. Expo Go and a development build are useful for functionality, not release performance.

Expo automation tools can boot/install an available build, find views, tap/type/scroll and take screenshots when connected. Discover the actual connected tool names and schemas; do not invent an MCP server or assume a tool grants store upload permission. Maestro's reusable flow remains the source-controlled acceptance driver; use Expo tools to investigate failures, not to silently replace assertions.

Add affected failure, cancellation, background/resume, offline/reconnect, back/navigation, large text, software keyboard/safe-area and screen-reader cases. Use platform motion/reduced-motion settings and verify result/state, not just a moving image. For gestures record and try flicks, reversals and re-grab on physical supported hardware. Use release builds on the slowest supported device for frame timing. Save sanitized screenshots/recordings and inspect them; note hardware cases still blocked in the [acceptance slice](../../templates/acceptance.md).
