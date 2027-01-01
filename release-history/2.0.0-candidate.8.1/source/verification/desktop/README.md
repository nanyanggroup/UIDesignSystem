# Windows: test inside the host, then check the OS boundary

[wpf/Harness.csproj](wpf/Harness.csproj) is a runnable .NET 8 WPF fixture with an STA dispatcher, actual controls, routed Click, exact `07`/`A07` result assertions and three rendered PNGs (default, saved, prefixed). The prefixed case rejects a normalizer that passes `07` but strips the `A`. It writes `inspected: false`; record actual inspection separately. It does not pretend to be an OS mouse driver or a product integration.

[Selected handoff fixture](wpf/approved-handoff.json) independently fixes the selected revision, window size, margin, native-control order, action and initial identity. The actual WPF tree is checked against it before the actions. Its approval is synthetic test input, not a user's real product approval; this establishes mapping invariants, not whether a model repeats questions or reopens an approved design. The existing visual layout is unchanged.

From the system root, choose a **new** private output directory:

```powershell
dotnet run --project verification/desktop/wpf/Harness.csproj -- .amp/in/artifacts/wpf-run-01
```

Requires Windows, .NET 8 SDK/WindowsDesktop runtime and an interactive desktop. Do not run native UI automation in Session 0. Close dialogs and keep automation on an isolated test desktop to avoid sending input to a real business application.

## Adapt to WPF / AutoMatePro

Add a project reference in a **test-only** harness. Replace `CreateWindow` with the application's normal window/composition factory and offline dependencies; initialize App resources before showing the window. Use the existing dependency-injection/bootstrap path. Add `InternalsVisibleTo` only to the test assembly when public access is insufficient, not production reflection backdoors.

Find controls by stable names/AutomationId, run on their Dispatcher and exercise bindings/routed commands. Assert the exact business result, dependent panels and persisted artifacts in a temporary output directory. Add the four-item partial case, retry only failed/unexecuted work and check already successful outputs were not written twice. Capture via RenderTargetBitmap for layout; popups/native windows may need separate captures or OS recording.

## Adapt to Avalonia

Use the project's installed `Avalonia.Headless.XUnit`/`Avalonia.Headless.NUnit` version with its existing test app builder, an `[AvaloniaFact]`/equivalent dispatcher test, real control tree and the headless input extension methods supported by that version. For a rendering assertion, enable the package's documented framebuffer capture; a headless no-render backend cannot validate materials. Keep this separate from a desktop-platform run with the real renderer. Do not add the latest Avalonia package into an older app merely to copy a recipe.

In a desktop-platform harness, boot the app on the UI thread, inject offline services at startup, show its real window and use framework-supported pointer/key injection or UI Automation. Check hit testing, focus and actual rendered feedback; a ViewModel-only invocation omits these. Add OS/UI Automation for native dialogs, IME composition, narrator/accessibility, titlebar, high contrast and 100/150/200% DPI. `PostMessage` is not equivalent to real input; `PrintWindow` can return black GPU surfaces. Detect blank captures and use desktop/video capture where necessary.

## Test the real client area and the actual build

Record monitor work area excluding taskbar, OS scale, outer window bounds and measured client area in logical and physical units. Native borders and rounding can change the minimum client area. Test common size, actual OS minimum, design minimum and a constrained work area separately; synthetic harness overrides cannot establish OS behavior. Drag both ways across each responsive breakpoint, then between fractional-DPI monitors (for example 125% and 175%), maximize/restore, and check selection, drafts, focus and anchors. Shrinking a window is not a DPI or phone test.

Use the longest identity and most crowded result/error state in both supported languages. Assert primary-button center hit testing, last-item scroll reachability, popup bounds, input/Tab focus and ability to continue after dismissal, then inspect captures. Do not pass by shrinking all text or hiding overflow. After a language/window-tree rebuild, explicitly check retained queue, selection, draft and output context; active operations cannot silently attach to a new view's context.

Record the launched executable, revision/hash, dependency paths and launch method. Run packaged startup as shipped, not only `dotnet app.dll` or a test factory: bootstrap, native PDF/OCR components, resource loading and caches can differ. When outputs disagree, replay the same offline source in both launch paths and locate the stage before changing thresholds. Verify source identity, content and order independently; equal page counts or an attractive preview do not establish correct output.

For upgrade checks, retain a separate old installation and isolated user-data snapshot before installing the candidate. Exercise upgrade, first launch, settings/data compatibility and the documented rollback without overwriting the only recoverable copy. A local build does not authorize an upload or release; record those delivery boundaries separately.

## Record motion and inspect derivatives

Record a short test-only window/region with approved tooling. With ffmpeg installed, a full-desktop example is `ffmpeg -f gdigrab -framerate 30 -i desktop -t 3 recording.mp4`; it captures everything visible, so use an isolated desktop or a scoped region and avoid private windows. Then run:

```powershell
powershell -NoProfile -File verification/desktop/make-evidence.ps1 -InputVideo recording.mp4 -OutputDirectory .amp/in/artifacts/motion-01
```

Use `-Ffmpeg` for a reviewed portable binary. The helper refuses overwrites and propagates encoder failure. It extracts the first three seconds as a 5×3 contact sheet and GIF; normal-speed recording remains necessary for feel. It cannot create missing recordings or establish product correctness. Inspect output before recording a visual pass in the [acceptance slice](../../templates/acceptance.md).
