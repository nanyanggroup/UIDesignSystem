(function () {
  'use strict';

  const { el, matchesQuery, formatDocs, initAddDialog } = window.SHIYE;
  const STAGES = ['读取本地文件', '校验附件完整性', '写入归档包'];
  const STAGE_MS = 560; // EX-01: local simulated service, one real delay per stage.
  const FIRST_ATTEMPT_FAILURE = { '08': '文件被占用' };

  const docs = window.SHIYE_DATA.docs.map(doc => ({ ...doc }));
  const topics = window.SHIYE_DATA.topics || [];
  const selection = new Set();
  const archived = new Set();
  const attempts = new Map();
  let activeTopic = null;
  let run = null; // { targetIds, statuses, failures, activeCount, busyRetry }
  let busy = false;
  let currentStage = '';
  let query = '';

  const list = document.querySelector('#review-doc-list');
  const filterInput = document.querySelector('#doc-filter');
  const clearFilter = document.querySelector('#review-clear-filter');
  const empty = document.querySelector('#review-filter-empty');
  const listStatus = document.querySelector('#review-list-status');
  const scopeLabel = document.querySelector('#scope-label');
  const scopeReset = document.querySelector('#scope-reset');
  const openAdd = document.querySelector('#open-add');
  const dialog = document.querySelector('#add-dialog');

  const resultPanel = document.querySelector('#result-panel');
  const resultHeading = document.querySelector('#result-heading');
  const resultSummary = document.querySelector('#result-summary');
  const resultWarning = document.querySelector('#result-warning-detail');

  const selectionCount = document.querySelector('#selection-count');
  const archivePreview = document.querySelector('#archive-preview');
  const archiveStatus = document.querySelector('#archive-status');
  const archiveLive = document.querySelector('#archive-live');
  const actionReason = document.querySelector('#action-reason');
  const archiveButton = document.querySelector('#archive-button');
  const archiveButtonLabel = document.querySelector('#archive-button-label');
  const progress = document.querySelector('#archive-progress');

  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function announce(message) {
    listStatus.textContent = message;
  }

  function scopeDocs() {
    if (!activeTopic) return docs.slice();
    return activeTopic.docIds.map(id => docs.find(doc => doc.id === id)).filter(Boolean);
  }

  function visibleDocs() {
    return scopeDocs().filter(doc => matchesQuery(doc, query));
  }

  function updateScope() {
    const scoped = scopeDocs();
    scopeLabel.textContent = activeTopic
      ? '主题：' + activeTopic.name + ' · ' + scoped.length + ' 项'
      : '全部资料 · ' + docs.length + ' 项';
    scopeReset.hidden = !activeTopic;
  }

  function selectedIds() {
    return docs.filter(doc => selection.has(doc.id)).map(doc => doc.id);
  }

  function unfinishedIds() {
    return run ? run.targetIds.filter(id => run.statuses[id] !== 'success') : [];
  }

  function docState(doc) {
    if (run && Object.hasOwn(run.statuses, doc.id)) return run.statuses[doc.id];
    return archived.has(doc.id) ? 'success' : 'idle';
  }

  function rowFor(id) {
    return Array.from(list.children).find(row => row.dataset.docId === id) || null;
  }

  function updateRowState(doc) {
    const row = rowFor(doc.id);
    if (!row) return;
    const checkbox = row.querySelector('input[type="checkbox"]');
    const status = row.querySelector('[data-row-status]');
    const state = docState(doc);
    const warning = state === 'success' && Boolean(doc.warning);
    row.dataset.status = state;
    row.dataset.warning = String(warning);
    row.dataset.attempts = String(attempts.get(doc.id) || 0);
    row.classList.toggle('is-selected', state !== 'success' && selection.has(doc.id));
    row.classList.toggle('is-archived', state === 'success');
    row.classList.toggle('is-failed', state === 'failure');
    row.classList.toggle('is-busy', busy && state === 'pending');
    if (state === 'success') {
      checkbox.checked = false;
      checkbox.disabled = true;
      selection.delete(doc.id);
      status.textContent = warning ? '已归档 · ' + doc.warning : '已归档';
    } else if (state === 'failure') {
      checkbox.checked = selection.has(doc.id);
      checkbox.disabled = busy;
      status.textContent = '失败：' + (run?.failures[doc.id] || '本次未完成');
    } else if (state === 'pending') {
      checkbox.checked = selection.has(doc.id);
      checkbox.disabled = true;
      status.textContent = busy ? '处理中' : '待处理';
    } else {
      checkbox.checked = selection.has(doc.id);
      checkbox.disabled = busy;
      status.textContent = '';
    }
  }

  function updateAllRows() {
    for (const doc of docs) updateRowState(doc);
  }

  function makeRow(doc) {
    const row = el('li', 'doc-row');
    row.dataset.docId = doc.id;
    const label = el('label', 'doc-row__check');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'checkbox';
    checkbox.value = doc.id;
    checkbox.setAttribute('aria-label', '选择资料 ' + doc.id + ' ' + doc.name);
    checkbox.addEventListener('change', () => {
      if (busy || archived.has(doc.id)) {
        checkbox.checked = selection.has(doc.id);
        return;
      }
      if (checkbox.checked) selection.add(doc.id);
      else selection.delete(doc.id);
      updateRowState(doc);
      updateFooter();
    });
    const body = el('span', 'doc-row__body');
    body.append(el('span', 'doc-row__name', doc.name), el('span', 'doc-row__note', [doc.kind, doc.note].filter(Boolean).join(' · ')));
    const status = el('span', 'doc-row__status');
    status.dataset.rowStatus = '';
    label.append(checkbox, el('span', 'doc-row__id numeric', doc.id), body);
    row.append(label, status);
    return row;
  }

  function renderList() {
    const visible = visibleDocs();
    list.replaceChildren(...visible.map(makeRow));
    for (const doc of docs) updateRowState(doc);
    empty.hidden = visible.length > 0;
  }

  function updateFooter() {
    const selected = selectedIds();
    const count = selected.length;
    const unfinished = unfinishedIds();
    const selectedDocs = docs.filter(doc => selection.has(doc.id));
    const retryMode = !busy && Boolean(run) && unfinished.length > 0 &&
      count === unfinished.length && selected.every(id => unfinished.includes(id));

    openAdd.disabled = busy;
    archivePreview.textContent = '';
    actionReason.textContent = '';

    if (busy) {
      selectionCount.textContent = '已选 ' + count + ' 项';
      archivePreview.textContent = selectedDocs.length ? formatDocs(selectedDocs) : '';
      archiveButton.disabled = true;
      archiveButton.setAttribute('aria-busy', 'true');
      archiveButtonLabel.textContent = run.busyRetry ? '正在重试…' : '正在归档…';
      return;
    }

    archiveButton.removeAttribute('aria-busy');
    const allComplete = Boolean(run) && run.targetIds.length > 0 && unfinished.length === 0;
    if (count === 0) {
      archiveButton.disabled = true;
      if (allComplete) {
        const successIds = run.targetIds.filter(id => run.statuses[id] === 'success');
        const warnDocs = successIds
          .map(id => docs.find(doc => doc.id === id))
          .filter(doc => doc && doc.warning);
        selectionCount.textContent = '已归档 ' + successIds.length + ' 项';
        archivePreview.textContent = warnDocs.length ? '含 ' + warnDocs.length + ' 项警告' : '';
        actionReason.textContent = '';
        archiveButtonLabel.textContent = '全部完成';
      } else {
        selectionCount.textContent = '已选 0 项';
        archiveButtonLabel.textContent = '归档所选';
        actionReason.textContent = '选择要归档的资料';
      }
      return;
    }

    archiveButton.disabled = false;
    if (retryMode) {
      selectionCount.textContent = '待重试 ' + count + ' 项';
      archivePreview.textContent = selectedDocs.map(doc => doc.id + ' ' + doc.name).join('；');
      actionReason.textContent = '';
      archiveButtonLabel.textContent = '重试未完成项（' + count + '）';
    } else {
      selectionCount.textContent = '已选 ' + count + ' 项';
      archivePreview.textContent = formatDocs(selectedDocs);
      archiveButtonLabel.textContent = '归档所选（' + count + '）';
    }
  }

  function renderResult() {
    const total = run.targetIds.length;
    const success = run.targetIds.filter(id => run.statuses[id] === 'success');
    const failure = run.targetIds.filter(id => run.statuses[id] === 'failure').length;
    const pending = run.targetIds.filter(id => run.statuses[id] === 'pending').length;
    const warnDocs = success.map(id => docs.find(doc => doc.id === id)).filter(doc => doc && doc.warning);
    const parts = ['成功 ' + success.length + ' 项' + (warnDocs.length ? '（含 ' + warnDocs.length + ' 项有警告）' : '')];
    if (failure) parts.push('失败 ' + failure + ' 项');
    if (pending) parts.push('未开始 ' + pending + ' 项');
    resultHeading.textContent = failure ? '部分完成' : pending ? '进行中' : '全部完成';
    resultSummary.textContent = '本次归档 ' + total + ' 项：' + parts.join('，') + '。';
    if (warnDocs.length) {
      const warnList = warnDocs.map(doc => doc.id + ' ' + doc.name + '（' + doc.warning + '）').join('；');
      resultWarning.textContent = (failure || pending ? '有警告：' : '未消除警告：') + warnList;
      resultWarning.hidden = false;
    } else {
      resultWarning.textContent = '';
      resultWarning.hidden = true;
    }
    resultPanel.hidden = false;
    resultPanel.dataset.state = failure || pending ? 'partial' : 'complete';
  }

  function updatePendingRows() {
    for (const id of run.targetIds) {
      if (run.statuses[id] !== 'pending') continue;
      const doc = docs.find(item => item.id === id);
      if (doc) updateRowState(doc);
    }
  }

  async function execute(serviceIds, retryMode) {
    const prefix = retryMode ? '正在重试 ' : '正在归档 ';
    for (const stage of STAGES) {
      currentStage = stage;
      archiveStatus.textContent = prefix + run.activeCount + ' 项 · ' + stage;
      updatePendingRows();
      await sleep(STAGE_MS);
    }
    for (const id of serviceIds) {
      const count = (attempts.get(id) || 0) + 1;
      attempts.set(id, count);
      const failure = count === 1 ? FIRST_ATTEMPT_FAILURE[id] : null;
      if (failure) {
        run.statuses[id] = 'failure';
        run.failures[id] = failure;
      } else {
        run.statuses[id] = 'success';
        delete run.failures[id];
        archived.add(id);
        selection.delete(id);
      }
    }
    busy = false;
    currentStage = '';
    progress.hidden = true;
    renderResult();
    const unfinished = unfinishedIds();
    archiveStatus.textContent = '';
    archiveLive.textContent = unfinished.length
      ? '已停止：' + unfinished.length + ' 项未完成'
      : '归档完成：' + run.targetIds.length + ' 项已处理';
    updateAllRows();
    updateFooter();
  }

  function startRun() {
    if (busy) return;
    const selected = selectedIds();
    if (!selected.length) return;
    const unfinished = unfinishedIds();
    const retryMode = Boolean(run) && unfinished.length > 0 &&
      selected.length === unfinished.length && selected.every(id => unfinished.includes(id));
    const serviceIds = retryMode ? unfinished : selected;

    if (!retryMode) {
      run = {
        targetIds: selected.slice(),
        statuses: Object.fromEntries(selected.map(id => [id, 'pending'])),
        failures: {}
      };
    } else {
      for (const id of serviceIds) run.statuses[id] = 'pending';
    }
    run.activeCount = serviceIds.length;
    run.busyRetry = retryMode;

    busy = true;
    currentStage = STAGES[0];
    progress.hidden = false;
    resultPanel.hidden = true;
    archiveLive.textContent = '';
    archiveStatus.textContent = (retryMode ? '正在重试 ' : '正在归档 ') + run.activeCount + ' 项 · ' + currentStage;
    updateAllRows();
    updateFooter();
    execute(serviceIds, retryMode);
  }

  archiveButton.addEventListener('click', startRun);

  filterInput.addEventListener('input', () => {
    query = filterInput.value;
    renderList();
  });
  clearFilter.addEventListener('click', () => {
    filterInput.value = '';
    query = '';
    renderList();
    filterInput.focus();
  });

  initAddDialog({
    docs,
    trigger: openAdd,
    dialog,
    form: document.querySelector('#add-form'),
    idInput: document.querySelector('#add-id'),
    nameInput: document.querySelector('#add-name'),
    error: document.querySelector('#add-error'),
    cancel: document.querySelector('#add-cancel'),
    clear: document.querySelector('#add-clear'),
    submit: document.querySelector('#add-submit'),
    onAdded(doc) {
      if (activeTopic && !activeTopic.docIds.includes(doc.id)) activeTopic = null;
      filterInput.value = '';
      query = '';
      updateScope();
      renderList();
      updateFooter();
      announce('已添加 ' + doc.id + ' ' + doc.name);
    }
  });

  const topicId = new URLSearchParams(location.search).get('topic');
  activeTopic = topics.find(item => item.id === topicId) || null;

  updateScope();
  renderList();
  updateFooter();
})();
