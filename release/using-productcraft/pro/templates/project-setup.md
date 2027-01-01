# Connect ProductCraft to one project

The shortest path is install → reload → invoke `using-productcraft` with the real task. The outer using-productcraft folder contains one discoverable entry and all its resources, not application code, dependencies, MCP, servers or global settings. Record the actual build/launch/test/reset commands from the project; the installer cannot invent them.

Keep approved requirements, theme sources, selected design and answered questions in existing project records (PRODUCT.md/DESIGN.md only if the project uses them). Use the [handoff](design-handoff.md), [execution record](execution-record.md) and [acceptance slice](acceptance.md) when no equivalent exists. Native components and the project's previews come first. Name the maintainer of each source, inventory, prototype and final product; declare simulations and read-only copies.

## Design spec and page inheritance

Settle a versionable project spec for new products/pages with [design-spec.md](design-spec.md): brief and unverified assumptions, evidence and tradeoffs, layered decisions (`universal` / `platform` / `product` / `experimental` with applies/does-not-apply), semantic tokens, button states, exceptions and change/rollback rules. Store the machine-readable spec beside the project's existing design source (`design-spec.json`, `design-spec.example` at `verification/design-system/design-spec.json` in the distribution) and generate one shared `tokens.css` with `node tools/design-spec.mjs emit --spec <spec> --css <tokens.css>` (source: `node tools/design-spec.mjs`).

Every new page reads and inherits the current spec/tokens/components; it does not reselect style, and only a real task difference adds a decision. Register declared pages in the spec, load the generated stylesheet, run `node tools/design-spec.mjs check --spec <spec> --root <project-dir>`, and use only exact scoped exceptions (file + selector + property + value + reason + scope + reviewAfter). A shared token change requires regeneration, a passing check and rendered/test propagation on at least two pages. Before new or redesigned UI, render the pre-design specimen using `templates/typography-specimen.md` and the host's actual fonts; on web run `node verification/evaluation/verify-typography.mjs --root <dir> --page <page.html> --out <new-dir>` and inspect original-scale crops. Token counts and visible row counts are not design acceptance. The runnable example and its evidence boundaries are documented in `verification/design-system/README.md`; adapt it as a teaching fixture, not as your product's acceptance. For human-viewable motion evidence, `node verification/design-system/record-demo.mjs --out <new-dir>` records a normal-speed browser walkthrough with script-only reading pauses; do not add waits to the product itself.

## 单目录安装

复制整个 using-productcraft 或在外层 using-productcraft 解压源运行 `node manage.mjs install <skills父目录>`，重载并明确调用 using-productcraft。旧名对应 `skills/<name>/guide.md`。校验用 check，升级用新包的 upgrade，回退用 rollback，卸载用 uninstall，恢复用 restore；参数均为同一个父目录。先保留原包和项目备份。遇到旧版、链接或本地改动，停止并人工核对，不强制覆盖。按需合并 [AGENTS 模板](AGENTS.md)，把资源路径写成实际安装路径。经验按 [变更记录](knowledge-change.md) 试用，不自动晋级。

## Optional external tools keep one phase owner

If OA or superpowers actually participates, use [coexistence](../integrations/skill-coexistence.md). Reuse the existing selected revision and stage approvals. ProductCraft provides engineering itself when external skills are absent. An OA editable artifact does not replace the native application, a source inventory does not prove a real component renders, and a tested example does not establish business-project acceptance.
