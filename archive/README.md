# Original files remain recoverable

The upgrade preserves **35 original files byte-for-byte**. [originals.sha256.json](originals.sha256.json) records each original path, its preserved location and SHA-256. `node scripts/validate.mjs` from the repository root verifies all entries on every check.

| Original material | Preserved location | Status |
| --- | --- | --- |
| Optimized local skill, 12 files | [design/designing-product-interfaces](../design/designing-product-interfaces/SKILL.md) | Untouched original; canonical production rules are now in `skills/` |
| Older glass-oriented skill, 11 files | [design/designing-product-interfaces-glass-old-version](../design/designing-product-interfaces-glass-old-version/designing-product-interfaces/SKILL.md) | Untouched original; not installed alongside canonical skills |
| Original root README | [baseline/README.md.txt](baseline/README.md.txt) | Preserved before replacing the entry point |
| Original AGENTS template | [baseline/AGENTS.md.txt](baseline/AGENTS.md.txt) | Preserved before shortening and making it directly usable |
| Original ignore rules | [baseline/gitignore.txt](baseline/gitignore.txt) | Preserved before narrowing `.amp` ignores |
| Three research docs, four prompts, finance case study and prototype | Their original `docs/`, `prompts/`, `case-studies/`, `prototypes/` paths | Historical; never installed or automatically loaded |

The two local originals shared the same skill name. Installing both would create ambiguous or duplicate activation. Keeping them separated under `design/` makes provenance visible without adding both to agent discovery. Their shared HTML labs and contrast scripts remain present, including identical copies. Only the small contrast CLI is also copied into the canonical component skill.

Historical files retain original whitespace and dated claims. They are evidence, not the current operating policy; use the [current entry point](../README.md) and [audit](../docs/system-audit.md). The preservation validator intentionally does not reformat immutable originals. `.gitattributes` preserves source/baseline bytes and the historical CRLF document across Windows checkouts. No external repository was imported into this archive.
