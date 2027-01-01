# Read-only sources, explicit synchronization

Run `node .ai-design/tools/source-inventory.mjs --help` after installation (source checkout: `node tools/source-inventory.mjs --help`). Node 22+ is sufficient; no packages, build, network or external skills run. The source repository remains read-only. The inventory maintainer owns the output; the source-code owner owns tokens/components. Generated inventory is evidence, not a second editable design system.

## Supported inputs

Supply a source root and a JSON config located inside it. Config version 1 contains `tokens` (relative JSON/CSS paths), `components` (relative JSON manifest paths), and `owner` (the human/team maintaining the source). Only these explicit files and declared component files are read. Paths cannot escape the root or traverse symlinks/junctions. Output must be outside the source root, including through linked parents. Do not use this to traverse unreviewed giant repositories.

JSON tokens support nested objects with literal `$value` or `value`, including structured literal values. Flat string/number/boolean leaves are also inventoried. Alias strings such as `{color.brand}` and CSS `var(...)` are recorded as unresolved, not evaluated. CSS supports one literal `--name: value;` declaration per line; unsupported/multiline/duplicate declarations fail or are marked unresolved, not silently compiled. No Sass, JS/TS expressions, computed theme, XAML evaluation or runtime token resolution is claimed. Use native platform exporters to produce reviewed JSON when needed.

Component manifests contain an array `components` of `{ "name": "Button", "path": "src/Button.tsx", "export": "Button" }`. The tool records source hash and location, not a claim that the export exists, compiles, renders or is accessible. It does not execute imports. Duplicate identities fail. Real bundle mounting, native control behavior, themes and dependency closure still need the actual host's build/preview/tests.

## First run and incremental check

Create a config such as `{ "version": 1, "owner": "Product UI team", "tokens": ["theme.json"], "components": ["components.json"] }` with actual paths. Run:

```text
node .ai-design/tools/source-inventory.mjs --source <source-root> --config inventory-input.json --out <separate-inventory-directory>
```

The tool writes `snapshot.json` (source identity, config/file hashes, token/component provenance and unresolved items), `delta.json` (added/changed/removed records), and `.inventory-state.json` (last generated output hashes). Re-run with `--check` to report drift without writes: exit 0 unchanged, 1 source drift, 2 invalid input or local output conflict. Normal execution writes a new snapshot only after all checks. Removed records remain explicit in delta; no product token or component is ever deleted by the tool. Review removals before changing a product or publishing a design system.

If any generated output was edited, deleted or replaced with a link, refuse all updates. Preserve it and the source. Resolve by reviewing the local edit into its authoritative source or by choosing a new empty output directory; there is no force-overwrite option. An unrelated pre-existing output directory is not adopted. Keep approved snapshots in project history for rollback, with source revision/build evidence added by the maintainer. Hashes establish bytes, not semantic or visual correctness.

## From inventory to a maintained artifact

Use native project components/previews first. A prototype receives the selected revision, state contract and token/component mapping via [design handoff](../templates/design-handoff.md); it never becomes production merely by looking correct. For an OA design system, use OA's own reviewed from-code procedure and real component bundle when available. OA's installed-system synchronization is a later hop, not this extractor. Record who maintains the source, inventory, prototype and final product, and which copy is read-only. Do not auto-sync over local edits or create competing token authorities.
