# Preserve the object's origin, not motion for its own sake

Use shared geometry when the same business object becomes a detail surface, card becomes editor, or a control opens an anchored container. Record source ID, source bounds, destination bounds, back destination and focus owner. Match by stable object plus role/origin, never row index; the same item can appear in two lists.

## Choose the smallest transition that explains the change

| Situation | Default | Gate / failure mode |
| --- | --- | --- |
| Card → detail, thumbnail → viewer | One shared image/container; other content appears separately | The object is genuinely the same and both bounds are known. Do not stretch body text between aspect ratios. |
| Button → editor, row → expanded inspector | Same-surface container morph or anchored flyout | Preserve the trigger's location and return focus. Keep an opaque readable surface; movement cannot replace dialog semantics. |
| Frequent tabs, tickets, ledger rows, keyboard triage | Immediate content change; optional short indicator or crossfade | No full-page zoom/slide on every selection. Do not delay reading or block the next input while travel settles. |
| Unrelated destinations, missing/offscreen origin, deep link | Fast cut or restrained crossfade | Do not invent a false spatial relationship or scroll the user just to recover an animation anchor. |
| Reduced motion, unsupported API, expensive renderer | Instant semantic state; optional brief opacity change if tolerated | Navigation, back, focus and persistence must work with zero animation and no completion event. |

Specify proposed timing/displacement numerically in project tokens, then test them. A 180ms container transition is a candidate budget, not a required duration or a measured performance result. Retarget continuous input from presentation position and, for springs, velocity; do not lock navigation behind `isAnimating`.

## Map the relationship into the actual host

| Host | Practical mechanism | Integration boundary |
| --- | --- | --- |
| Web, document/page update | Feature-detected `document.startViewTransition(update)`; pair unique `view-transition-name` values across old/new states | Snapshot transitions are not live draggable components. Commit the route/data change independently of animation success; `ready` can reject while the update still succeeds. Cross-document transitions need supported same-origin navigation and opt-in on both documents. SPA support alone does not establish MPA support. |
| Web, live layout or shared component | Existing Motion `layout` / `layoutId`, scoped with `LayoutGroup` where needed; otherwise a focused FLIP implementation | FLIP measures First/Last bounds, Inverts with a transform, then Plays to the destination. Batch reads/writes; account for scroll, nested transforms and clipping. Do not let CSS, Motion and a manual FLIP loop own the same transform. Preserve keys and isolate different instances' IDs. |
| iOS / SwiftUI | `matchedGeometryEffect(id:in:)` for related views in a namespace; `navigationTransition(.zoom(sourceID:in:))` with `matchedTransitionSource(id:in:)` for supported navigation | `matchedGeometryEffect` is not a universal bridge across independent presentation/window trees. Zoom navigation starts at iOS 18; gate deployment availability and keep normal navigation on older systems. Preserve system back/interactive dismissal. |
| Android / Compose | `SharedTransitionLayout` provides `SharedTransitionScope`; pair `sharedElement(rememberSharedContentState(key), ...)` through the visibility/navigation scope | Use `sharedElement` for matching visual content, `sharedBounds` for a container whose content changes. Modifier order, overlay clipping and unique keys affect results. Match the installed Compose API/opt-in requirements, not a sample from another BOM version. |
| React Native / Expo | Installed Reanimated layout transitions for same-screen reflow; version-supported shared transitions for navigation | Current overview describes `sharedTransitionTag` plus `SharedTransitionBoundary` in 4.8+, while 4.2–4.7 require an experimental flag. Check published/installed Reanimated, Worklets, RN architecture, screens and navigator compatibility together; do not upgrade merely to animate. Expo Go cannot load arbitrary native code. Use a compatible development build and rebuild native dependencies; fall back to normal navigation if unsupported. Native shared transitions are not an Expo Web implementation. |
| Avalonia / WPF | Retain a same-surface container; measure source/destination in one ancestor coordinate space, use a temporary visual/adorner or retained content with shared geometry and render transforms | These frameworks do not share a drop-in `layoutId` API. Avoid repeated full-root swaps and per-frame expensive measure/arrange. Separate popups/native windows have different coordinate/lifetime boundaries; use a correctly anchored flyout or cut instead of pretending an overlay spans them. Test DPI, virtualization, resize, focus scopes and input hit regions in the real host. |

## Reduced motion and ownership apply to the whole transition

- Web: check `matchMedia('(prefers-reduced-motion: reduce)')` before starting JavaScript motion and handle preference changes; CSS alone does not stop a running JS animation. Skip snapshot travel and disable relevant `::view-transition-*` animations under the media query. Keep the DOM/route update and focus change exactly once.
- SwiftUI: use `accessibilityReduceMotion` to select the non-spatial path. Android: respect system animator-duration/reduced-animation settings through supported APIs; no private ticker that bypasses them. Reanimated: use the installed reduced-motion setting/API for both custom and layout/shared paths, not an assumption that every animation inherits it.
- Windows: route the app's animation policy through OS preference handling (WPF can consult `SystemParameters.ClientAreaAnimation`) plus any explicit app reduction setting. Use the actual Avalonia version/platform integration; do not invent a universal setting API. A disabled animation must apply its destination and clean up overlays immediately.
- One operation owns the overlay/snapshot lifecycle. Cancel or supersede it on navigation, unmount, window close and preference change. Clones are decorative, non-focusable and non-interactive; the real destination owns accessibility. Do not leave duplicate accessible content or an invisible input-blocking layer.

## Acceptance covers both directions and missing geometry

Open and return; reverse near 30%/70%, choose a third destination, dismiss during entry, resize/scroll and remove the source through filtering/virtualization. Assert the final object ID, route, panel, scroll/draft retention and focus; inspect normal-speed playback for jumps, stretched type and clipping. Re-run with reduced motion and unsupported-feature fallback. The bundled Web underline fixture proves position continuity only, not these page/container APIs or native shared-transition correctness.

## Version-sensitive sources

Official pages retrieved from Windows over HTTP 200 on 2026-12-18; API mappings were reviewed, not compiled across these native toolchains. Recheck against the consuming project's versions.

- [MDN View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) and [usage / unique names / same-origin navigation](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using).
- [Motion layout and shared layout](https://motion.dev/docs/react-layout-animations). Its comparison with browser transitions is vendor guidance; test the supported browser's current interruption behavior rather than treating that comparison as permanent browser fact.
- [SwiftUI matched geometry](https://developer.apple.com/documentation/swiftui/view/matchedgeometryeffect(id:in:properties:anchor:issource:)) and [zoom navigation](https://developer.apple.com/documentation/swiftui/navigationtransition/zoom(sourceid:in:)).
- [Compose shared elements and bounds](https://developer.android.com/develop/ui/compose/animation/shared-elements?hl=en).
- [Reanimated shared transitions](https://docs.swmansion.com/react-native-reanimated/docs/shared-element-transitions/overview/) and [limitations](https://docs.swmansion.com/react-native-reanimated/docs/shared-element-transitions/limitations/). A current documentation example is not proof that an older Expo SDK ships its native implementation.
