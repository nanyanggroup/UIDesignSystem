(function () {
  'use strict';

  const { el, matchesQuery, initAddDialog } = window.SHIYE;
  const docs = window.SHIYE_DATA.docs.map(doc => ({ ...doc }));
  const topics = window.SHIYE_DATA.topics;

  const libraryScope = document.querySelector('#library-scope');
  const topicList = document.querySelector('#topic-list');
  const list = document.querySelector('#browse-doc-list');
  const filterInput = document.querySelector('#doc-filter');
  const clearFilter = document.querySelector('#browse-clear-filter');
  const empty = document.querySelector('#browse-filter-empty');
  const listStatus = document.querySelector('#browse-list-status');
  const openAdd = document.querySelector('#open-add');
  const dialog = document.querySelector('#add-dialog');
  let query = '';

  function updateScope() {
    libraryScope.textContent = docs.length + ' 项资料 · ' + topics.length + ' 个主题';
  }

  function renderTopics() {
    topicList.replaceChildren(...topics.map(topic => {
      const item = el('li', 'topic-item');
      const link = el('a', 'topic-link');
      link.href = 'review.html?topic=' + encodeURIComponent(topic.id);
      link.setAttribute('aria-label', '去核对：' + topic.name + '（' + topic.docIds.length + ' 项）');
      link.append(
        el('span', 'topic-link__name', topic.name),
        el('span', 'topic-link__count numeric', topic.docIds.length + ' 项')
      );
      item.append(link);
      return item;
    }));
  }

  function renderDocs() {
    const visible = docs.filter(doc => matchesQuery(doc, query));
    list.replaceChildren(...visible.map(doc => {
      const item = el('li', 'doc-row doc-row--library');
      item.dataset.docId = doc.id;
      const body = el('span', 'doc-row__body');
      body.append(
        el('span', 'doc-row__name', doc.name),
        el('span', 'doc-row__note', [doc.kind, doc.note].filter(Boolean).join(' · '))
      );
      item.append(el('span', 'doc-row__id numeric', doc.id), body);
      return item;
    }));
    empty.hidden = visible.length > 0;
  }

  function announce(message) {
    listStatus.textContent = message;
  }

  filterInput.addEventListener('input', () => {
    query = filterInput.value;
    renderDocs();
  });
  clearFilter.addEventListener('click', () => {
    filterInput.value = '';
    query = '';
    renderDocs();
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
      filterInput.value = '';
      query = '';
      updateScope();
      renderDocs();
      announce('已添加 ' + doc.id + ' ' + doc.name);
    }
  });

  updateScope();
  renderTopics();
  renderDocs();
})();
