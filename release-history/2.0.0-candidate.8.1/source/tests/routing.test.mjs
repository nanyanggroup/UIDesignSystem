import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { routeTask, validateRoutingConfig, loadRouting } from '../tools/route.mjs';
import { validate } from '../scripts/validate.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const routeCli = (...args) => spawnSync(process.execPath, [path.join(root, 'tools/route.mjs'), ...args], { encoding: 'utf8' });
const blindCli = (...args) => spawnSync(process.execPath, [path.join(root, 'docs/blind/blind-entry.mjs'), ...args], { encoding: 'utf8' });

function temp(t, prefix = 'productcraft-route-') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function writeSpec(dir) {
  fs.copyFileSync(path.join(root, 'verification/design-system/design-spec.json'), path.join(dir, 'design-spec.json'));
}
const refPaths = plan => [...plan.references.required, ...plan.references.conditional].map(item => item.path);

test('object lookup proof follows the decision, not every screen or copy repair', () => {
  const task = { deliverable: 'customer-service', platform: 'web', stage: 'proof', risk: 'medium', change: 'redesign', flags: ['objectLookup'] };
  const proof = 'templates/lookup-proof.md';
  for (const stage of ['proof', 'verify']) {
    const plan = routeTask({ ...task, stage });
    assert.ok(plan.references.required.some(r => r.path === proof && r.stage === stage));
  }
  assert.ok(!refPaths(routeTask({ ...task, flags: [] })).includes(proof));
  assert.ok(!refPaths(routeTask({ ...task, deliverable: 'copy-fix', change: 'local-fix', stage: 'change' })).includes(proof));
  const verify = { ...task, stage: 'verify', flags: ['objectLookup', 'affectsState'] };
  const tool = 'verification/evaluation/verify-input.mjs';
  assert.ok(refPaths(routeTask(verify)).includes(tool));
  assert.ok(!refPaths(routeTask({ ...verify, flags: ['objectLookup'] })).includes(tool));
  assert.ok(!refPaths(routeTask({ ...verify, platform: 'ios' })).includes(tool));
});

test('small copy fix stays narrow, high risk escalates review, and local UI fix skips exploration', () => {
  const low = routeTask({ deliverable: 'copy-fix', platform: 'web', stage: 'change', risk: 'low', change: 'local-fix', known: ['task'] });
  assert.deepEqual(low.skills, ['refining-interface-copy', 'verifying-product-interfaces']);
  assert.deepEqual(low.steps.map(step => step.id), ['change', 'verify']);
  assert.equal(low.exploration.triggered, false);
  assert.equal(low.exploration.directions, null);
  assert.ok(!low.skills.includes('shaping-products'));
  assert.ok(!low.skills.includes('exploring-design-directions'));
  assert.ok(!refPaths(low).some(ref => /direction-exploration|design-spec\.md|typography-brand|visual-craft/.test(ref)));
  assert.equal(low.evidence.designReview.status, 'advisory');
  assert.equal(low.evidence.userTaskValidation.status, 'advisory');
  assert.equal(low.evidence.engineeringAutomation.status, 'required');
  assert.deepEqual(low.questions, []);
  assert.equal(low.references.provenance.sourceOnly, true);
  assert.ok(low.references.provenance.paths.every(ref => !refPaths(low).includes(ref)));

  const high = routeTask({ deliverable: 'copy-fix', platform: 'web', stage: 'change', risk: 'high', change: 'local-fix' });
  assert.equal(high.evidence.designReview.status, 'required');
  assert.equal(high.evidence.userTaskValidation.status, 'required');
  assert.ok(refPaths(high).includes('skills/verifying-product-interfaces/references/review-and-validation.md'));
  assert.deepEqual(high.steps.map(step => step.id), ['change', 'verify']);

  const localUi = routeTask({ deliverable: 'consumer-product', platform: 'web', stage: 'build', risk: 'low', change: 'local-fix', approvedSpec: true });
  assert.deepEqual(localUi.skills, ['building-interface-systems', 'verifying-product-interfaces']);
  assert.deepEqual(localUi.steps.map(step => step.id), ['build', 'verify']);
  assert.equal(localUi.exploration.triggered, false);
  assert.ok(!refPaths(localUi).some(ref => /direction-exploration|product-definition/.test(ref)));
});

test('motion routes to motion and verification while standalone film stays external', () => {
  const motion = routeTask({
    deliverable: 'motion', platform: 'windows-desktop', stage: 'change', risk: 'medium', change: 'bugfix',
    flags: ['affectsState', 'sharedElement', 'effectSelection', 'reactAnimatedPrimitives']
  });
  assert.deepEqual(motion.skills, ['crafting-interface-motion', 'verifying-product-interfaces']);
  assert.deepEqual(motion.steps.map(step => step.id), ['change', 'verify']);
  assert.equal(motion.exploration.triggered, false);
  for (const ref of [
    'skills/crafting-interface-motion/references/motion-choreography.md',
    'skills/crafting-interface-motion/references/spatial-continuity.md',
    'cheatsheets/motion-index-40.md',
    'verification/desktop/README.md'
  ]) assert.ok(refPaths(motion).includes(ref), ref);
  assert.ok(!refPaths(motion).includes('verification/web/README.md'));
  assert.ok(!refPaths(motion).some(ref => /animate-ui/.test(ref)), 'React primitives must not load on Windows desktop');
  assert.equal(motion.evidence.designReview.status, 'required');
  assert.equal(motion.evidence.engineeringAutomation.status, 'required');

  const web = routeTask({ deliverable: 'motion', platform: 'web', stage: 'verify', risk: 'low', change: 'local-fix' });
  assert.deepEqual(web.steps.map(step => step.id), ['verify']);
  assert.ok(web.references.conditional.some(item => item.path === 'integrations/animate-ui.md'));

  const film = routeTask({ deliverable: 'film', platform: 'display', stage: 'change', risk: 'medium', change: 'new-feature' });
  assert.equal(film.route, 'external-film');
  assert.deepEqual(film.skills, []);
  assert.equal(film.external.required, true);
  assert.ok(!film.skills.includes('crafting-interface-motion'));
  assert.ok(!refPaths(film).some(ref => /crafting-interface-motion|motion-choreography|interruption-performance/.test(ref)));
  const playback = routeTask({ ...film.input, stage: 'verify', flags: ['effectSelection'] });
  assert.deepEqual(playback.steps.map(s => s.id), ['verify']);
  assert.deepEqual(playback.skills, []);
  assert.match(playback.evidence.engineeringAutomation.scope, /帧序/);
  assert.ok(refPaths(playback).includes('cheatsheets/motion-index-40.md'));
});

test('proof isolates a supplied direction; a high-risk local fix keeps the domain gate without discovery', () => {
  const task = { deliverable: 'industrial-vision', platform: 'windows-desktop', stage: 'proof', risk: 'high', change: 'new-feature' };
  const proof = routeTask(task);
  assert.equal(proof.steps[0].id, 'proof');
  assert.ok(proof.references.required.some(r => r.stage === 'proof' && r.path.endsWith('typography-specimen.md')));
  const site = routeTask({ ...task, deliverable: 'website', platform: 'web', stage: 'brief' });
  assert.ok(site.references.required.some(r => r.stage === 'brief' && r.path.endsWith('reference-study.md')));
  assert.ok(!refPaths(routeTask({ ...site.input, stage: 'verify' })).includes('templates/reference-study.md'));
  assert.ok(!refPaths(proof).some(p => p.endsWith('direction-exploration.md')));
  const fix = routeTask({ ...task, stage: 'build', change: 'local-fix', flags: ['affectsState'] });
  assert.deepEqual(fix.steps.map(s => s.id), ['build', 'verify']);
  assert.ok(fix.references.required.some(r => r.stage === 'build' && r.path.endsWith('industrial-and-training.md')));
  const poster = routeTask({ ...task, deliverable: 'poster', platform: 'print', stage: 'verify' });
  assert.equal(poster.exploration.representativeProof.required, false);
  assert.doesNotMatch(poster.evidence.engineeringAutomation.scope, /控件|持久化|评图|受众/);
  assert.match(poster.evidence.engineeringAutomation.scope, /裁切/);
  assert.deepEqual(poster.skills, []);
  assert.ok(!refPaths(poster).some(p => /acceptance.md|product-definition|platform-craft/.test(p)));
});

test('new consumer product requires brief, distinct directions, proof, spec, build and verify', () => {
  const full = routeTask({ deliverable: 'consumer-product', platform: 'cross-platform', stage: 'brief', risk: 'medium', change: 'new-product' });
  assert.deepEqual(full.skills, ['shaping-products', 'exploring-design-directions', 'building-interface-systems', 'verifying-product-interfaces']);
  assert.deepEqual(full.steps.map(step => step.id), ['brief', 'explore', 'proof', 'spec', 'build', 'verify']);
  assert.equal(full.exploration.triggered, true);
  assert.equal(full.exploration.directions.min, 2);
  assert.equal(full.exploration.directions.max, 3);
  assert.deepEqual(full.exploration.directions.mustDifferBy, ['layout', 'information-order', 'interaction']);
  assert.equal(full.exploration.directions.colorOnlyIsNotDirection, true);
  assert.equal(full.exploration.directions.polishAfterChoice, true);
  const stageFor = suffix => full.references.required.find(r => r.path.endsWith(suffix)).stage;
  assert.equal(stageFor('product-definition.md'), 'brief');
  assert.equal(stageFor('direction-exploration.md'), 'explore');
  assert.equal(stageFor('typography-specimen.md'), 'proof');
  assert.equal(stageFor('design-spec.md'), 'spec');
  for (const ref of [
    'skills/shaping-products/references/consumer-multi-surface.md',
    'skills/exploring-design-directions/references/direction-exploration.md',
    'skills/building-interface-systems/references/typography-and-brand.md',
    'templates/typography-specimen.md',
    'templates/design-spec.md',
    'tools/design-spec.mjs',
    'skills/verifying-product-interfaces/references/review-and-validation.md',
    'templates/acceptance.md'
  ]) assert.ok(refPaths(full).includes(ref), ref);
  assert.equal(full.evidence.userTaskValidation.status, 'required');
  assert.ok(full.constraints.some(item => item.includes('AutoMatePro')));
  assert.equal(full.questions.length, 4);
  assert.ok(full.evidence.engineeringAutomation.cannotProve.includes('审美'));

  const known = routeTask({
    deliverable: 'consumer-product', platform: 'web', stage: 'brief', risk: 'low', change: 'new-product',
    known: ['user', 'task', 'business-consequence', 'unknowns']
  });
  assert.deepEqual(known.questions, [], 'already answered topics must not be asked again');

  const buildNoSpec = routeTask({ deliverable: 'consumer-product', platform: 'web', stage: 'build', risk: 'medium', change: 'new-product' });
  assert.deepEqual(buildNoSpec.steps.map(step => step.id), ['brief', 'explore', 'proof', 'spec', 'build', 'verify']);
  assert.ok(buildNoSpec.warnings.some(item => item.includes('视觉语言尚未解决')));
});

test('approved project spec is inherited; new pages skip exploration and missing spec triggers it', t => {
  const dir = temp(t);
  writeSpec(dir);
  const detected = routeTask({ deliverable: 'consumer-product', platform: 'web', stage: 'build', risk: 'medium', change: 'new-page' }, { projectDir: dir });
  assert.ok(detected.inheritance.approvedSpecIds.length);
  assert.equal(detected.inheritance.inheritApprovedSpec, false, 'approved decisions alone do not establish scope');
  const plan = routeTask({
    deliverable: 'consumer-product', platform: 'web', stage: 'build', risk: 'medium', change: 'new-page',
    known: ['task', 'business-consequence', 'acceptance'], approvedSpec: true
  }, { projectDir: dir });
  assert.equal(plan.inheritance.hasProjectSpec, true);
  assert.equal(plan.inheritance.source, 'design-spec.json');
  assert.equal(plan.inheritance.schemaVersion, 2);
  assert.equal(plan.inheritance.inheritApprovedSpec, true);
  assert.deepEqual(plan.steps.map(step => step.id), ['build', 'verify']);
  assert.ok(!plan.skills.includes('exploring-design-directions'));
  assert.equal(plan.exploration.triggered, false);
  assert.ok(refPaths(plan).includes('skills/building-interface-systems/references/project-spec.md'));
  assert.ok(!refPaths(plan).includes('skills/exploring-design-directions/references/direction-exploration.md'));
  assert.deepEqual(plan.questions, []);

  const noSpec = routeTask({ deliverable: 'consumer-product', platform: 'web', stage: 'build', risk: 'medium', change: 'new-page' });
  assert.ok(noSpec.skills.includes('exploring-design-directions'));
  assert.equal(noSpec.exploration.triggered, true);
  assert.ok(noSpec.steps.some(step => step.id === 'spec'));

  const designMd = temp(t);
  fs.writeFileSync(path.join(designMd, 'DESIGN.md'), '# Design\n');
  const mdPlan = routeTask({ deliverable: 'design-system', platform: 'web', stage: 'build', risk: 'medium', change: 'new-feature' }, { projectDir: designMd });
  assert.equal(mdPlan.inheritance.source, 'DESIGN.md');
  assert.equal(mdPlan.inheritance.inheritApprovedSpec, false);
  assert.equal(mdPlan.exploration.triggered, true);
  const spec = JSON.parse(fs.readFileSync(path.join(dir, 'design-spec.json')));
  for (const d of spec.decisions) if (d.layer === 'product') d.status = 'trial';
  fs.writeFileSync(path.join(dir, 'design-spec.json'), JSON.stringify(spec));
  assert.equal(routeTask(plan.input, { projectDir: dir }).inheritance.inheritApprovedSpec, false);
  fs.writeFileSync(path.join(dir, 'design-spec.json'), '{}');
  assert.throws(() => routeTask(plan.input, { projectDir: dir }), /Invalid project/);
});

test('an H5 batch with shared progress adds only affected contracts; verification never restarts design', () => {
  const task = { deliverable: 'consumer-product', platform: 'h5', stage: 'build', risk: 'high', change: 'local-fix', flags: ['affectsBatch', 'affectsProgress', 'sharedElement'] };
  const plan = routeTask(task);
  assert.deepEqual(plan.skills, ['building-interface-systems', 'refining-interface-copy', 'crafting-interface-motion', 'verifying-product-interfaces']);
  for (const name of ['state-contracts', 'action-feedback', 'spatial-continuity']) assert.ok(plan.references.required.some(r => r.path.endsWith(`${name}.md`)));
  assert.ok(refPaths(plan).includes('verification/web/README.md'));
  const audit = routeTask({ ...task, stage: 'verify', change: 'new-page' });
  assert.deepEqual(audit.skills, ['verifying-product-interfaces']);
  assert.equal(audit.exploration.triggered, false);
  assert.deepEqual(audit.questions, []);
  assert.ok(!refPaths(audit).some(p => p.includes('direction-exploration')));
});

test('printed media do not inherit UI or substitute illustration for engineering review', () => {
  const plan = deliverable => routeTask({ deliverable, platform: 'print', stage: 'brief', risk: 'medium', change: 'new-product' });
  assert.match(plan('poster').domain.acceptance, /远看/);
  assert.match(plan('illustration').domain.acceptance, /角色/);
  const drawing = plan('engineering-drawing');
  assert.deepEqual(drawing.steps.map(s => s.id), ['draft', 'verify']);
  assert.match(drawing.domain.acceptance, /校审/);
  assert.equal(drawing.exploration.triggered, false);
});

test('domain deliverables route to their own references and non-interchangeable gates', () => {
  const cases = [
    ['bi', 'web', 'skills/shaping-products/references/scenario-playbooks.md', '缺失'],
    ['enterprise-console', 'windows-desktop', 'skills/shaping-products/references/scenario-playbooks.md', '权限'],
    ['customer-service', 'web', 'skills/shaping-products/references/scenario-playbooks.md', '收件'],
    ['industrial-vision', 'windows-desktop', 'skills/shaping-products/references/industrial-and-training.md', '公差'],
    ['equipment-training', 'windows-desktop', 'skills/shaping-products/references/industrial-and-training.md', '学员'],
    ['website', 'web', 'skills/exploring-design-directions/references/web-and-visual-communication.md', '品牌'],
    ['visual-communication', 'print', 'skills/exploring-design-directions/references/web-and-visual-communication.md', '观看']
  ];
  for (const [deliverable, platform, ref, gateWord] of cases) {
    const plan = routeTask({ deliverable, platform, stage: 'verify', risk: 'medium', change: 'new-feature', approvedSpec: true, known: ['task', 'business-consequence', 'acceptance'] });
    assert.ok(refPaths(plan).includes(ref), `${deliverable} must load ${ref}`);
    assert.ok(plan.domain.gate.includes(gateWord), `${deliverable} gate lacks ${gateWord}`);
    assert.equal(plan.evidence.engineeringAutomation.status, 'required');
  }
  const vc = routeTask({ deliverable: 'visual-communication', platform: 'print', stage: 'brief', risk: 'medium', change: 'new-product', known: ['user', 'task', 'business-consequence', 'unknowns'] });
  assert.ok(vc.skills.includes('exploring-design-directions'));
  assert.ok(!vc.skills.includes('building-interface-systems'));
  assert.equal(vc.exploration.triggered, true);
  const withExternal = routeTask({ deliverable: 'copy-fix', platform: 'web', stage: 'change', risk: 'low', change: 'local-fix', externalSkills: ['superpowers-zh'] });
  assert.ok(refPaths(withExternal).includes('integrations/skill-coexistence.md'));
  const withoutExternal = routeTask({ deliverable: 'copy-fix', platform: 'web', stage: 'change', risk: 'low', change: 'local-fix' });
  assert.ok(!refPaths(withoutExternal).includes('integrations/skill-coexistence.md'));
});

test('unseen tasks route by deliverable, platform, stage and risk', () => {
  const sync = routeTask({ deliverable: 'consumer-product', platform: 'windows-desktop', stage: 'change', risk: 'high', change: 'bugfix' });
  assert.deepEqual(sync.skills, ['building-interface-systems', 'verifying-product-interfaces']);
  assert.deepEqual(sync.steps.map(step => step.id), ['build', 'verify']);
  assert.equal(sync.exploration.triggered, false);
  assert.equal(sync.evidence.userTaskValidation.status, 'required');
  assert.ok(refPaths(sync).includes('skills/verifying-product-interfaces/references/review-and-validation.md'));
  assert.ok(!refPaths(sync).includes('skills/exploring-design-directions/references/direction-exploration.md'));

  const bi = routeTask({ deliverable: 'bi', platform: 'web', stage: 'build', risk: 'medium', change: 'new-feature', approvedSpec: true });
  assert.deepEqual(bi.steps.map(step => step.id), ['build', 'verify']);
  assert.ok(refPaths(bi).includes('skills/shaping-products/references/scenario-playbooks.md'));

  const training = routeTask({ deliverable: 'equipment-training', platform: 'windows-desktop', stage: 'proof', risk: 'high', change: 'new-feature' });
  assert.ok(training.steps.some(step => step.id === 'proof'));
  assert.ok(training.steps.some(step => step.id === 'verify'));
  assert.equal(training.exploration.triggered, false, 'proof reviews supplied directions rather than commissioning new ones');
  assert.equal(training.evidence.userTaskValidation.status, 'required');
  assert.ok(refPaths(training).includes('skills/shaping-products/references/industrial-and-training.md'));
  const craft = 'skills/building-interface-systems/references/visual-craft.md';
  assert.ok(training.references.required.some(r => r.path === craft && r.stage === 'proof'));
  const task = { deliverable: 'customer-service', platform: 'web', risk: 'low', change: 'redesign' };
  const concepts = routeTask({ ...task, stage: 'explore', visualLanguage: 'unresolved' });
  assert.ok(concepts.references.required.some(r => r.path === craft && r.stage === 'explore'));
  const review = routeTask({ ...task, stage: 'verify' });
  assert.deepEqual(review.skills, ['verifying-product-interfaces']);
  assert.ok(review.references.conditional.some(r => r.path === craft));

  const film = routeTask({ deliverable: 'film', platform: 'display', stage: 'change', risk: 'low', change: 'new-feature' });
  assert.equal(film.route, 'external-film');
  assert.deepEqual(film.skills, []);

  const code = routeTask({ deliverable: 'bug', platform: 'service', stage: 'change', risk: 'medium', change: 'bugfix' });
  assert.deepEqual(code.skills, []);
  assert.deepEqual(code.steps.map(step => step.id), ['debug', 'verify']);
  assert.ok(refPaths(code).includes('engineering/workflow.md'));
  assert.ok(!refPaths(code).some(ref => /design-spec|motion-choreography|visual-craft/.test(ref)));
});

test('reference scope has no duplicate tiers, no provenance runtime dependency and no private links', () => {
  const tasks = [
    { deliverable: 'copy-fix', platform: 'web', stage: 'change', risk: 'low', change: 'local-fix' },
    { deliverable: 'motion', platform: 'windows-desktop', stage: 'change', risk: 'medium', change: 'bugfix' },
    { deliverable: 'consumer-product', platform: 'web', stage: 'brief', risk: 'medium', change: 'new-product' },
    { deliverable: 'equipment-training', platform: 'windows-desktop', stage: 'verify', risk: 'high', change: 'new-feature' },
    { deliverable: 'visual-communication', platform: 'print', stage: 'brief', risk: 'medium', change: 'new-product' },
    { deliverable: 'bug', platform: 'service', stage: 'change', risk: 'medium', change: 'bugfix' }
  ];
  for (const task of tasks) {
    const plan = routeTask(task);
    const paths = refPaths(plan);
    assert.equal(new Set(paths).size, paths.length, `${task.deliverable}: duplicate reference across tiers`);
    assert.ok(paths.every(ref => !ref.startsWith('docs/')), `${task.deliverable}: provenance leaked into runtime`);
    assert.ok(paths.every(ref => !/https?:\/\//.test(ref)));
    assert.ok(!/ampcode\.com\/(?:artifacts|threads)|user-content\/temporary-files/i.test(JSON.stringify(plan)));
  }
  const consumer = routeTask({ deliverable: 'consumer-product', platform: 'web', stage: 'brief', risk: 'medium', change: 'new-product' });
  assert.ok(consumer.references.required.some(item => item.path === 'skills/shaping-products/references/product-definition.md'));
  assert.ok(consumer.references.required.some(item => item.path === 'skills/exploring-design-directions/references/direction-exploration.md'));
  assert.ok(consumer.references.conditional.some(item => item.path === 'skills/exploring-design-directions/references/taste-extraction.md'));
  assert.ok(consumer.references.conditional.some(item => item.path === 'verification/web/README.md'));
  assert.ok(!consumer.references.required.some(item => item.path === 'verification/web/README.md'));
});

test('routing config and CLI fail closed on broken references and invalid input', t => {
  const base = loadRouting(root);
  const brokenRef = structuredClone(base);
  brokenRef.deliverables['consumer-product'].domainReferences = ['skills/shaping-products/references/missing.md'];
  assert.ok(validateRoutingConfig(brokenRef, root).some(error => /missing resource/.test(error)));

  const duplicate = structuredClone(base);
  duplicate.allowed.deliverable.push('consumer-product');
  assert.ok(validateRoutingConfig(duplicate, root).some(error => /duplicate values/.test(error)));

  const privateLink = structuredClone(base);
  privateLink.deliverables['consumer-product'].gate += ' https://' + 'ampcode.com/artifacts/x';
  assert.ok(validateRoutingConfig(privateLink, root).some(error => /private runtime links/.test(error)));

  const missingStage = structuredClone(base);
  delete missingStage.stageSteps.proof;
  assert.ok(validateRoutingConfig(missingStage, root).some(error => /stageSteps\.proof/.test(error)));

  const badSkill = structuredClone(base);
  badSkill.procedures.copy.skills.push('ghost-skill');
  assert.ok(validateRoutingConfig(badSkill, root).some(error => /unknown skill ghost-skill/.test(error)));

  const invalid = routeCli('--deliverable', 'not-a-deliverable', '--platform', 'web', '--stage', 'change', '--risk', 'low', '--change', 'local-fix');
  assert.equal(invalid.status, 2);
  assert.match(invalid.stderr, /Unknown deliverable/);

  const missing = routeCli('--deliverable', 'copy-fix');
  assert.equal(missing.status, 2);
  assert.match(missing.stderr, /Missing required platform/);

  const unknownOption = routeCli('--deliverable', 'copy-fix', '--bogus', 'x');
  assert.equal(unknownOption.status, 2);
  assert.match(unknownOption.stderr, /Unknown option/);

  const badJson = path.join(temp(t), 'bad-task.json');
  fs.writeFileSync(badJson, '{bad');
  const malformed = routeCli('--task', badJson);
  assert.notEqual(malformed.status, 0);
  assert.match(malformed.stderr, /Invalid JSON/);
});

test('installed project routes from .ai-design, inherits local spec and fails on broken installed routing', t => {
  const target = temp(t, 'productcraft-installed-route-');
  const install = spawnSync(process.execPath, [path.join(root, 'scripts/install.mjs'), '--target', target], { encoding: 'utf8' });
  assert.equal(install.status, 0, install.stderr);
  const project = temp(t, 'productcraft-project-');
  writeSpec(project);
  const routed = spawnSync(process.execPath, [
    path.join(target, '.ai-design/tools/route.mjs'),
    '--deliverable', 'consumer-product', '--platform', 'web', '--stage', 'build', '--risk', 'medium', '--change', 'new-page',
    '--project', project, '--approved-spec', '--json'
  ], { encoding: 'utf8' });
  assert.equal(routed.status, 0, routed.stderr);
  const plan = JSON.parse(routed.stdout);
  assert.equal(plan.ok, true);
  assert.equal(plan.inheritance.hasProjectSpec, true);
  assert.deepEqual(plan.steps.map(step => step.id), ['build', 'verify']);
  assert.ok(plan.references.required.some(item => item.path === 'skills/building-interface-systems/references/project-spec.md'));
  assert.ok(plan.references.required.every(item => !item.path.startsWith('.ai-design/')));
  assert.deepEqual(validate(target, { preservation: false, distribution: true }).errors, []);

  const routingFile = path.join(target, '.ai-design/engineering/routing.json');
  const config = JSON.parse(fs.readFileSync(routingFile, 'utf8'));
  config.deliverables.bi.domainReferences = ['missing.md'];
  fs.writeFileSync(routingFile, JSON.stringify(config));
  const broken = spawnSync(process.execPath, [path.join(target, '.ai-design/tools/route.mjs'), '--check'], { encoding: 'utf8' });
  assert.equal(broken.status, 1);
  assert.match(broken.stdout, /missing resource missing\.md/);
});

test('blind comparison materials are complete, non-leaking and count sessions explicitly', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'docs/blind/blind-manifest.json'), 'utf8'));
  const rubrics = JSON.parse(fs.readFileSync(path.join(root, 'docs/blind/blind-rubrics.json'), 'utf8'));
  assert.equal(manifest.status, 'prepared-not-run');
  assert.equal(manifest.notRun, true);
  assert.equal(manifest.versions.old.packageVersion, '1.1.0-preview.4');
  assert.equal(manifest.versions.new.packageVersion, '1.1.0-preview.5');
  assert.equal(manifest.design.totalSessions, manifest.models.length * manifest.design.conditions * manifest.design.samples * manifest.design.sessionsPerCell);
  assert.equal(manifest.design.samples, manifest.cases.length);
  assert.ok(manifest.models.length >= 2);
  assert.ok(manifest.limitations.length >= 5);
  assert.match(manifest.isolation.join(' '), /headless|isolated/i);
  assert.ok(manifest.entry.note.includes('never exposes') || manifest.entry.note.includes('never'));

  const baseline = path.join(root, manifest.versions.old.source);
  if (fs.existsSync(baseline)) assert.equal(manifest.versions.old.sha256, crypto.createHash('sha256').update(fs.readFileSync(baseline)).digest('hex'));
  assert.ok(!fs.readdirSync(path.join(root, 'verification/evaluation')).some(f => f.startsWith('blind-')));
  assert.deepEqual(Object.keys(rubrics.cases).sort(), [...manifest.cases].sort());

  const list = blindCli('--list');
  assert.equal(list.status, 0, list.stderr);
  assert.deepEqual(JSON.parse(list.stdout).cases, manifest.cases);
  const forbidden = /ProductCraft|preview\.|skills\/|condition|rubric|negativeControl|expectedBusiness|GPT|Claude|OpenAI|DeepSeek|Open\s?Artifacts|baoyu|superpowers/i;
  for (const id of manifest.cases) {
    const run = blindCli('--case', id, '--workspace', 'C:/temp/wc-01', '--json');
    assert.equal(run.status, 0, run.stderr);
    const payload = JSON.parse(run.stdout);
    assert.deepEqual(Object.keys(payload).sort(), ['prompt', 'rules', 'timeLimitMinutes', 'workspace']);
    assert.ok(!/A07|盖章页|华东|第三个条目|两种真正不同/.test(payload.prompt));
    const serialized = JSON.stringify(payload);
    assert.ok(!forbidden.test(serialized), `${id} leaks metadata: ${serialized}`);
    assert.ok(!/\bold\b|\bnew\b/i.test(serialized), `${id} leaks old/new label`);
  }
  const unknown = blindCli('--case', 'missing-case');
  assert.equal(unknown.status, 2);
});

test('knowledge governance records cover duplicate/conflict resolution, trial, rollback and domain owners', () => {
  const knowledge = fs.readFileSync(path.join(root, 'templates/knowledge-change.md'), 'utf8');
  for (const field of ['Duplicate/conflict check', 'Benefiting case and unchanged control', 'Rollback trigger', 'Retirement trigger']) {
    assert.ok(knowledge.includes(field), `knowledge-change missing ${field}`);
  }
  const coexistence = fs.readFileSync(path.join(root, 'integrations/skill-coexistence.md'), 'utf8');
  assert.ok(coexistence.includes('唯一权威归属'));
  assert.ok(coexistence.includes('AutoMatePro'));
  const routingGuide = fs.readFileSync(path.join(root, 'engineering/routing.md'), 'utf8');
  for (const phrase of ['deliverable', 'platform', 'stage', 'risk', 'provenance']) {
    assert.ok(routingGuide.toLowerCase().includes(phrase.toLowerCase()), `routing guide missing ${phrase}`);
  }
  const lifecycle = fs.readFileSync(path.join(root, 'docs/knowledge-lifecycle.md'), 'utf8');
  assert.ok(lifecycle.includes('1.1.0-preview.5'));
  assert.ok(lifecycle.includes('conflict'));
});
