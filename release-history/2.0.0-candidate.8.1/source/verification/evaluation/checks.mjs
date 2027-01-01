// Shared checks for evaluation verifiers and tests.
// They check observable copy/structure only; visual quality and user understanding stay human review.

// Run via page.evaluate(checkTransition, contract) after the UI settles. CSS selectors
// scope each expectation; expired text is a literal DOM fragment, not evidence of speech.
export function checkTransition({ focus, expired = [] } = {}) {
  const active = document.activeElement;
  const errors = [];
  if (focus !== undefined && !active?.matches(focus)) errors.push('focus-target-mismatch');

  const normalize = text => text.replace(/\s+/g, ' ').trim();
  const stale = expired.filter(({ selector, text }) => {
    if (!selector?.trim() || !text?.trim()) throw new TypeError('Expected a selector and nonempty expired text');
    return [...document.querySelectorAll(selector)].some(el => normalize(el.textContent).includes(normalize(text)));
  });
  if (stale.length) errors.push('expired-message');
  return { ok: errors.length === 0, errors, active: { tag: active?.tagName, id: active?.id }, stale };
}

export const PROTOTYPE_CONTROL_PATTERNS = [
  /场景预览|演示场景|重置演示|演示模式|原型预览|评审模式|方向\s*[AB](?:\b|$)|方案\s*[AB](?:\b|$)|首次打开|回来继续|跳到状态|切换方向|模拟失败|本地离线演示/i,
  /prototype|demo\s*(?:mode|controls?|scenario)|reset\s*demo/i
];

export function isPrototypeControl(label) {
  const text = String(label || '').replace(/\s+/g, ' ').trim();
  return PROTOTYPE_CONTROL_PATTERNS.some(pattern => pattern.test(text));
}

const firstMatch = (text, patterns) => {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return Number(match[1]);
  }
  return null;
};

export function parseBatchSummary(text) {
  const normalized = String(text || '').replace(/\s+/g, ' ').trim();
  const total = firstMatch(normalized, [/本次归档\s*(\d+)\s*项/, /(?:共|总计|批次)\s*(\d+)\s*(?:项|份)/]);
  const success = firstMatch(normalized, [/成功\s*(\d+)\s*(?:项|份)?/]);
  const failure = firstMatch(normalized, [/失败\s*(\d+)\s*(?:项|份)?/]);
  const pending = firstMatch(normalized, [/(?:未开始|未处理|待处理)\s*(\d+)\s*(?:项|份)?/]);
  const nestedWarnings = firstMatch(normalized, [
    /[（(][^（）()]*?(?:含|其中)?\s*(\d+)\s*项有警告[^（）()]*?[）)]/,
    /(?:含|其中)\s*(\d+)\s*项有警告/
  ]);
  const withoutNested = normalized
    .replace(/[（(][^（）()]*有警告[^（）()]*[）)]/g, '')
    .replace(/(?:含|其中)\s*\d+\s*项有警告/g, '');
  const standaloneMatches = [...withoutNested.matchAll(/(?:^|[·，,；;、\s])(?:有)?警告\s*(\d+)\s*(?:项|份)?/g)]
    .map(match => Number(match[1]));
  const standaloneWarnings = standaloneMatches.reduce((sum, value) => sum + value, 0);
  return {
    text: normalized,
    total,
    success,
    failure,
    pending,
    nestedWarnings,
    standaloneWarnings,
    additiveTotal: (success ?? 0) + (failure ?? 0) + (pending ?? 0) + standaloneWarnings
  };
}

export function checkBatchSummary(text, expected = {}) {
  const parsed = parseBatchSummary(text);
  const errors = [];
  const success = parsed.success ?? 0;
  const failure = parsed.failure ?? 0;
  const pending = parsed.pending ?? 0;
  const warnings = parsed.nestedWarnings ?? 0;

  if (parsed.total === null) errors.push('summary-total-missing');
  if (parsed.success === null) errors.push('summary-success-missing');
  if (parsed.total !== null && (success + failure + pending !== parsed.total || (parsed.standaloneWarnings > 0 && parsed.additiveTotal !== parsed.total))) {
    errors.push('summary-counts-do-not-add-up');
  }
  if (parsed.standaloneWarnings > 0) {
    errors.push('duplicate-warning-count');
    errors.push('warning-must-be-subset-of-success');
  }
  if (warnings > success) errors.push('warning-exceeds-success');

  if (expected.total !== undefined && parsed.total !== expected.total) errors.push('summary-total-mismatch');
  if (expected.success !== undefined && parsed.success !== expected.success) errors.push('summary-success-mismatch');
  if (expected.failure !== undefined && failure !== expected.failure) errors.push('summary-failure-mismatch');
  if (expected.pending !== undefined && pending !== expected.pending) errors.push('summary-pending-mismatch');
  if (expected.warnings !== undefined && warnings !== expected.warnings) errors.push('summary-warning-mismatch');
  return { ok: errors.length === 0, errors, parsed };
}

export function checkRetryPrompt({ visibleText = '', controls = [], allSucceeded = false }) {
  const retryControls = controls.filter(label => /重试/.test(label));
  const retryCopy = /(?:重试未完成|重试失败|从上次(?:结果)?继续|继续处理未完成|重新执行未完成)/.test(visibleText);
  const errors = [];
  if (allSucceeded) {
    if (retryControls.length) errors.push('retry-control-still-visible-after-success');
    if (retryCopy) errors.push('retry-prompt-still-visible-after-success');
  }
  return { ok: errors.length === 0, errors, retryControls, retryCopy };
}

export function checkCompletionCopy({ visibleText = '', expectedWarnings = [] } = {}) {
  const errors = [];
  if (/尚未选择|未选择资料|请选择资料|未选择任何/.test(visibleText)) errors.push('empty-selection-placeholder-after-completion');
  for (const warning of expectedWarnings) {
    if (warning && !visibleText.includes(warning)) errors.push(`missing-warning-detail:${warning}`);
  }
  return { ok: errors.length === 0, errors };
}
