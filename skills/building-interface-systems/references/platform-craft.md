# Read the platform you are changing

Separate the primary task, selection, text caret and keyboard focus. On cold entry avoid lighting a secondary search field like a second primary action. Inspect the actual focused control and default-button styling independently. Explicit search may focus the input; return restores the originating row by ID or a logical neighbour. Exercise Tab/Shift+Tab, keyboard activation, pointer, IME composition and forced colours. Keep an unobscured focus indicator; never globally suppress outlines or blur on focus. On H5 verify the embedded browser's keyboard, back stack, safe areas and interrupted resume on device.

## Web

Use semantic controls, visible `:focus-visible`, labels, names and announced async feedback. Keep focus visible without confusing it with selection; pointer activation need not add a keyboard-only ring. Dialogs trap focus, close by the supported dismissal keys and return focus to a useful trigger. Closing an overlay must not forward the same click into a destructive control beneath it.

Let text grow. Flex/grid text children often need `min-width: 0` or `minmax(0, 1fr)`. Use tabular figures on changing/compared numbers, not all prose. Reserve image dimensions and loading space without hiding content to mask layout shifts. Support narrow containers as well as screen breakpoints.

## macOS desktop

In the actual Mac app, check the active window, keyboard navigation settings and focus after closing a sheet (AppKit first responder or SwiftUI focus). Trigger the same command from the menu and its shortcut in separate runs. Verify the target document and read back the result after reopening it. Check VoiceOver names and order, Chinese input composition, display scaling and Reduce Motion. If only a Web preview or Windows WPF fixture ran, mark Mac behavior unverified.

## Windows desktop: Avalonia / WPF

Use theme resources and shared styles, not one-off XAML copies of web CSS. Verify actual templates, popups and focus scopes on the UI dispatcher. Preserve title bar drag/resize behavior, Windows keyboard conventions, high contrast, DPI scaling and minimum window size. Test Chinese IME composition: Enter selecting a candidate cannot also submit/search/close.

Translucent acrylic/glass needs an opaque fallback when transparency, composition or remote sessions disable it. Readable content and hit testing win over material effects. Keep CPU/file/network work off the UI thread; marshal bound state to the UI dispatcher. ViewModel-only tests do not exercise routed events, binding errors, templates or native file dialogs.

## Mobile web

Gate decorative hover with `(hover: hover) and (pointer: fine)`. Keep zoom enabled. Test software keyboard, safe areas and landscape; `dvh` for changing app viewports and `svh` for stable first-screen sections have different costs. Set the browser-owned panning axis deliberately; avoid globally suppressing scroll or selection. Use adequate target area and a keyboard alternative to drag-only actions.

## Native mobile / Expo

Follow iOS/Android navigation, back, safe-area, text scaling and permission conventions. Use `npx expo install` to match the SDK if adding a native dependency is required. Check installed Reanimated/Worklets/Gesture Handler versions and architecture before using new APIs. Native tabs/sheets may remove more edge cases than bespoke JS replacements. Screen-reader names and focus order must survive visual transformations. A release build on a real low-end supported device remains the performance authority.
