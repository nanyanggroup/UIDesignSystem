# Render the type and brand specimen before the page

Use this when a new product/page is being designed or a visual direction is being replaced. It is not a font-swap checklist: token counts and visible row counts do not establish hierarchy, texture or brand fit. The specimen is a pre-design artifact that must be rendered and personally inspected before product markup is changed.

## 1. Probe the host, not the declaration

- Launch the actual host/browser at the target viewport and inspect the key text nodes with the platform's rendered-font API. On web with Edge/Chromium use CDP `CSS.getPlatformFontsForNode`; equivalent platform inspectors are fine for native hosts. Record each role's computed size, weight, line-height, actual family/postscript face and bounding box.
- Check that the family covers the script actually shown. A Latin display font such as Palatino falls back to a CJK serif such as Noto Serif SC for Chinese text even when the CSS looks "serif only for display". Check weights against installed faces: `Microsoft YaHei UI` has Light/Regular/Bold, so CSS `500`/`600` may resolve to Regular/Bold rather than a real Medium/Semibold. Do not claim a weight the host cannot render.
- Separate observed symptoms from causes. Record a before file and screenshots before editing any page. Missing fonts, fallback chains, synthetic weights and inheritance overrides are different causes.

## 2. Write the specimen brief and render it

- Use real-length content: longest title, long organization/contract names, exact IDs such as `07` and `A07`, amounts, dates, mixed Chinese/Latin and punctuation at wrap boundaries.
- State the first-glance object and the next action in one sentence. On a review/list page the working records and failure/next action should win; the brand app bar stays secondary. The page title must be stronger than the wordmark, and the wordmark must not compete with the title.
- Render a single page containing: the candidate task state at target width, the full type scale, the mark + wordmark lockup, alignment lines, color hierarchy and a sample single-surface row group. Use the actual token source where possible; keep specimen-only annotations outside the product frame. Compare with the applicable platform type ramp (for example Windows 11 14/20 body, 12/16 caption, 28/36 title; Apple HIG hierarchy via size/weight/color) and at least one verifiable shipped product in the same attention pattern.
- Define actual weights and optical ratios, not only ratios in prose. Example for this project: title 28/36 700; wordmark 18/24 700; item 15/22 500; body 14/22 400; caption 12/17 400; status 12/17 500; numeric 13/18 500 with tabular figures. Mark box 28 px with a 17 px inner shape, 8 px lockup gap; mark/title ≤ 1.15 and title/wordmark ≥ 1.35.
- Ask what changes the decision between adjacent records. For reading one record, stack its name and context on a shared edge. For comparison, align the distinguishing values under stable headings. Try identical names with different units, then different names with the same unit. Reject emphasis that only repeats a constant. Keep scope and necessary simulation or safety disclosures visible; move reviewer narration outside the frame.
- A full-width selection surface can meet the edge. Its first and last readable marks need breathing room inside the visible edge, after rails, focus rings and clipping. Inspect actual glyphs, not just aligned column boxes. Reserve indicator space before selection; keep the text stationary when focus and selection move independently. Test the shortest number and the longest label at the narrowest supported width.
- Derive minimum row height from the line box, vertical insets, separator and platform hit target. Let long text grow the row. Inspect the ink inside each box: compare mark and wordmark at actual size, align icon strokes to the label, and test the entire control target. A text arrow depends on font fallback; native picker affordances need a separate check with the picker open.

## 3. Approve one review state before reuse

- Render at 1280×800, 960×640, 200% text and with the real long name; inspect original-scale crops of the brand/title/list, not only a full-page thumbnail. Check the default and one failure/retry/completion state where relevant.
- Judge first glance, hierarchy, texture, optical alignment and whether the page looks like a real product or a template. Fix the specimen until the review state passes; then move the shared tokens/components into the actual review page and inspect it again. Only then inherit the same approved components into other pages. Do not edit all pages first and rationalize afterwards.
- Record the approved choices in the project design spec/record with evidence and non-applicability. Product palette/fonts/layout remain product decisions; do not turn them into universal defaults.

## 4. Automated checks and their boundary

- On web, `node verification/evaluation/verify-typography.mjs --root <dir> --page <page.html> --out <new-dir>` probes the reference UI's actual CJK faces, scale, weights and mark proportions. It expects stacked name/meta by default. For a comparison proof use the scoped column contract in `templates/design-spec.md`; displace a late key and blank another, then verify a wrapped name still passes. These reference thresholds do not apply to every brand or platform.
- Run deliberate negative copies: serif fallback that looks fine in CSS declarations; all roles forced to one size/weight; an oversized logo/wordmark; name and metadata forced inline. Clean and defective copies both run; the check must reject the defect without rejecting the approved page.
- These checks cannot decide whether the page has taste, whether the chosen typeface fits the brand, or whether a real reader understands it. First-glance beauty, color balance, real reading and normal-speed motion still require human inspection.
