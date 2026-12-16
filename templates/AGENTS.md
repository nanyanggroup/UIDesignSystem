# Project UI engineering

- Before UI work, read `PRODUCT.md` and `DESIGN.md` if present. Preserve approved task structure, business IDs, components and theme resources unless the requested change requires otherwise.
- Load only the skill for the current task: `shaping-products`, `exploring-design-directions`, `building-interface-systems`, `crafting-interface-motion`, `refining-interface-copy`, or `verifying-product-interfaces`. Do not load every reference or the historical research corpus.
- Keep selection, keyboard focus and the viewed object distinct. Define persistence, cancellation and retry scope before changing an async or batch workflow.
- Use project tokens and native/accessibly implemented controls. Test Chinese/Latin text, long IDs and compared amounts in the actual layout. Consumer personality and workbench density follow the product task; neither mandates a particular palette, font or material.
- Before editing, write independent acceptance cases. After editing, drive the real controls and assert affected data, dependent feedback and durable readback. Do not replay successful writes on retry.
- For visual or motion changes, inspect captures from the final host, including affected non-default states. Run rapid reversal, Escape/focus and reduced-motion checks when those behaviors change. A dismiss gesture must not activate destructive content beneath an overlay.
- Use `.ai-design/verification/web/README.md`, `desktop/README.md` or `mobile/README.md` for the affected platform. Treat templates as adapters; passing a sample fixture does not verify this product.
- Report tests run, captures actually inspected and blocked hardware/platform checks separately. Same-agent review is self-review. Record approved reusable taste decisions once in `DESIGN.md` with their reason.

## Project commands

- Before first use, record the actual launch, targeted test, type/build, fixture/reset and evidence-directory commands in this section. Read `.ai-design/templates/project-setup.md`; do not invent missing commands or treat this template as configured.
