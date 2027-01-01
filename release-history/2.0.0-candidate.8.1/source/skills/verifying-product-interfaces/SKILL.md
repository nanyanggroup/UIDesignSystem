---
name: verifying-product-interfaces
description: "Verifies UI changes through real controls, independent outcomes, durable readback and personally inspected evidence. Use after editing web, desktop or mobile interfaces, specs, motion or copy; keeps design review, user task validation and automation separate."
---

# Prove the reachable task in the final host

## Required

Before editing separate **design review** (human judgment), **user task validation** (real users, unseen samples) and **engineering automation** (state/readback). Define required and forbidden outcomes and unknowns. Hide paths and condition labels. Test inherited and unseen states, shared-spec propagation and platform boundaries. Separate first attempts, retries, demos and packaged builds by revision, fixture and host. Reuse evidence only for unchanged scope.

## Conditional

核对取图早于初稿，同尺寸看原件、候选、实装局部及整窗。查真实字体、光学中心、键鼠焦点、触屏文案与动效打断。绝对专业判断和相对胜负分开；错写、遮挡依据、不能恢复一票否决。无批准不晋级。

控件变成结果后，用下述模块 `checkFocusPath(page, [[按键, 预期焦点选择器], …])` 走到相邻操作，再 Shift+Tab 走回，撤销后核对回焦。不要把只能用脚本聚焦的文字当作可返回的停靠点。能按完与每步焦点可见分开记。

涉及「下一项」时先定义可办、未完成和时间边界。用受控时钟在边界前后核对具体 ID；再固定时间，依次完成、刷新、撤销，检查同刻并列、受限和没有候选。不能只按时间排序，也不要从被测函数生成期望值。

在三个隔离触摸上下文运行下述模块的 `checkTouchPair(page,{first,next,read,expected})`。next 分别省略、指向撤销、指向旁项。read 返回持久 ID 和授权状态；expected 是首击、次击、刷新三次预期。核对 hits。窄屏用 `checkRowSpace(行定位器,文字选择器,操作区选择器,最小净空)` 测实际行框，页面不溢出仍可能列间相撞。

跨对象写入用 `verification/evaluation/verify-action.mjs` 的 `checkAction(page,{target,act,read,expected})`。target 是唯一定位器；act 发真实输入，read 独立回读受影响与未变的 ID、总数和焦点；expected 从业务样本预先列出。分别试同名不同权限、同坐标连点、弹层双向 Tab 和退出回焦、切换筛选后撤销、提示尚在时再次核对。用 `textCovered(文字定位器,提示层定位器)` 筛查遮挡，再看过渡帧。另开一次授权验证合法反向操作。读不到、定位不唯一、空证据算未验；异常时保留现场，不自动重放写入。

For lookup use `templates/lookup-proof.md`. Check suffixes, locations and keyboard access at minimum width. For keyboard writes run `node verification/evaluation/verify-input.mjs scenario.json` (installed: prefix `.ai-design/`) or its host tool. Hold Enter through lookup: zero writes until release and separate consent, then one correct ID. Test double-click and repeated confirmation separately. Escape each layer. Check next Tab. After correction, commit, undo and switch use `page.evaluate(checkTransition, {focus, expired})` from `verification/evaluation/checks.mjs` with a focus selector and stale `{selector,text}` pairs. DOM is not speech.

For component, overlay or image-revision reviews use `skills/building-interface-systems/references/visual-craft.md` and [evidence](references/evidence.md). Inspect the local component and the full decision frame **before** applying. For stills alone report visual findings and drift; skip runtime steps and leave behavior unverified.

If baoyu-design/Open Artifacts or superpowers-zh participates, read `integrations/skill-coexistence.md`; reuse development test results with their scope, add missing real-host/state/visual/user checks rather than repeating ceremonies or treating preview as product acceptance.

Read [evidence rules](references/evidence.md) for per-case recording and [review and validation](references/review-and-validation.md) for visual, user or high-risk claims. For JSON/CSS projects run `node tools/design-spec.mjs check --spec <design-spec.json> --root <project-dir>` (installed `.ai-design/tools/design-spec.mjs`) when decisions/pages change. For Web typography changes use `verification/evaluation/verify-typography.mjs` with compatible hooks from `verification/evaluation/README.md` and inspect original-scale crops. For native UI check actual glyph fallback and weight in the host, not Edge CDP. Use only the relevant recipe from `verification/web/README.md`, `verification/desktop/README.md` or `verification/mobile/README.md`.

## Work

Test first-glance recognition without narration. Give reviewers task constraints and procedures before judging business consequences. Separately ask a representative user to achieve the outcome on an unseen equivalent case without naming the control, count or expected result. Record first wrong turn, help, recovery and independent final readback. A missing lane stays unverified. A screenshot of two blue outlines proves competing emphasis, not autofocus: inspect the active element and keyboard path before diagnosing it.

1. Reproduce the failing/primary scenario on unchanged code where practical; record revision, fixture, runtime, viewport/DPI and result. Use isolated/headless data and output directories. By default run only headless or isolated checks; do not pop desktop windows, steal focus or drive the user's mouse unless explicitly authorized.
2. Run the same scenario through real controls. For object choices inspect the initial candidate and exclusions before confirming, then cancel and verify the return point. Replay the reported key sequence in the list and editor. Assert affected data, dependent feedback and readback after reload/restart. Cover affected failure/retry, identity (`07` vs `A07`), rapid interruption, superseded results, IME, reduced motion and offline/reconnect where relevant. Preview/dry-run does not prove a write.
3. Capture default and each changed non-default state in the actual host at target widths, 200% text, real content incl. long names/IDs/amounts; open and inspect every capture used for a visual claim at original scale. Check working records visible in first viewport, bottom bars not covering records, failure name/reason/recovery visible, completion showing result/warnings without retry prompts/empty placeholders or alert-colored borders. Inspect motion at normal speed and key frames; never insert product-side artificial delays to make a recording readable.
4. Compare approved and actual full frames and crops at equal scale. Record reviewers, observations before intent and subjective judgments. Mark any missing user task **unverified**.
5. Rerun the full path and nearby controls. Report delivery, blockers and unverified risks by evidence lane. Automation cannot prove aesthetics, brand fit or comprehension. Do not open another thread. Only claim independent review if a separate reviewer ran.

## Provenance

Read distribution `docs/` or `archive/` only for source investigation or rule changes. Static links/sample passes do not prove model reads, triggers or user understanding; model/blind evaluation needs separate approval and prepared non-leaking materials. Stop reading when the changed contract, three evidence lanes and acceptance have evidence.
