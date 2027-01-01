# Multi-end consumer products: one object, several surfaces

Use when the same consumer product appears on phone, desktop, Web or tablet. Route to this file only for consumer/multi-surface tasks; it is not a visual theme or a component kit.

## Keep the object and saved intent stable across surfaces

- Define the product object and the user's saved intent once (for example a note, booking, basket line, draft or collection). Each surface renders the same identity and semantics even when layout and gestures differ.
- Preserve the source instance and role, but resolve the current object there. Open A from search, switch to B, reorder, return to B in search, not A or a recommended B. If B vanished, restore focus to a valid container without a false shared transition.
- For repeated comparisons test a stable preview against reopening detail; count lost places and context switches. For occasional lookup collapse it if keeping it hides the data being compared.
- Separate first use, repeated use and interrupted return. A first launch may orient and show one useful next action; after data exists, the working object takes the space. Do not keep onboarding cards, empty hero art or tutorial copy above daily work.
- The same account/sync context may update another surface. Show sync/pending/conflict/offline states as facts, never as fake success. Late or out-of-order sync results must not overwrite newer local intent; resolve by operation/version identity before retrying writes.

## Platform differences are real, not skinning

- Shared tokens express semantic role (text, action, focus, success, warning, danger), not identical CSS sizes. Native iOS/Android/desktop controls keep platform navigation, keyboard, text scaling, safe areas and permission behavior; Web widgets are not proof of native behavior and vice versa.
- Give every core task a keyboard/non-gesture route where the platform supports it. Touch targets are at least 44 CSS px/pt or 48 dp on Android; check hit area and reach, not only icon size.
- Test each surface's actual constraints: software keyboard/safe area on mobile, narrow/large-text desktop windows, offline/weak network, back/restore and OS reduced-motion settings. A phone-width browser emulation is not a device test.

## Domain reference and boundaries

Illustrative cases such as [Things 3](https://culturedcode.com/things/) and [Bear](https://bear.app/) are useful for studying calm hierarchy, inline editing and sidebar/list relationships; they are not layout templates. Do not copy their brand, spacing numbers or materials. If the main problem is finding a store or completing a purchase, prioritise that task over a brand-first homepage story. Keep brand recognition and task success as separate observations (see `skills/exploring-design-directions/references/web-and-visual-communication.md` and `skills/verifying-product-interfaces/references/review-and-validation.md`).

## Acceptance focus

Use one real task with realistic local text, long names and a non-default state on each target surface: first use → add/change → leave/interrupt → return/resume → finish → read back. Record where the object, selection, draft or viewport was lost, where the surface forced a wrong platform habit, and what was not tested on real hardware.
