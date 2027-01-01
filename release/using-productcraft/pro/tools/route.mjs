#!/usr/bin/env node
// Deterministic, read-only routing for ProductCraft.
// Classifies a task by deliverable, platform, stage, risk and change scope,
// then returns ordered skills, stages, reference scope and separate evidence lanes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateSchema } from './design-spec.mjs';

const TOOL_DIR = path.dirname(fileURLToPath(import.meta.url));
export const defaultRoot = path.resolve(TOOL_DIR, '..');

const CANONICAL_SKILLS = [
  'shaping-products',
  'exploring-design-directions',
  'building-interface-systems',
  'crafting-interface-motion',
  'refining-interface-copy',
  'verifying-product-interfaces'
];

const REF = {
  productDefinition: 'skills/shaping-products/references/product-definition.md',
  stateContracts: 'skills/shaping-products/references/state-contracts.md',
  industrialTraining: 'skills/shaping-products/references/industrial-and-training.md',
  tasteExtraction: 'skills/exploring-design-directions/references/taste-extraction.md',
  directionExploration: 'skills/exploring-design-directions/references/direction-exploration.md',
  designExercises: 'skills/exploring-design-directions/references/design-exercises.md',
  webVisual: 'skills/exploring-design-directions/references/web-and-visual-communication.md',
  consumerMulti: 'skills/shaping-products/references/consumer-multi-surface.md',
  projectSpec: 'skills/building-interface-systems/references/project-spec.md',
  platformCraft: 'skills/building-interface-systems/references/platform-craft.md',
  visualCraft: 'skills/building-interface-systems/references/visual-craft.md',
  lookupProof: 'templates/lookup-proof.md',
  inputVerifier: 'verification/evaluation/verify-input.mjs',
  typographyBrand: 'skills/building-interface-systems/references/typography-and-brand.md',
  tokenAdherence: 'skills/building-interface-systems/references/token-adherence.md',
  actionFeedback: 'skills/crafting-interface-motion/references/action-feedback.md',
  interruptionPerformance: 'skills/crafting-interface-motion/references/interruption-performance.md',
  spatialContinuity: 'skills/crafting-interface-motion/references/spatial-continuity.md',
  motionChoreography: 'skills/crafting-interface-motion/references/motion-choreography.md',
  chineseMicrocopy: 'skills/refining-interface-copy/references/chinese-microcopy.md',
  evidence: 'skills/verifying-product-interfaces/references/evidence.md',
  reviewValidation: 'skills/verifying-product-interfaces/references/review-and-validation.md',
  acceptance: 'templates/acceptance.md',
  designSpec: 'templates/design-spec.md',
  typographySpecimen: 'templates/typography-specimen.md',
  referenceStudy: 'templates/reference-study.md',
  executionRecord: 'templates/execution-record.md',
  designSpecTool: 'tools/design-spec.mjs',
  sourceInventory: 'engineering/source-inventory.md',
  sourceInventoryTool: 'tools/source-inventory.mjs',
  workflow: 'engineering/workflow.md',
  coexistence: 'integrations/skill-coexistence.md',
  animateUi: 'integrations/animate-ui.md',
  motionPatterns: 'cheatsheets/motion-patterns.md',
  motionIndex: 'cheatsheets/motion-index-40.md',
  webRecipe: 'verification/web/README.md',
  desktopRecipe: 'verification/desktop/README.md',
  mobileRecipe: 'verification/mobile/README.md'
};

const PLATFORM_RECIPES = {
  web: REF.webRecipe,
  h5: REF.webRecipe,
  'windows-desktop': REF.desktopRecipe,
  'macos-desktop': REF.platformCraft,
  ios: REF.mobileRecipe,
  android: REF.mobileRecipe
};

export class RouteError extends Error {
  constructor(message, code = 'route-error') {
    super(message);
    this.name = 'RouteError';
    this.code = code;
  }
}

function readJson(file, label) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    throw new RouteError(`Cannot read ${label}: ${error.message}`, 'missing-config');
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new RouteError(`Invalid JSON in ${label}: ${error.message}`, 'invalid-config');
  }
}

export function loadRouting(root = defaultRoot) {
  return readJson(path.join(root, 'engineering', 'routing.json'), 'engineering/routing.json');
}

function safeResourceFile(root, ref) {
  if (typeof ref !== 'string' || !ref.trim()) return null;
  if (path.isAbsolute(ref) || ref.split(/[\\/]/).includes('..')) return null;
  const file = path.resolve(root, ref);
  const rel = path.relative(root, file);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return null;
  return file;
}

function collectConfigReferences(config) {
  const refs = [];
  if (config.atlas) {
    for (const key of ['charter', 'lookup', 'mark', 'authorize', 'verify']) {
      refs.push({ ref: config.atlas[key], where: `atlas.${key}` });
    }
  }
  for (const [id, deliverable] of Object.entries(config.deliverables || {})) {
    for (const ref of deliverable.domainReferences || []) refs.push({ ref, where: `deliverables.${id}.domainReferences` });
  }
  for (const [platform, ref] of Object.entries(config.platformReferences || {})) {
    if (ref) refs.push({ ref, where: `platformReferences.${platform}` });
  }
  for (const [name, procedure] of Object.entries(config.procedures || {})) {
    for (const skill of procedure.skills || []) {
      refs.push({ ref: `skills/${skill}/guide.md`, where: `procedures.${name}.skills` });
    }
    const steps = Array.isArray(procedure.steps) ? procedure.steps : Object.values(procedure.steps || {});
    for (const step of steps) {
      for (const skill of step.skills || []) refs.push({ ref: `skills/${skill}/guide.md`, where: `procedures.${name}.steps` });
    }
  }
  return refs;
}

const PRIVATE_LINK = /https?:\/\/(?:ampcode\.com\/(?:artifacts|threads)|[^\s)]*static\.ampcode\.com)|user-content\/temporary-files/i;

export function validateRoutingConfig(config, root = defaultRoot) {
  const errors = [];
  const req = (ok, message) => { if (!ok) errors.push(message); };
  req(config && typeof config === 'object' && !Array.isArray(config), 'routing: object required');
  if (!config || typeof config !== 'object') return errors;
  req(config.version === 1, 'routing.version: expected 1');
  const allowed = config.allowed || {};
  for (const key of ['deliverable', 'platform', 'stage', 'risk', 'change', 'flags', 'known', 'externalSkills']) {
    req(Array.isArray(allowed[key]) && allowed[key].length > 0, `allowed.${key}: non-empty array required`);
    if (Array.isArray(allowed[key])) req(new Set(allowed[key]).size === allowed[key].length, `allowed.${key}: duplicate values`);
  }
  for (const stage of ['brief', 'explore', 'proof', 'spec', 'build', 'verify']) {
    const step = config.stageSteps?.[stage];
    req(Boolean(step?.output?.trim()), `stageSteps.${stage}.output: required`);
    req(Boolean(step?.gate?.trim()), `stageSteps.${stage}.gate: required`);
  }
  req(Array.isArray(config.stageOrder) && ['brief', 'explore', 'proof', 'spec', 'build', 'verify'].every(s => config.stageOrder.includes(s)), 'stageOrder: must include all six product stages');
  for (const stage of ['brief', 'proof', 'build', 'verify']) {
    const step = config.visualSteps?.[stage];
    req(step?.output?.trim() && step?.gate?.trim(), `visualSteps.${stage}: output and gate required`);
  }
  const deliverableIds = Object.keys(config.deliverables || {});
  req(JSON.stringify([...deliverableIds].sort()) === JSON.stringify([...(allowed.deliverable || [])].sort()), 'deliverables: keys must equal allowed.deliverable');
  const validKinds = new Set(['product', 'visual', 'drawing', 'copy', 'motion', 'film', 'engineering']);
  for (const id of allowed.deliverable || []) {
    const d = config.deliverables?.[id];
    if (!d) continue;
    req(validKinds.has(d.kind), `deliverables.${id}.kind: unsupported kind ${d.kind}`);
    req(Boolean(d.label?.trim()), `deliverables.${id}.label: required`);
    if (['product', 'visual', 'drawing'].includes(d.kind)) {
      req(Array.isArray(d.domainReferences) && d.domainReferences.length > 0, `deliverables.${id}.domainReferences: required`);
      req(Boolean(d.gate?.trim()), `deliverables.${id}.gate: required`);
      req(Boolean(d.acceptance?.trim()), `deliverables.${id}.acceptance: required`);
      if (d.kind === 'drawing') continue;
      req(typeof d.includeShaping === 'boolean', `deliverables.${id}.includeShaping: boolean required`);
      req(typeof d.includeBuilding === 'boolean', `deliverables.${id}.includeBuilding: boolean required`);
    }
  }
  for (const procedure of ['copy', 'motion', 'engineering', 'film']) {
    req(Boolean(config.procedures?.[procedure]), `procedures.${procedure}: required`);
  }
  for (const [name, procedure] of Object.entries(config.procedures || {})) {
    for (const skill of procedure.skills || []) req(CANONICAL_SKILLS.includes(skill), `procedures.${name}.skills: unknown skill ${skill}`);
    const steps = Array.isArray(procedure.steps) ? procedure.steps : Object.values(procedure.steps || {});
    for (const step of steps) {
      req(Boolean(step?.id && step.output?.trim() && step.gate?.trim()), `procedures.${name}.steps: id/output/gate required`);
      for (const skill of step.skills || []) req(CANONICAL_SKILLS.includes(skill), `procedures.${name}.steps.${step.id}: unknown skill ${skill}`);
    }
  }
  for (const risk of allowed.risk || []) {
    req(Boolean(config.risk?.[risk]?.rule?.trim()), `risk.${risk}.rule: required`);
  }
  for (const [platform, ref] of Object.entries(config.platformReferences || {})) {
    req((allowed.platform || []).includes(platform), `platformReferences.${platform}: platform not in allowed.platform`);
    req(ref === null || safeResourceFile(root, ref) !== null, `platformReferences.${platform}: missing resource ${ref}`);
  }
  for (const item of collectConfigReferences(config)) {
    req(safeResourceFile(root, item.ref) !== null, `${item.where}: missing resource ${item.ref}`);
  }
  if (PRIVATE_LINK.test(JSON.stringify(config))) errors.push('routing: private runtime links are not allowed in routing config');
  return errors;
}

function readProject(projectDir, root) {
  if (!projectDir) {
    return { projectDir: null, source: null, hasSpec: false, schemaVersion: null, projectVersion: null, pages: [] };
  }
  const dir = path.resolve(projectDir);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) throw new RouteError(`Project directory not found: ${dir}`, 'invalid-project');
  const specFile = path.join(dir, 'design-spec.json');
  if (fs.existsSync(specFile)) {
    let spec;
    try {
      spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
      const errors = validateSchema(spec);
      if (errors.length) throw new Error(errors.join('; '));
    } catch (error) {
      throw new RouteError(`Invalid project design-spec.json: ${error.message}`, 'invalid-project');
    }
    return {
      projectDir: dir,
      source: 'design-spec.json',
      hasSpec: spec.decisions.some(d => d.layer === 'product' && d.status === 'approved' && d.kind === 'spec'),
      approvedIds: spec.decisions.filter(d => d.status === 'approved' && d.kind === 'spec').map(d => d.id),
      schemaVersion: Number.isInteger(spec?.schemaVersion) ? spec.schemaVersion : null,
      projectVersion: spec?.project?.version || null,
      pages: Array.isArray(spec?.project?.pages) ? spec.project.pages.slice() : []
    };
  }
  const designMd = path.join(dir, 'DESIGN.md');
  if (fs.existsSync(designMd) && fs.statSync(designMd).isFile()) {
    return { projectDir: dir, source: 'DESIGN.md', hasSpec: false, schemaVersion: null, projectVersion: null, pages: [] };
  }
  return { projectDir: dir, source: null, hasSpec: false, schemaVersion: null, projectVersion: null, pages: [] };
}

function valueList(value, name, allowed) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new RouteError(`${name} must be an array`, 'invalid-input');
  for (const item of value) if (!allowed.includes(item)) throw new RouteError(`${name}: unknown value ${JSON.stringify(item)}. Expected one of ${allowed.join(', ')}`, 'invalid-input');
  return [...new Set(value)];
}

function singleValue(value, name, allowed, required = true) {
  if (value === undefined || value === null || value === '') {
    if (required) throw new RouteError(`Missing required ${name}. Expected one of ${allowed.join(', ')}`, 'invalid-input');
    return null;
  }
  if (!allowed.includes(value)) throw new RouteError(`Unknown ${name}: ${JSON.stringify(value)}. Expected one of ${allowed.join(', ')}`, 'invalid-input');
  return value;
}

function normalizeTask(task, config) {
  if (!task || typeof task !== 'object' || Array.isArray(task)) throw new RouteError('Task must be a JSON object', 'invalid-input');
  const allowedKeys = new Set(['deliverable', 'platform', 'stage', 'risk', 'change', 'visualLanguage', 'approvedSpec', 'known', 'flags', 'externalSkills']);
  for (const key of Object.keys(task)) if (!allowedKeys.has(key)) throw new RouteError(`Unknown task field: ${key}`, 'invalid-input');
  const allowed = config.allowed;
  return {
    deliverable: singleValue(task.deliverable, 'deliverable', allowed.deliverable),
    platform: singleValue(task.platform, 'platform', allowed.platform),
    stage: singleValue(task.stage, 'stage', allowed.stage),
    risk: singleValue(task.risk, 'risk', allowed.risk),
    change: singleValue(task.change, 'change', allowed.change),
    visualLanguage: singleValue(task.visualLanguage, 'visualLanguage', ['resolved', 'unresolved'], false),
    approvedSpec: task.approvedSpec === true,
    known: valueList(task.known, 'known', allowed.known),
    flags: valueList(task.flags, 'flags', allowed.flags),
    externalSkills: valueList(task.externalSkills, 'externalSkills', allowed.externalSkills)
  };
}

function evidenceLanes({ deliveryKind, deliverable, risk, change, local }) {
  const designReview =
    deliveryKind === 'engineering' ? 'not-required'
      : deliverable === 'copy-fix' ? (risk === 'low' ? 'advisory' : 'required')
        : 'required';

  let userValidation;
  if (deliveryKind === 'engineering') userValidation = risk === 'high' ? 'required' : 'advisory';
  else if (risk !== 'low') userValidation = 'required';
  else if (deliverable === 'copy-fix' || deliverable === 'motion' || deliverable === 'film') userValidation = 'advisory';
  else if (!local && ['new-product', 'redesign'].includes(change)) userValidation = 'required';
  else if (deliverable === 'equipment-training' && !local) userValidation = 'required';
  else userValidation = 'advisory';

  return {
    designReview: {
      status: designReview,
      scope: '辨识测试先独立记录第一眼，再听设计意图。评业务取舍前先提供任务、约束和规程，允许否决整个方向。',
      cannotProve: '不能替代用户任务验证、工程读回或数据正确性；好感的评分不能抵消业务错误。'
    },
    userTaskValidation: {
      status: userValidation,
      scope: '给真实使用者/领域人员不带答案的任务，混合未见过的等价样本与已知缺陷；记录独立完成、错选/误提交、求助、恢复与最终结果。',
      noLeak: true,
      cannotProve: '不能替代工程自动化、权限/持久化检查或个体的全部产品偏好；未达 required 时须写明未验证。'
    },
    engineeringAutomation: {
      status: 'required',
      scope: '可重复的行为/格式/回归检查：真实控件、对象身份、状态先于动画、读回/持久化、边界、减弱动效、导出/构建；记录版本、夹具、命令、退出码与适用范围。',
      cannotProve: '不能证明审美、品牌契合、真实用户理解或正常速度手感；示例/静态检查通过不得写成产品验收。'
    }
  };
}

function ownerSkills(stage, deliverableConfig) {
  if (deliverableConfig.kind === 'visual') return stage === 'verify' ? [] : ['exploring-design-directions'];
  if (stage === 'brief') return ['shaping-products'];
  if (stage === 'explore' || stage === 'proof') return ['exploring-design-directions'];
  if (stage === 'spec') return deliverableConfig.includeBuilding ? ['building-interface-systems'] : ['exploring-design-directions'];
  if (stage === 'build') return deliverableConfig.includeBuilding ? ['building-interface-systems'] : ['exploring-design-directions'];
  return ['verifying-product-interfaces'];
}

function safeAdd(map, key, value) {
  if (!map.has(key)) map.set(key, value);
}

export function routeTask(task, { root = defaultRoot, projectDir = null } = {}) {
  const config = loadRouting(root);
  const configErrors = validateRoutingConfig(config, root);
  if (configErrors.length) throw new RouteError(`Routing configuration invalid:\n${configErrors.join('\n')}`, 'invalid-config');
  const t = normalizeTask(task, config);
  const project = readProject(projectDir, root);
  const d = config.deliverables[t.deliverable];
  const local = ['local-fix', 'bugfix'].includes(t.change);
  const hasSpec = t.approvedSpec && (project.schemaVersion !== 2 || project.hasSpec);
  const flags = new Set(t.flags);
  const known = new Set(t.known);
  const warnings = [];
  if (project.schemaVersion === 1) warnings.push('schema 1 仅兼容旧检查；先核对批准范围，再人工补充决定类别、取舍、反例、推翻条件和证据说明。');
  if (project.source && !hasSpec) warnings.push('找到设计记录，未确认适用的已批准产品标准；先核实范围，不能把文件存在当作批准。');
  const required = new Map();
  const conditional = new Map();
  const add = (ref, why) => safeAdd(required, ref, why);
  const addWhen = (ref, when) => safeAdd(conditional, ref, when);
  const addSkill = name => add(`skills/${name}/guide.md`, `执行 ${name} 能力`);
  const addDomain = () => {
    for (const ref of d.domainReferences || []) add(ref, `匹配 ${d.label} 的领域边界与验收反例`);
  };
  const addPlatformRecipe = () => {
    if (t.platform === 'cross-platform') {
      addWhen(REF.webRecipe, '包含 Web/H5 时');
      addWhen(REF.desktopRecipe, '包含 Windows 桌面端时，仅用 WPF 示例验证 WPF');
      addWhen(REF.platformCraft, '包含 macOS 时按 macOS 节在目标宿主验证');
      addWhen(REF.mobileRecipe, '包含 iOS 或 Android 原生端时');
    }
    const recipe = PLATFORM_RECIPES[t.platform];
    if (recipe) addWhen(recipe, '需要适配或运行目标宿主测试配方时');
  };

  let visualUnresolved = false;
  if (['product', 'visual'].includes(d.kind)) {
    if (local) {
      visualUnresolved = false;
      if (task.visualLanguage === 'unresolved') warnings.push('局部修复按策略不触发完整方向探索；若视觉语言确实未定，请改用 new-product 或 redesign。');
    } else {
      const defaultUnresolved = ['new-product', 'redesign', 'new-page', 'new-feature'].includes(t.change) && !hasSpec;
      visualUnresolved = task.visualLanguage ? task.visualLanguage === 'unresolved' : defaultUnresolved;
    }
  }

  const verifying = t.stage === 'verify';
  let steps = [];
  let route = d.kind;
  let external = null;
  let fullStages = [];

  if (d.kind === 'drawing') {
    route = 'controlled-drawing';
    addDomain();
    external = { required: true, note: '需要受控图源、目标制图工具与授权校审人。' };
    if (t.stage !== 'verify') steps.push({ id: 'draft', skills: [], output: '标有版次与待核项的工程图草案', gate: d.gate });
    steps.push({ id: 'verify', skills: [], output: '回读结果与独立校审记录', gate: d.acceptance });
  } else if (d.kind === 'engineering') {
    const procedure = config.procedures.engineering;
    const ids = t.stage === 'verify' ? ['verify'] : (t.deliverable === 'bug' ? ['debug', 'verify'] : ['implement', 'verify']);
    steps = ids.map(id => ({ ...procedure.steps[id], guide: REF.workflow }));
    add(REF.workflow, '按项目规模处理计划、复现、测试优先/回归与完成证据');
    add(REF.executionRecord, '记录实际命令、退出码、首次失败与剩余缺口');
    addWhen(REF.workflow, '修改代码或测试时按工程流程执行');
    addWhen(REF.acceptance, '涉及界面或业务行为验收时');
    route = t.deliverable === 'bug' ? 'engineering-debug' : 'engineering-change';
  } else if (d.kind === 'copy') {
    const procedure = config.procedures.copy;
    steps = t.stage === 'verify'
      ? procedure.steps.filter(step => step.id === 'verify')
      : procedure.steps;
    add(REF.chineseMicrocopy, '核对中文状态、计数、恢复与混排措辞');
    add(REF.evidence, '区分自动断言、人工查看与未验证边界');
    add(REF.acceptance, '记录独立预期结果与证据范围（不重跑产品发现）');
    addWhen(REF.stateContracts, '当文案涉及状态、计数、重试或恢复语义时');
    addWhen(REF.actionFeedback, '当文案涉及等待、进度、部分失败或完成态时');
    addWhen(REF.workflow, '涉及代码或测试改动时');
    addWhen(REF.reviewValidation, '需要独立评审或用户确认措辞后果时');
    if (t.risk !== 'low') add(REF.reviewValidation, '变化语义需要设计评审与用户/领域确认');
    route = 'copy-change';
  } else if (d.kind === 'motion') {
    const procedure = config.procedures.motion;
    steps = t.stage === 'verify'
      ? procedure.steps.filter(step => step.id === 'verify')
      : procedure.steps;
    add(REF.actionFeedback, '对象身份、状态优先、真实阶段进度、失败恢复与全部成功后移除重试');
    add(REF.interruptionPerformance, '快速反向、第三目标、Escape/焦点、减弱动效与带边界测试');
    add(REF.motionChoreography, '谁在动/谁保持稳定、轨道重叠、速度接续与交付包');
    add(REF.evidence, '区分受控时钟、正常速度录屏与真实宿主性能边界');
    add(REF.acceptance, '记录独立预期、失败/恢复与减弱动效证据');
    if (flags.has('sharedElement') || flags.has('containerTransition')) add(REF.spatialContinuity, '同一对象跨容器/共享元素的来源、返回与焦点契约');
    else addWhen(REF.spatialContinuity, '当容器/页面或共享元素变化时');
    addWhen(REF.motionPatterns, '需要从效果/技术索引选择实现路径时');
    if (flags.has('effectSelection') || flags.has('newEffect')) add(REF.motionIndex, '按 40 项编号查产品/过程/影片的时序归属与替代技术');
    else addWhen(REF.motionIndex, '需要按 40 项编号查选型边界时');
    if (t.platform === 'web') addWhen(REF.animateUi, '仅当 React/Radix/Base UI/React Aria 控件使用动画原语时');
    addWhen(REF.projectSpec, '当动效令牌或项目规范需要更新时');
    addWhen(REF.designSpec, '当动效令牌或项目规范需要版本化时');
    addWhen(REF.designSpecTool, '当规范变更需生成/检查令牌时');
    addWhen(REF.workflow, '涉及代码或测试改动时');
    addWhen(REF.reviewValidation, '需要设计评审或真实任务验证时');
    if (t.risk !== 'low') add(REF.reviewValidation, '视觉/交互风险需要独立设计评审与用户确认');
    addPlatformRecipe();
    route = 'motion-change';
  } else if (d.kind === 'film') {
    const procedure = config.procedures.film;
    steps = procedure.steps.filter(step => !verifying || step.id === 'verify');
    if (flags.has('effectSelection') || flags.has('newEffect')) add(REF.motionIndex, '只查导演时间、帧和导出选型');
    external = { required: true, note: procedure.note };
    route = 'external-film';
    addWhen(REF.reviewValidation, '需要设计评审/受众观看验证时，与产品用户任务验证分开记录');
  } else {
    route = d.kind === 'visual' ? 'visual-communication' : 'product-flow';
    if (d.kind === 'visual') {
      fullStages = verifying ? ['verify'] : ['build', 'verify'];
      addDomain();
      add(REF.reviewValidation, '只用评图、受众辨认和文件回读三项');
      if (!verifying && flags.has('usesReference')) {
        add(REF.tasteExtraction, '区分原作事实、可借关系和不可复制的素材');
        add(REF.referenceStudy, '记录参考来源和适用范围');
      }
    } else if (verifying) {
      fullStages = ['verify'];
      addDomain();
      add(REF.evidence, '仅验证当前交付物');
      add(REF.reviewValidation, '独立记录三类结论');
      add(REF.acceptance, '对照原验收条件');
      if (d.kind === 'product') {
        addWhen(REF.visualCraft, '复核组件、整窗层级、遮挡或图像改稿时');
        addPlatformRecipe();
      }
    } else if (local) {
      fullStages = ['build', 'verify'];
      add(REF.evidence, '局部改动也保留独立验收与未验证边界');
      add(REF.acceptance, '局部修复不重走立项；记录受影响路径、回归与控制');
      if (d.includeBuilding) {
        addWhen(REF.projectSpec, '需要确认继承的项目规范/组件时');
        addWhen(REF.platformCraft, '当平台布局、输入或焦点行为变化时');
        addWhen(REF.visualCraft, '只查受影响的组件：辨认字段、对齐、空间或浮层遮挡');
        addWhen(REF.typographyBrand, '当字体、字阶或品牌表现变化时');
        addWhen(REF.typographySpecimen, '当排版/品牌变化前需先渲染样张时');
        addWhen(REF.tokenAdherence, '当修改令牌、组件契约或精确例外时');
        addWhen(REF.designSpec, '当项目规范决定需要更新时');
        addWhen(REF.designSpecTool, '当项目规范需要 generate/check 时');
        addWhen(REF.workflow, '涉及代码或测试改动时');
        addWhen(REF.reviewValidation, '当改动影响外观、信息层级或用户后果时');
      } else {
        addWhen(REF.reviewValidation, '需要设计评审或受众查看时');
        addWhen(REF.designExercises, '需要视觉/信息识别校样练习时');
        addWhen(REF.platformCraft, '当平台/媒介输出规则相关时');
      }
      if (t.risk !== 'low') {
        addDomain();
        add(REF.reviewValidation, '中高风险局部修改仍需验证受影响的用户任务与领域约束');
      } else {
        for (const ref of d.domainReferences || []) addWhen(ref, `当局部修改触及 ${d.label} 的领域语义/安全时`);
      }
      addWhen(REF.workflow, '涉及代码或测试改动时');
      addPlatformRecipe();
    } else {
      addDomain();
      add(REF.productDefinition, '先写使用者、任务、业务后果、未知点、设计表达与可推翻条件');
      add(REF.evidence, '区分自动断言、设计评审、用户任务验证与未验证边界');
      add(REF.acceptance, '编辑前写独立验收；覆盖成功、失败/恢复与最可能的误解');
      addWhen(REF.workflow, '涉及代码或测试改动时');
      addPlatformRecipe();
      addWhen(REF.designExercises, '需要视觉、颜色、图标、混排或身份校样练习时');
      if (visualUnresolved) {
        add(REF.directionExploration, '未决视觉语言：并排方向、命名轴、代表性校样与方向选择');
        addWhen(REF.tasteExtraction, '当借鉴公开产物参考时，提取可测关系与不适用边界');
        addWhen(REF.referenceStudy, '当记录外部参考与原作边界时');
      }
      if (flags.has('usesReference') || t.deliverable === 'website') {
        add(REF.tasteExtraction, '需要从参考提取可测规则并给出不适用范围');
        add(REF.referenceStudy, '记录参考观察、测量、借用/拒绝与来源边界');
      }
      if (d.includeBuilding) {
        add(REF.projectSpec, '把当前页面/组件映射到唯一项目规范并说明继承');
        add(REF.designSpec, '版本化项目设计规范：kind、取舍、反例、推翻条件与证据');
        if (['web', 'h5'].includes(t.platform)) add(REF.designSpecTool, '生成/检查共享令牌、例外与跨页传播');
        else addWhen(REF.designSpecTool, '仅 JSON/CSS 页面使用；原生端核查项目主题资源、构建与实际渲染');
        add(REF.platformCraft, '读取目标平台交互/可访问性/宿主约束');
        add(REF.visualCraft, '分组、对齐、层级、图标与可访问性底线');
        if (t.stage === 'proof' || ['new-product', 'new-page', 'redesign'].includes(t.change) || ['website', 'design-system'].includes(t.deliverable)) {
          add(REF.typographyBrand, '真实字体/字阶/品牌主次与宿主真实字重');
          add(REF.typographySpecimen, '修改页面或视觉系统前先做真实长度排版/品牌样张');
        } else {
          addWhen(REF.typographyBrand, '当排版、字阶或品牌表现变化时');
          addWhen(REF.typographySpecimen, '当排版/品牌变化前需要样张时');
        }
        addWhen(REF.tokenAdherence, '当令牌、组件契约、跨平台映射或例外变化时');
        addWhen(REF.sourceInventory, '当需要只读来源/组件清单盘点时');
        addWhen(REF.sourceInventoryTool, '当运行只读来源盘点 CLI 时');
        add(REF.reviewValidation, '设计评审、用户任务验证、工程自动化分开留证，不能相互替代');
      } else {
        add(REF.reviewValidation, '视觉传播的设计评审与受众验证必须与文件/导出检查分开');
        addWhen(REF.typographyBrand, '当字体/排版是构图或识别的主要手段时');
        addWhen(REF.typographySpecimen, '当需要在实际尺寸检验字体/排版时');
      }
      if (t.risk === 'high' || t.risk === 'medium') add(REF.reviewValidation, '中高风险需要独立设计评审与真实用户/领域验证');
    }
  }
  if (t.externalSkills.length) add(REF.coexistence, '按阶段确定唯一负责人，复用已有决定，避免重复提问和审批');

  // Stage plan for product/visual work.
  if (['product', 'visual'].includes(d.kind)) {
    if (!local && !verifying) {
      const full = [];
      if (visualUnresolved) {
        full.push('brief', 'explore', 'proof');
        if (d.includeBuilding) full.push('spec');
      } else {
        full.push('brief');
        if (t.stage === 'proof') full.push('proof');
        if ((!hasSpec || t.stage === 'spec') && d.includeBuilding) full.push('spec');
      }
      full.push('build');
      full.push('verify');
      fullStages = full;
    }
    const order = config.stageOrder;
    const requestedStage = t.stage === 'change' ? 'build' : t.stage;
    let startIndex = 0;
    if (requestedStage === 'build' && visualUnresolved) {
      warnings.push(`视觉语言尚未解决，先补齐 ${fullStages.slice(0, -2).join(' → ')}。`);
    } else if (!local && !verifying) {
      const targetIndex = Math.max(0, order.indexOf(requestedStage));
      const found = fullStages.findIndex(stage => order.indexOf(stage) >= targetIndex);
      startIndex = found < 0 ? 0 : found;
    }
    const selected = fullStages.slice(startIndex);
    steps = selected.map(stage => ({
      ...(d.kind === 'visual' && stage !== 'explore' ? config.visualSteps[stage] : config.stageSteps[stage]),
      id: stage,
      skills: ownerSkills(stage, d)
    }));
    if (local && t.stage === 'brief') warnings.push('局部修复按策略只保留 build/verify 或 verify，不重走任务简报。');
  }

  if (d.kind === 'product' && flags.has('objectLookup')) {
    add(REF.lookupProof, '按来时线索找对象，在真实可用宽度验证易混记录与操作对象');
    if (flags.has('affectsState') && ['web', 'h5', 'cross-platform'].includes(t.platform)) {
      addWhen(REF.inputVerifier, 'Web 查找后用键盘提交时，长按查找键不得写入，松开后独立确认只写入目标一次');
    }
  }
  if (['product', 'copy', 'motion'].includes(d.kind)) {
    const state = ['affectsBatch', 'affectsProgress', 'affectsState'].some(f => flags.has(f));
    const spatial = flags.has('sharedElement') || flags.has('containerTransition');
    const effects = flags.has('effectSelection') || flags.has('newEffect');
    const react = ['web', 'h5'].includes(t.platform) && flags.has('reactAnimatedPrimitives');
    if (state) add(REF.stateContracts, '核实状态来源、集合与重试范围');
    if (config.atlas && d.kind === 'product' && flags.has('affectsState') && ['web', 'h5', 'cross-platform'].includes(t.platform)) {
      addWhen(config.atlas.verify, '用真实操作核对作用范围、二击、焦点、旧提示及撤销后的旁项');
      if (!verifying) {
        addWhen(config.atlas.mark, '没有合适组件且仅改变个人可逆记号时，验证单向设置与独立撤销');
        addWhen(config.atlas.authorize, '没有合适组件且影响他人权益或实物交接时，验证独立授权与取消');
      }
    }
    if (state || spatial) add(REF.actionFeedback, '对照真实状态和恢复路径');
    if (spatial) add(REF.spatialContinuity, '核对共享对象、来源与返回');
    if (effects) add(REF.motionIndex, '选择适合时钟和宿主的技术');
    if (react) add(REF.animateUi, '检查动画原语与宿主控件契约');
    if (d.kind === 'product') {
      const build = steps.find(step => step.id === 'build');
      if (state) {
        add(REF.chineseMicrocopy, '核对范围、计数与下一步');
        build?.skills.push('refining-interface-copy');
      }
      if (spatial || effects || react || flags.has('affectsProgress')) {
        add(REF.interruptionPerformance, '检查打断与减动');
        add(REF.motionChoreography, '区分输入、业务和导演时间');
        build?.skills.push('crafting-interface-motion');
      }
    }
  }
  if (flags.has('sourceInventory')) {
    add(REF.sourceInventory, '盘点现有权威源');
    add(REF.sourceInventoryTool, '只读清点令牌和组件');
  }
  if (flags.has('needsExercises')) add(REF.designExercises, '按当前问题选一项校样练习');
  const skills = [...new Set(steps.flatMap(step => step.skills))];
  for (const name of skills) addSkill(name);
  if (!steps.some(step => step.id === 'brief')) required.delete(REF.productDefinition);
  const exploring = steps.some(step => step.id === 'explore');
  if (config.atlas && exploring && d.kind === 'product') {
    add(config.atlas.charter, '初稿前按辨认线索、作用范围和输入方式核对原作与反例');
    add(config.atlas.lookup, '用实际任务找可比案例，先区分只读、个人标记与独立授权');
  }
  if (!exploring) required.delete(REF.directionExploration);
  if (exploring && d.kind === 'visual') addWhen(REF.tasteExtraction, '需要从原作提取可测关系时');

  const exploration = {
    triggered: exploring,
    reason: verifying ? '只核查既有交付物，不重开设计。' : steps[0].id === 'proof' ? '校样已给方向，固定内容并隔离变量。' : exploring
      ? '新产品/新页面/重构尚未有已批视觉语言或已批准项目规范'
      : (local ? '局部修复沿用现有设计与规范，不触发方向探索' : (hasSpec ? '已有项目规范/已批准视觉语言，直接继承并只重开变化决定' : '视觉语言已明确，按已给方向实现')),
    directions: exploring ? {
      min: 2,
      max: 3,
      mustDifferBy: d.kind === 'visual' ? ['composition', 'reading-order', 'subject-relationship'] : ['layout', 'information-order', 'interaction'],
      colorOnlyIsNotDirection: true,
      polishAfterChoice: true
    } : null,
    representativeProof: {
      required: !verifying && !local && ['product', 'visual'].includes(d.kind) && (steps.some(s => s.id === 'proof') || ['new-product', 'new-page', 'redesign'].includes(t.change)),
      scenarios: d.kind === 'visual' ? ['original-size', 'thumbnail', 'crop'] : d.kind === 'product' ? ['normal', 'densest', 'error-or-failure'] : [],
      rules: d.kind === 'visual' ? [config.visualSteps.proof.gate] : d.kind === 'product' ? [config.stageSteps.proof.gate, '排版/品牌变化先做样张并探针实际宿主字体'] : []
    }
  };

  const questions = [];
  if (['product', 'visual'].includes(d.kind) && !local && !verifying) {
    const topics = d.kind === 'visual' ? [
      ['audience', '谁在什么距离、渠道和尺寸下看？'],
      ['task', '必须读懂或记住什么？'],
      ['unknowns', '哪些素材已获授权，什么误读会让稿件退回？']
    ] : [
      ['user', '谁要完成什么任务，上一次实际怎么完成？'],
      ['task', '主要任务、入口和可观察成功结果是什么？'],
      ['business-consequence', '错误或失败的业务后果与不可接受结果是什么？'],
      ['unknowns', '哪些关键事实尚未验证，什么证据会推翻当前方向？']
    ];
    if (d.kind === 'product' && hasSpec && ['new-page', 'new-feature'].includes(t.change)) {
      for (const [id, question] of topics.filter(([id]) => ['task', 'business-consequence'].includes(id))) {
        if (!known.has(id)) questions.push({ id, question });
      }
      if (!known.has('acceptance')) questions.push({ id: 'acceptance', question: '这项新页面/功能的独立验收结果或失败恢复路径是什么？' });
    } else if (['new-product', 'redesign', 'new-page', 'new-feature'].includes(t.change)) {
      for (const [id, question] of topics) if (!known.has(id)) questions.push({ id, question });
    }
  }

  const evidence = evidenceLanes({
    deliveryKind: d.kind,
    deliverable: t.deliverable,
    risk: t.risk,
    change: t.change,
    local
  });

  if (d.kind === 'visual' || d.kind === 'film') {
    evidence.designReview.scope = '先独立记录第一眼，再结合传播目标评构图、阅读顺序和节奏。';
    evidence.userTaskValidation.scope = '请目标受众在实际观看条件下独立复述主题与关键事实，记录误读。';
    evidence.engineeringAutomation.scope = d.kind === 'film'
      ? '核对时间基准、帧序、同步和导出文件回放。'
      : '核对尺寸、裁切、色彩、版次与导出文件回读。';
  }
  if (d.kind === 'drawing') {
    evidence.designReview.scope = d.acceptance;
    evidence.userTaskValidation.status = 'required';
    evidence.engineeringAutomation.scope = '校验文件格式、版次、图层、标注与导出回读。';
  }
  const validateRef = (ref, kind) => {
    if (!safeResourceFile(root, ref)) throw new RouteError(`Missing ${kind} reference: ${ref}`, 'missing-reference');
  };
  for (const ref of required.keys()) validateRef(ref, 'required');
  for (const ref of conditional.keys()) validateRef(ref, 'conditional');

  // A plan may span several approvals. Read each resource at its first use.
  const requiredRefs = [...required.entries()].map(([ref, why]) => {
    const owner = ref.match(/^skills\/([^/]+)\//)?.[1];
    let first = steps.find(step => step.skills.includes(owner));
    if (d.domainReferences?.includes(ref) || [REF.stateContracts, REF.reviewValidation].includes(ref)) first = steps[0];
    if (ref === REF.visualCraft) first = steps.find(s => ['explore', 'proof'].includes(s.id)) || first;
    if (ref === REF.lookupProof) first = steps.find(s => ['explore','proof','build','change','verify'].includes(s.id));
    if ([REF.typographyBrand, REF.typographySpecimen].includes(ref)) first = steps.find(s => s.id === 'proof') || first;
    if ([REF.designSpec, REF.designSpecTool].includes(ref)) first = steps.find(s => ['spec', 'build'].includes(s.id));
    if (t.deliverable === 'website' && [REF.referenceStudy, REF.tasteExtraction].includes(ref)) first = steps[0];
    else if ([REF.referenceStudy, config.atlas?.charter, config.atlas?.lookup].includes(ref)) first = steps.find(s => s.id === 'explore');
    return { path: ref, why, stage: (first || steps[0]).id };
  });
  const conditionalRefs = [...conditional.entries()]
    .filter(([ref]) => !required.has(ref))
    .map(([ref, when]) => ({ path: ref, when }));

  return {
    ok: true,
    route,
    routingVersion: config.version,
    input: t,
    classification: {
      deliverable: t.deliverable,
      deliverableLabel: d.label,
      kind: d.kind,
      platform: t.platform,
      stage: t.stage,
      risk: t.risk,
      change: t.change,
      localFix: local,
      visualLanguage: ['product', 'visual'].includes(d.kind) ? (visualUnresolved ? 'unresolved' : 'resolved') : 'not-applicable'
    },
    inheritance: {
      hasProjectSpec: Boolean(project.source) || hasSpec,
      source: project.source,
      approvedSpecIds: project.approvedIds || [],
      schemaVersion: project.schemaVersion,
      projectVersion: project.projectVersion,
      pages: project.pages,
      inheritApprovedSpec: hasSpec && !visualUnresolved,
      rule: hasSpec
        ? '继承已批准项目规范/令牌/组件；只重开受影响决定，不按页重新选风格。'
        : '未确认已批规范；仅对未决的新设计开展方向探索。'
    },
    skills,
    steps,
    exploration,
    domain: { gate: d.gate || null, acceptance: d.acceptance || null },
    references: {
      required: requiredRefs,
      conditional: conditionalRefs,
      provenance: {
        sourceOnly: true,
        note: '仅用于来源调查或规则修订，不是运行时依赖，不要求每次任务读取。',
        paths: ['docs/design-kb-synthesis.md', 'docs/knowledge-lifecycle.md', 'docs/skill-coexistence-audit.md']
      }
    },
    evidence,
    questions,
    askPolicy: '只问尚未回答且会改变下一步投入的选择；已有记录/答案/阶段批准不重复询问；不同阶段审批不互相替代。',
    external,
    warnings,
    constraints: [
      'AutoMatePro 只是待改造业务样本，不能充当设计标杆或布局默认。',
      '不得把令牌检查、脚本通过、示例夹具或截图存在当作用户任务验证或审美通过。',
      '外部技能与旧规则若重叠或冲突，先按 integrations/skill-coexistence.md 定阶段负责人和唯一权威来源，不拼接提示词。'
    ]
  };
}

function parseArgs(args) {
  const out = {};
  const lists = new Set(['known', 'flags', 'external-skills']);
  const allowed = new Set(['deliverable', 'platform', 'stage', 'risk', 'change', 'visual-language', 'approved-spec', 'known', 'flags', 'external-skills', 'project', 'task', 'json', 'check', 'help']);
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (!arg.startsWith('--')) throw new RouteError(`Unexpected argument: ${arg}`, 'invalid-input');
    const key = arg.slice(2);
    if (!allowed.has(key)) throw new RouteError(`Unknown option: --${key}`, 'invalid-input');
    if (key === 'help' || key === 'json' || key === 'check' || key === 'approved-spec') { out[key] = true; continue; }
    if (!args[i + 1] || args[i + 1].startsWith('--')) throw new RouteError(`Option ${arg} needs a value`, 'invalid-input');
    const value = args[++i];
    if (lists.has(key)) out[key] = value.split(',').map(s => s.trim()).filter(Boolean);
    else out[key] = value;
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const usage = [
    'node tools/route.mjs --check',
    'node tools/route.mjs --deliverable <id> --platform <id> --stage <id> --risk <low|medium|high> --change <id> [--visual-language resolved|unresolved] [--known a,b] [--flags a,b] [--external-skills a,b] [--approved-spec] [--project <dir>] [--json]',
    'node tools/route.mjs --task <task.json> [--project <dir>] [--json]',
    'Read-only deterministic routing by deliverable/platform/stage/risk/change. Never writes files or calls external services.'
  ].join('\n');
  try {
    const options = parseArgs(process.argv.slice(2));
    if (options.help) {
      console.log(usage);
    } else if (options.check) {
      const config = loadRouting(defaultRoot);
      const errors = validateRoutingConfig(config, defaultRoot);
      console.log(JSON.stringify({ ok: errors.length === 0, errors, deliverables: Object.keys(config.deliverables).length, allowed: config.allowed }, null, 2));
      process.exitCode = errors.length ? 1 : 0;
    } else {
      let task = {};
      if (options.task) task = readJson(path.resolve(options.task), options.task);
      const map = {
        deliverable: options.deliverable,
        platform: options.platform,
        stage: options.stage,
        risk: options.risk,
        change: options.change,
        visualLanguage: options['visual-language'],
        approvedSpec: options['approved-spec'] ? true : undefined,
        known: options.known,
        flags: options.flags,
        externalSkills: options['external-skills']
      };
      for (const [key, value] of Object.entries(map)) if (value !== undefined) task[key] = value;
      const plan = routeTask(task, { projectDir: options.project || null });
      console.log(JSON.stringify(plan, null, 2));
    }
  } catch (error) {
    console.error(error instanceof RouteError ? `${error.code}: ${error.message}` : (error.stack || error.message));
    process.exitCode = error instanceof RouteError && error.code === 'invalid-input' ? 2 : 1;
  }
}
