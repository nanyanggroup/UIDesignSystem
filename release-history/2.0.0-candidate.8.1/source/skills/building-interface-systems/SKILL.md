---
name: building-interface-systems
description: "Builds cohesive project tokens, components and accessible product layouts in the existing stack from an approved spec or chosen direction. Use for new pages, design-system handoffs and consumer or dense enterprise UI across web, desktop and mobile."
---

# Build from the project's source of truth

## Required

Read the project's design spec (`design-spec.json` schema 2 / `DESIGN.md`), generated tokens, existing theme resources, component contracts and approved shape before adding anything. Inherit approved semantic roles/components and extend them before adding parallel tokens or a second UI library. Every page uses one shared token source and never reselects style. Read [platform craft](references/platform-craft.md) for the affected host only. A chosen prototype transfers constraints, not its browser runtime, demo data or controls into native production. The route sets deliverable/platform/stage/risk; a local fix reopens only the changed rule.

## Conditional

同名对象可分别办理时，用稳定 ID 绑定一次授权和限制。若多条检索路径指向同一件，只留一条记录、多个入口。先看项目原有控件；缺少合适实现时，打开 `design/atlas/action.html`。其中 `data` 每项只承载一次独立操作，`scopes` 只决定可见性，分组标题不参与写入。可移植原生对话框与回焦，不能继承示例的业务、品牌或权限。替换数据时同时替换 `copy`、计数单位、动作句和存储键。离线单机示例没有并发控制，生产写入必须按服务端真值核权和回读。

个人可逆记录操作 `design/atlas/mark.html`。移植按 ID 单向设置、独立撤销、切范围重算和回焦，不移植视图。由同一份事实生成来源、范围汇总和可反查的结果。用同名异物与同物异名验证：遮掉备注仍能配对，撤销一件只改变关联的汇总。窄屏把必须一起辨认的内容整组重排。保持操作位置稳定，授权窗关闭后原坐标不触发另一项。不加定时透明层。确认窗内双向 Tab 循环，取消回原对象；查询变化销毁旧授权。

For lists, action areas and overlays, apply [visual craft](references/visual-craft.md) even when reusing an approved shell. When choosing among similar objects, use `templates/lookup-proof.md` to budget the distinguishing evidence in the real window before styling. Reject a variant that hides it, even if the canvas improved.

For a new page or spec inheritance read [project spec](references/project-spec.md). For an incoming prototype use `templates/design-handoff.md` (installed `.ai-design/templates/design-handoff.md`) to recover selected revision, spec version, proportions, states and unresolved items. If baoyu-design/Open Artifacts or superpowers-zh participates, read `integrations/skill-coexistence.md` and reuse stage approvals without inventing later ones.

For settling/changing a versionable spec use `templates/design-spec.md` (schema 2: every decision records `kind` spec/preference/assumption, tradeoff, counterexample, reversal condition, applicability, status and evidence). For token handoff, cross-platform mapping or suspected raw values read [token adherence](references/token-adherence.md). For read-only JSON/CSS token or explicit component-source inventory use `engineering/source-inventory.md` and its CLI; a hash does not prove compilation/rendering. For visual polish, hierarchy, concentric radii, elevation, icons or Chinese/Latin typography read [visual craft](references/visual-craft.md). For a new page or visual overhaul read [typography and brand](references/typography-and-brand.md) and render `templates/typography-specimen.md` with the host's actual fonts before editing; probe actual rendered fonts/weights with CDP or platform equivalent. For React animated primitives read `integrations/animate-ui.md`; preserve the styled component and its semantic owner.

## Work

Derive the system from approved normal, dense and high-loss examples plus a rejected one. Trace identity → semantic role → required and forbidden component combinations → task layout and its exit condition → scoped exception. Derive breakpoints from minimum readable content and actions, not device names. Give a new page only this record, not a screenshot; if it needs an invented rule, revise the shared owner or document the exception before scaling.

1. Map primitive values → semantic roles → component states. Include text, surfaces, separators, action, focus, success, warning/error and theme/contrast/material fallbacks. Reuse the project's scales; do not mandate one palette, font or material.
2. Build the task's reusable parts in the real framework using native controls or accessible primitives; a custom select must earn its keyboard/focus/screen-reader/touch maintenance cost. Keep component contracts beside code: props/content limits, states, keyboard/pointer/touch actions, tokens, examples and tests; use the existing preview/story mechanism.
3. Inherit the spec and choose layout by task. Try a shelf for discovery, aligned rows for repeated comparison; reject either if it hides required values. For JSON/CSS add the page, load shared tokens and run `node tools/design-spec.mjs check --spec <design-spec.json> --root <project-dir>`; fix raw values or add only exact scoped exceptions. For native hosts check theme resources, build and actual rendering. Prove shared changes on at least two pages and test inheritance on an unseen page/state.
4. Render real Chinese/Latin text, IDs and reachable states at narrow widths and 200% text. For new typography or identity inspect a specimen at original scale first. Compare stacked metadata against aligned columns: choose stacks for reading one item, columns if repeated comparison suffers. Keep critical amounts intact and identities recoverable. Reserve space for persistent actions and scroll to the final row. Keep demonstration controls and reviewer notes outside production.
5. Check opaque sRGB contrast with `scripts/contrast.mjs` where applicable; keep keyboard focus visible/unobscured, reduced motion meaningful and native host constraints (WPF/Avalonia Dispatcher/DPI, touch/safe area) respected. Use `crafting-interface-motion` for motion and `refining-interface-copy` for wording; verify in the final host with `verifying-product-interfaces`, recording design review, user task validation and engineering automation separately.

## Provenance

Read distribution `docs/` or `archive/` only to investigate a source or change a rule. Linked references do not require recursive reading. Stop when the affected component contract, spec check and host acceptance have evidence; report unverified platforms and unrun checks.
