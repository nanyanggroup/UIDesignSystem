# Typography and brand specimen brief

Fill this before changing product page markup; keep the rendered specimen beside the project's design record. The sample implementation is `verification/design-system/typography-specimen.html` (installed under `.ai-design/verification/design-system/`). Read `skills/building-interface-systems/references/typography-and-brand.md` (installed `.ai-design/skills/building-interface-systems/references/typography-and-brand.md`) for the method.

## Host reality (measured, not assumed)

- Host/platform, browser/runtime and viewport:
- Measurement tool (for web: Edge CDP `CSS.getPlatformFontsForNode`; attach report/crops):
- Font families actually installed for the required scripts; families/weights that are missing or fall back:
- Declared versus real weight faces for each key role (do not call a synthetic/fallback weight a real one):

| Role | Text sample | Declared family/size/weight/line-height | Actual family/face | Bounding box | Decision |
| --- | --- | --- | --- | --- | --- |
| Brand mark |  |  |  |  |  |
| Wordmark |  |  |  |  |  |
| Page title |  |  |  |  |  |
| Item name |  |  |  |  |  |
| Metadata |  |  |  |  |  |
| Primary action |  |  |  |  |  |

## First-glance brief

- Primary user/task:
- First object the eye should land on:
- Next action:
- What must stay secondary (brand wordmark, navigation, explanatory notes):
- Real-length content used (long name, mixed Chinese/Latin, exact IDs, amounts/dates):

## Decisions to settle in the specimen

- Type scale and actual weights for title, wordmark, item, body, label, metadata, status, numeric:
- Line heights, left alignment edge, column definitions and metadata placement:
- Two original-size renders with one difference, same data/state/viewport. Which pair is easy to confuse? Repeat with the distinguishing value held constant and note where to reverse the choice:
- Line box + insets + separator vs hit target; measured row before/after wrapping, final visible row at fractional scale:
- Mark box / inner shape / wordmark / title optical ratios and clear space:
- Color hierarchy (canvas, raised surface, text, muted text, border, brand/action, focus, success/warning/danger) and contrast checks:
- Grouping and spacing (single-surface rows vs cards, dividers, padding, section gaps):
- Reviewer notes removed; version, risk, simulation and delivery status that users still need:
- Product-specific decisions that must not become shared defaults:

## Render and approval gate

- For components: isolated sample and full decision frame, same revision and data. What identifies the pair after hover, selection or a saved status? Which evidence must remain visible and usable? Record width/height arithmetic including gaps, and where the alternative layout takes over.
- Rendered specimen file/screenshot(s): 1280×800, 960×640, 200% text, original-scale crops:
- First review scenario rendered to acceptable quality before reuse:
- Inspected by / date / remaining visual concerns:
- Shared tokens/components promoted to the review page, then other pages (files/commands):

## Automated and negative checks

- Command: `node verification/evaluation/verify-typography.mjs --root <dir> --page <page.html> --out <new-dir>`
- Clean result and measured actual fonts:
- Negative controls run (serif fallback, collapsed scale/weights, logo dominating title, inline name/meta) and observed failures:
- Unverified by automation (first-glance appeal, brand fit, real reading, normal-speed motion):
