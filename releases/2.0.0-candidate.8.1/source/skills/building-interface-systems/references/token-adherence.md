# Check the token contract without adding a runtime

Use the existing theme/token source, compiler and linter. This lightweight handoff check borrows baoyu's separation of inspection from transformation; it does not import its compiler, prompts or runtime. A scan reports candidates for review and never rewrites the whole repository automatically.

## One semantic source, platform-specific outputs

1. Locate the approved source: an existing token file, resource dictionary or design-system package. Record its owner, supported themes, scales and generation command. If none exists, agree the smallest source in the project's existing format; do not introduce a second “AI theme” beside production resources.
2. Map primitive → semantic role → component state. `surface`, `text-muted`, `action-primary`, `focus-ring` and `status-warning` carry meaning; “blue-500 everywhere” does not. Include selected/disabled/error and opaque/high-contrast fallbacks.
3. Map those roles into each actual host: Web CSS variables/theme objects; WPF/Avalonia resource keys and shared styles; SwiftUI theme values/assets; Compose theme/dimensions; React Native theme objects. Keep one authoritative value/role definition and generate or explicitly map outputs. Do not require every platform to parse a Web CSS file at runtime.
4. Preserve semantic intent rather than identical numbers. CSS px/rem, iOS pt and Android dp/sp have different scale/accessibility behavior. Platform font metrics and density may need approved variants. Convert color/alpha representations deliberately: CSS `#RRGGBBAA` and common XAML `#AARRGGBB` are not interchangeable.
5. If outputs are generated, use deterministic existing tooling and review the generated diff; avoid editing generated files by hand. If outputs are manually mapped, maintain a small role/value/theme table and check it in the affected host's normal tests/review. No new package is needed for a small map.

## Review candidates in changed components first

When the project keeps a versionable design spec, run `node tools/design-spec.mjs check --spec <design-spec.json> --root <project-dir>` first (source checkout `node tools/design-spec.mjs`; installed `node .ai-design/tools/design-spec.mjs`). It validates semantic token roles, rejects stale generated CSS and missing page links, and scans declared CSS/pages for raw colors, type, spacing/density, radius, shadow, z-index, motion timing, icon and focus values. Exceptions must name exact file + selector + property + value plus reason/scope/reviewAfter; unused or mismatched exceptions fail. The tool does not see JS styles, unlisted pages, computed contrast or whether a semantic role was used for the right purpose; add those checks manually. See [project spec](project-spec.md) for inheritance, propagation and change control.

| Find | Check against | Smallest correct fix |
| --- | --- | --- |
| Literal hex, `rgb()`/`rgba()`, `hsl()`, named colors or native color constructors | Semantic roles across light/dark/high contrast | Reference the existing role. A numerically matching primitive may still have the wrong semantic purpose. |
| Spacing, gap, padding, margin, component heights and radii outside the approved scale | Existing density/type/spacing/radius tokens | Reuse the intended scale value; keep an explicit justified exception for optical alignment, hairlines, safe areas or measured geometry. Do not round every number blindly. |
| `font-family`, `fontFamily`, `FontFamily`, per-view font construction | Approved script-aware font stacks, weights and type roles | Reuse the type role; test Chinese/Latin fallback and large text rather than forcing one unavailable font. |
| Repeated raw values inside hover/focus/selected/disabled variants | Component state contract and theme overrides | Move the shared decision to the owning token/style. Do not create a new token per occurrence to silence a scan. |
| Token exists but is not used, wrong alias or local override | Rendered/computed style or resolved native resource | Correct the consumer or inheritance boundary; declarations alone cannot prove adherence. Check portals, popups and native overlays too. |
| Divergent generated/native mappings | Authoritative role definitions and expected platform differences | Regenerate or update the mapping; document units/theme variants instead of copying values between screens. |

Use the repository's linter or IDE search. For tracked Web/native source, this dependency-free PowerShell command lists common color-literal candidates without changing files:

```powershell
git grep -nEI -- '#[[:xdigit:]]{3,8}|rgba?\(|hsla?\(' -- '*.css' '*.scss' '*.tsx' '*.jsx' '*.xaml' '*.swift' '*.kt' '*.cs'
```

Exit 0 means matches, 1 means none, and greater than 1 means a command failure. Exclude token definitions, generated/vendor files and fixtures from violation counts, not from provenance. The expression is only triage: it can match ID fragments/comments, miss named colors, CSS color spaces, aliases, computed values and native constructors, and cannot resolve semantic use. Search font properties and spacing/radius declarations separately, then compare their values with the actual project scales; no universal regex proves “off-scale.”

## Accept the rendered result and a reviewable handoff

- Render an affected component in default, selected, focus, disabled/error and supported theme/material-fallback states. Inspect computed values/resource resolution and representative narrow/dense/large-text layouts. Check contrast against the actual background; the bundled opaque contrast CLI does not certify alpha/materials.
- For a semantic token change, include at least two different consumers or the shared component preview to catch accidental role coupling. Run the existing theme/style checks; if a generated mapping is part of the contract, check that regenerating it leaves no unexpected diff. When a shared token changes in the project spec, regenerate and prove propagation on at least two declared pages in the real host.
- Record source path/owner, changed semantic roles, mapping/generation command, deliberate exceptions with reason, and inspected states. Keep exceptions scoped to a component or platform with a removal condition. Screenshots support the review; neither a clean literal scan nor a token manifest certifies accessibility or behavior.
