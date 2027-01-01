# Industrial vision and equipment training

For a controlled drawing itself, start from the authorised revision and drawing standard. Trace each view, datum, dimension, unit and tolerance back to its source. Mark conflicts for resolution, never infer a manufacturing dimension from pixels. Compare the exported sheet at target scale with the controlled input and record revision, reviewer and disposition. Without a qualified sign-off, deliver a review draft only. For chip-equipment training keep tool, recipe revision and simulator events separate from live controls; stop when the instructor's approved procedure is missing.

Use for industrial image/document recognition, CAD/assembly review tools and simulator/training products. These two domains share object identity and evidence discipline, but their success and failure costs differ. Read only the relevant section and always ask the responsible engineer/instructor to confirm controlled source rules.

## Industrial image recognition and inspection tools

- Start from a real, authorised workpiece, drawing or record: its source version, unit/basis/tolerance (when applicable), and who signs off. If a dimension, tolerance, revision or view correspondence is missing, stop and ask for the controlled source; never fill the gap by appearance or interface defaults.
- Separate object identity from view similarity: the same physical instance can appear in several views, and similar shapes can be different instances at another assembly position. Name how identity is established (controlled ID, view relation, revision) and keep a route back to the source and coordinates. No deformation animation may imply two different parts are the same.
- Define full containment versus contact, including tangency and coordinate space. Preview hits on the source before release. Show how replace/add/subtract combines hits with prior selection, which objects are locked or excluded and exactly which IDs can change. Recheck revision, permission and locks at commit; on drift show the difference and require a fresh preview. Read back changed and untouched objects, then undo and compare with the original.
- Test a single-pointer path without dragging (e.g. tap opposite corners) separately from keyboard operation. Compare hold-to-pan with a latched tool: lose focus mid-hold, release outside, return and predict the first drag. Clear transient capture on blur; make persistent mode visible.
- Keep selection, focus, viewed object and final output plan distinct. A later selection change invalidates stale previews; late results or a changed version cannot alter another object's output.
- Representative proof uses approved but unseen drawings/pieces: compare missed parts, duplicate counts, wrong splits, traceability, undo and time against the current process. Human/domain sign-off on correctness comes before efficiency or visual preference. Reference public work such as [Shapr3D design history](https://support.shapr3d.com/hc/en-us/articles/11567903089180-History) and [Onshape selection](https://cad.onshape.com/help/Content/Home/selection.htm) for the relationship between selection and scope, not for screen layout.
- Formal engineering drawings are controlled documents: without the controlled model, version, unit, datum/tolerance basis and responsible reviewer, return them for review; do not guess values. Applicable standards (for example ASME Y14.5) apply only when the project invokes them.

## Equipment training and simulation

- Preserve the judgement the learner must make. Practice may allow pause, hints and replay; assessment removes extra hints, reveals no pre-lit correct control, and keeps real equipment signals/interlocks as the authority. A simulator that lights the right button can train button-following, not diagnosis.
- The instructor/domain owner supplies the authorised panel, procedure, alarm/interlock logic, assessment objective and variants. If those are missing, do not invent alarm meaning, action order or timing. Simulated faults are labelled and isolated from production control systems.
- Use unseen abnormal variants for transfer: record what the learner looked at, which cue they cited, what they changed, and how they recovered. Separate practice performance from assessment; do not claim a simulator pass equals on-machine authorisation.
- Research does not define one universally best fidelity: a meta-analysis of troubleshooting training found no single fidelity level clearly best ([PubMed 35815520](https://pubmed.ncbi.nlm.nih.gov/35815520/)). Choose fidelity for the decision being trained and verify with the instructor.

## Shared boundary

Do not treat AutoMatePro or an existing prototype as the visual/functional benchmark. It is a business context to assess with real tasks; the new interface must stand on its own evidence. Keep safety, operational correctness, domain validation and visual review as separate records.
