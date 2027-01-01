# Practice probes for judging visual and interaction quality

These exercises isolate one judgement so a team can practise seeing it. They are teaching examples, not product defaults or measured specifications. Use the team's real content where possible and record what changed in the observer's judgement.

## 1. Grouping by proximity versus framing

Show two images with a shared caption. Keep images and total whitespace fixed; move the caption closer to one image, then to the middle. Ask an uninformed viewer which image the caption belongs to. Failure: the caption is paired with the wrong image, or a long caption/narrow width breaks the grouping. Fix spacing/placement or add explicit figure IDs; do not rely on a border by default.

## 2. Same colour on different surfaces

Place the same grey chip over light and dark backgrounds, then connect the two chips with a strip of the same colour. Ask which looks lighter before and after joining. Then test real status text on each surface and measure contrast separately. Failure: a selected/warning state disappears on one surface, or ordinary text outshines an alert. Visual comparison and numeric contrast are separate checks.

## 3. Optical size of icons and brand marks

Draw a square, circle and tall rectangle with equal bounding height on a 24-unit grid; compare them in a large row and at toolbar size. Switch between equal-height and optical-size shapes (for example circle diameter larger than square side). Failure: an unselected toolbar icon looks selected, or a brand mark outshines the page title. Brand marks follow approved clear space/minimum size, not icon grid rules.

## 4. Mixed script and ambiguous values

Set one Chinese title/body with real Latin IDs, amounts, dates and units (for example `Q7`, `1,680 m`, `O0–I1`, `−12,345.60`, `9/99 → 10/99`). Change only the Latin/numeric scale, then inspect at original size and 200% text. Failure: numerals look louder than the name, ambiguous `O/0` or `I/1` cannot be told apart, dates/amounts wrap inconsistently, or fallback changes weight. Probe actual fonts and weights on the host, then inspect; this is not a universal ratio.

## 5. Identity under crop and reorder

Show two similar parts/documents with different revision IDs and captions; crop or reorder them so the caption/identity cue is separated. Ask which belongs to which and what should be verified. Failure: a shape similarity or position is mistaken for identity. Keep the revision/ID attached to the object; never let a deformation or animation imply two different objects are the same.

## 6. Previewing the affected range before commit

Place a selection box across a grid of holes/items. Toggle "fully inside" versus "touching" without moving the box; ask the user to predict which items will change before committing. Provide undo and a non-drag path. Failure: a confirmation dialog asks "are you sure" without showing the different affected items, or preview disappears before commit. The preview should show scope on the object; it is not a generic modal.

## 7. Track overlap, staging and reversal

Set three elements with durations 280/160/140 ms and compare serial, overlapping and simultaneous start times at a fixed paused timestamp (for example 220 ms). Then reverse a moving element at a chosen time and compare zeroing velocity versus carrying velocity. Failure: the whole sequence finishes sooner but the name is unreadable at the moment it matters, or reversal jumps position/feels blocked. Controlled time here proves timing relationships only; normal-speed host inspection and user reading are separate.

## 8. Late responses and shared-element return

Simulate three queries for stores A/B/A with the third (A sold out) being current; enumerate return orders and see which answer the UI adopts (accept only the current request generation). Separately open an item from two lists, reorder/filter, then return: match by object identity + origin, not row index or title alone. Failure: a late response overwrites the current store/object, or the returning transition points at another item.

## How to use a probe

State the one decision under test, keep everything else fixed, record the observer's first judgement before explaining the intended answer, then implement and re-observe. A probe result is a local observation, not a rule for all products; if it suggests a reusable rule, record it via `templates/knowledge-change.md` and test a benefiting case plus an unchanged control.
