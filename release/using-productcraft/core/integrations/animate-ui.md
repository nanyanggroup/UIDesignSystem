# Animate UI adds animated primitives without owning the product

Inspected on **2026-12-26**: [live site](https://animate-ui.com/), [LLM index](https://animate-ui.com/llms.txt), installation/MCP/accessibility/React docs and [source revision 43ac1f4](https://github.com/imskyleen/animate-ui/commit/43ac1f4d356eb0c2fd162a45d0b4e735a948a5fb). React package **2.5.2** and migration CLI **2.4.0** matched npm metadata. These are a dated compatibility snapshot, not a promise about `latest`. No dependency, registry component or MCP client was installed during inspection.

## Separate primitives, styling, icons and effects

The v2 React package exposes animated headless controls through `@animate-ui/react/primitives/radix-ui`, `base-ui` and `react-aria`, with per-primitive entrypoints. It composes Motion with those libraries' interaction semantics. Existing shadcn-style components retain their visual classes, props and data-attribute contracts while their underlying imports change. Tailwind styles the consuming components; it is not the animation engine. Headless UI belongs to the older v1 architecture, not the inspected v2 React control adapters.

Animated icons have a separate core and trigger/playback layer; reviewed Lucide/Hugeicons files come through the registry. Text, background and gesture/effect primitives serve different jobs from semantic controls. Do not replace a real button with a decorative effect or animate every workbench row. Choose one owner for focus/state and one owner per animated property.

The inspected React peers require React/react-dom **19**, Motion **14 or 15**, and the selected headless adapter (Radix, Base UI or React Aria); some features have additional peers. The CLI requires Node **22.12+**. Inspect the exact package exports/peer ranges and lockfile before adopting; do not upgrade an established app merely to match a showcase.

## Install only after a reviewed migration plan

For an approved compatible React project, the documented package setup is:

```powershell
npm.cmd install @animate-ui/react@2.5.2 motion
```

Resolve the Motion version against the project's existing lockfile and peer constraints. The documented broad migration command is `npx @animate-ui/cli@latest animate all`; start with one component and inspect the plan instead:

```powershell
npx.cmd @animate-ui/cli@2.4.0 animate accordion --dry-run
```

The CLI reads `components.json` and tsconfig aliases, rewrites primitive imports and removes conflicting animation classes. Its source distinguishes Tailwind 3 transform-based centering from Tailwind 4 translate properties. Review those changes, any delete/keep options and local wrappers before allowing writes. Keep a clean diff and rerun the real dialog/accordion keyboard and interruption cases afterward. A dry-run is not proof that every custom component will migrate safely.

## The registry remains, but not for every old primitive slug

Configure shadcn's optional namespace in the existing `components.json`, preserving other fields:

```json
{
  "registries": {
    "@animate-ui": "https://animate-ui.com/r/{name}.json"
  }
}
```

The live registry returned HTTP 200 for `icons-lucide-bell.json` and `buttons-liquid.json`; both declare `@animate-ui/react` and Motion dependencies. It also serves backgrounds, selected styled buttons and Code Block. The old `/r/radix-dialog.json` returned **404**. Use the current item's documented slug, not a remembered v1 registry URL. An approved icon example is:

```powershell
npx.cmd shadcn@latest add @animate-ui/icons-lucide-bell
```

Registry files become application source. Review fetched code, dependencies, aliases and notices; `@latest` is mutable. Test the composed component, not only the upstream preview.

## MCP uses shadcn, not an invented Animate UI HTTP server

The [MCP guide](https://animate-ui.com/docs/mcp) documents shadcn MCP with the registry configured above. It does not publish a bespoke Animate UI HTTP endpoint or a verified fixed list of Animate UI tools. For a supported client, upstream documents:

```powershell
npx.cmd shadcn@latest mcp init --client claude
```

The documented clients also include `cursor` and `vscode`. The stdio server command is `npx` with arguments `["shadcn@latest", "mcp"]`. Client setup writes configuration and requires approval. For other clients, inspect their schema and discover the actual server tool names before selecting a minimal filter. No MCP handshake or client installation was executed here; HTTP registry retrieval is different evidence.

## Accessibility mechanisms still need host verification

The inspected provider defaults reduced motion to the user preference, inherits nested policy and respects an enclosing Motion `MotionConfig` set to `always`. Its media subscription responds to live preference changes. Reduced treatments remove travel/scale or use fades/instant endpoints; recurring icon/effect playback needs static or paused equivalents. Do not force `never` to recover a demo effect.

Preserve headless focus scopes, Escape/outside-dismiss behavior, ARIA relationships, keyboard routes and disabled semantics through wrappers and exit presence. Test focus return, inert closed content, dismissal during entry/exit, 30%/70% reversal, rapid last intent, third targets, live reduced-motion changes and touch without hover. Review hidden/offscreen loop cleanup and test real low-end hardware. Representative source mechanisms and upstream tests were read; the upstream suite, screen readers and catalog-wide compliance were **not** verified.

## Choose by responsibility and license

| Tool | Use it for | Do not delegate |
| --- | --- | --- |
| Existing CSS/native animation or Motion | Small states, custom layout/shared-element transitions, gestures and animation ownership | Business state, permissions, durable writes or native-host acceptance |
| Animate UI | Compatible React controls/icons needing a reviewed animated primitive layer while retaining product styling | A new default visual system, app-wide migration or native WPF/Avalonia/iOS/Android controls |
| affectUI | Selected React AI-run/tool/decision presentation | Actual execution, truthful progress, redaction, safe retry or approval enforcement |
| GSAP + SVG / Canvas/WebGL / Rive/Lottie | Precision timelines, measured scene density, or authored interactive assets | Semantic navigation, accessible alternatives or backend orchestration |

Electron may use the Web layer, but preload/IPC, native dialogs, window lifecycle and packaged-renderer performance still need Electron-host tests. WPF/Avalonia, SwiftUI/UIKit and Compose use native primitives and animation; port the intent, not React source. See the [stack selector](../cheatsheets/motion-patterns.md) and [Motion/affectUI guide](motion-ecosystem.md).

The actual [LICENSE.md](https://github.com/imskyleen/animate-ui/blob/43ac1f4d356eb0c2fd162a45d0b4e735a948a5fb/LICENSE.md) is **MIT plus Commons Clause**, not plain MIT. Commercial application use is permitted subject to its terms/notices; selling or redistributing the components themselves in original form, alone or bundled, is restricted. Review distribution of starter kits/component products with the team's legal owner. No separate authenticated Animate UI Pro source tier was found in the inspected current docs; that does not guarantee every future offering is free. Motion+ and affectUI Pro retain their separate paid boundaries. This system vendors no Animate UI source.
