(function () {
  'use strict';

  const ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    left: '<path d="M15 6l-6 6 6 6"/>',
    right: '<path d="M9 6l6 6-6 6"/>',
    archive: '<path d="M4 7h16M5 7l1 12h12l1-12M9 7V4h6v3M10 11h4"/>'
  };

  function icon(name) {
    return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>';
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function normalize(value) {
    return String(value || '').trim().toLowerCase();
  }

  function matchesQuery(doc, query) {
    const needle = normalize(query);
    if (!needle) return true;
    return [doc.id, doc.name, doc.kind, doc.note].some(value => normalize(value).includes(needle));
  }

  function formatDocs(docs) {
    return docs.map(doc => doc.id + ' ' + doc.name).join('、');
  }

  function initAddDialog(options) {
    const { docs, onAdded, trigger, dialog, form, idInput, nameInput, error, cancel, clear } = options;
    let opener = trigger;

    function open() {
      if (trigger.disabled) return;
      opener = trigger;
      error.hidden = true;
      error.textContent = '';
      if (!dialog.open) dialog.showModal();
      idInput.focus();
    }

    function showError(message, field) {
      error.textContent = message;
      error.hidden = false;
      if (field) field.focus();
    }

    trigger.addEventListener('click', open);
    cancel.addEventListener('click', () => dialog.close('cancel'));
    clear.addEventListener('click', () => {
      idInput.value = '';
      nameInput.value = '';
      error.hidden = true;
      error.textContent = '';
      idInput.focus();
    });
    dialog.addEventListener('close', () => {
      if (opener && !opener.disabled) opener.focus();
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const id = idInput.value.trim();
      const name = nameInput.value.trim();
      if (!id) return showError('请填写资料编号。', idInput);
      if (!/^[A-Za-z0-9_-]+$/.test(id)) return showError('资料编号只能包含字母、数字、短横线或下划线。', idInput);
      if (!name) return showError('请填写资料名称。', nameInput);
      if (docs.some(doc => doc.id === id)) return showError('编号 ' + id + ' 已存在，请换一个编号。', idInput);
      const doc = { id, name, kind: '资料', note: '刚刚添加', warning: '' };
      docs.push(doc);
      idInput.value = '';
      nameInput.value = '';
      error.hidden = true;
      dialog.close('added');
      onAdded(doc);
    });
  }

  window.SHIYE = { icon, el, normalize, matchesQuery, formatDocs, initAddDialog };
})();
