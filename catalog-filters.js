(() => {
  const filters = document.querySelector('.filters');
  const toggle = filters.querySelector('[data-filter-toggle]');
  const sheet = document.createElement('div');
  sheet.id = 'filter-options';
  sheet.className = 'choice-sheet';
  sheet.hidden = true;
  sheet.setAttribute('role', 'group');
  filters.id = 'filters';
  filters.append(sheet);

  const results = document.querySelector('.catalog-results');
  const views = document.createElement('div');
  views.className = 'result-views';
  views.setAttribute('role', 'group');
  views.setAttribute('aria-label', 'Вид товаров');
  views.innerHTML = '<button type="button" data-view="photo" aria-pressed="true">Фото</button><button type="button" data-view="list" aria-pressed="false">Список</button>';
  filters.querySelector('.sort').before(views);
  const columns = document.createElement('div');
  columns.className = 'list-head';
  columns.setAttribute('aria-hidden', 'true');
  columns.innerHTML = '<span>Деталь</span><span>Артикул</span><span>Производитель</span><span>Цена</span><span>Наличие</span>';
  results.prepend(columns);
  function setView(view) {
    results.dataset.view = view;
    for (const button of views.children) button.setAttribute('aria-pressed', String(button.dataset.view === view));
  }
  setView(sessionStorage.getItem('fp-v3-view') === 'list' ? 'list' : 'photo');
  views.addEventListener('click', event => {
    const button = event.target.closest('[data-view]');
    if (!button) return;
    setView(button.dataset.view);
    sessionStorage.setItem('fp-v3-view', button.dataset.view);
  });

  // The existing selects keep the catalogue state, including URL and reset updates.
  const choices = [];
  let current;

  function close(restoreFocus = false) {
    if (!current) return;
    const trigger = current.trigger;
    current = null;
    trigger.setAttribute('aria-expanded', 'false');
    sheet.hidden = true;
    filters.removeAttribute('data-open-choice');
    if (restoreFocus) trigger.focus({ preventScroll: true });
  }

  function open(choice) {
    close();
    current = choice;
    const { select, trigger, title } = choice;
    filters.dataset.openChoice = select.hasAttribute('data-sort') ? 'sort' : 'filter';
    trigger.setAttribute('aria-expanded', 'true');
    sheet.setAttribute('aria-label', title);
    const options = Array.from(select.options, option => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'choice-option';
      button.textContent = option.text;
      button.dataset.value = option.value;
      button.tabIndex = -1;
      button.setAttribute('aria-pressed', String(option.selected));
      return button;
    });
    sheet.replaceChildren(...options);
    sheet.hidden = false;
    options[select.selectedIndex]?.focus({ preventScroll: true });
  }

  for (const select of filters.querySelectorAll('select')) {
    const label = select.closest('label');
    const title = select.getAttribute('aria-label') || label.firstChild.textContent.trim();
    const field = document.createElement('div');
    field.className = label.className;
    const caption = document.createElement('span');
    caption.textContent = select.hasAttribute('data-sort') ? 'Сортировка' : title;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'choice-trigger';
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', sheet.id);
    label.replaceWith(field);
    select.hidden = true;
    field.append(caption, trigger, select);
    const choice = { select, title, trigger };
    choices.push(choice);
    trigger.addEventListener('click', () => current === choice ? close(true) : open(choice));
    trigger.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      open(choice);
    });
  }

  function refresh() {
    for (const { select, trigger, title } of choices) {
      const text = select.selectedOptions[0].text;
      trigger.textContent = text;
      trigger.setAttribute('aria-label', title + ', ' + text);
    }
  }
  document.addEventListener('catalog:updated', refresh);
  refresh();
  sheet.addEventListener('click', event => {
    const option = event.target.closest('.choice-option');
    if (!option || !current) return;
    const { select } = current;
    select.value = option.dataset.value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    close(true);
  });
  sheet.addEventListener('keydown', event => {
    if (event.key === 'Tab' || event.key === 'Escape') {
      if (event.key === 'Escape') event.preventDefault();
      close(true);
      return;
    }
    const options = [...sheet.children];
    const index = options.indexOf(document.activeElement);
    const columns = getComputedStyle(sheet).gridTemplateColumns.split(' ').length;
    const steps = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns };
    let next;
    if (event.key in steps) next = Math.max(0, Math.min(options.length - 1, index + steps[event.key]));
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    else if (event.key.length === 1 && event.key.trim() && !event.ctrlKey && !event.metaKey) {
      const ordered = options.slice(index + 1).concat(options.slice(0, index + 1));
      next = options.indexOf(ordered.find(option => option.textContent.toLowerCase().startsWith(event.key.toLowerCase())));
    }
    if (next === undefined || next < 0) return;
    event.preventDefault();
    options[next].focus();
  });
  function dismissOutside(event) {
    if (current && !sheet.contains(event.target) && !current.trigger.contains(event.target)) close();
  }
  document.addEventListener('pointerdown', dismissOutside);
  document.addEventListener('focusin', dismissOutside);
  if (location.hash === '#filters') {
    toggle.click();
    filters.scrollIntoView({ block: 'start' });
  }
})();
