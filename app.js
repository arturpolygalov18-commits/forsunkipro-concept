const catalog = window.fpCatalog;
const categoriesById = new Map(catalog?.categories.map(category => [category.id, category]));
const priceFormatter = new Intl.NumberFormat('ru-RU');
const catalogPicks = ['injectors-2', 'pumps-2', 'nozzles-1', 'repair-6', 'injectors-6', 'pumps-5', 'injectors-4', 'nozzles-7'];

function setupDisclosure(button, content) {
  if (!button || !content) return;
  function setOpen(open) {
    button.setAttribute('aria-expanded', String(open));
    content.classList.toggle('is-open', open);
  }
  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') === 'false'));
  if (button.hasAttribute('data-menu')) {
    document.addEventListener('click', event => {
      if (button.contains(event.target) || button.getAttribute('aria-expanded') !== 'true') return;
      if (!content.contains(event.target) || event.target.closest('a')) setOpen(false);
    });
  }
  content.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || button.getAttribute('aria-expanded') !== 'true') return;
    setOpen(false);
    button.focus();
  });
}

setupDisclosure(document.querySelector('[data-menu]'), document.querySelector('#menu'));
setupDisclosure(document.querySelector('[data-filter-toggle]'), document.querySelector('#filter-fields'));

function element(tag, name, text) {
  const node = document.createElement(tag);
  if (name) node.className = name;
  if (text) node.textContent = text;
  return node;
}

function productCard(product, eager = false) {
  const card = element('article', 'product-card');
  card.dataset.product = product.id;
  const link = element('a', 'product-link');
  link.href = product.url;
  const media = element('div', 'product-media');
  if (product.image) {
    const image = element('img');
    image.src = product.imageFull || product.image;
    image.alt = '';
    image.decoding = 'async';
    image.loading = eager ? 'eager' : 'lazy';
    const plate = window.makeProductPlate?.(product);
    media.append(plate || image);
  } else {
    media.append(element('span', 'no-photo', 'Фото отсутствует'));
  }

  const reveal = element('span', 'product-reveal', 'Открыть товар');
  reveal.setAttribute('aria-hidden', 'true');
  media.append(reveal);
  const content = element('div', 'product-content');
  const title = element('h3', '', product.name);
  const meta = element('p', 'product-meta');
  meta.append(element('span', 'product-sku', product.sku || '—'), element('span', 'product-brand', product.brand || '—'));
  const bottom = element('div', 'product-bottom');
  const price = element('div', 'product-price', `${priceFormatter.format(product.price)} ₽`);
  const stock = product.stock === null ? 'Уточнить наличие' : product.stock > 0 ? 'В наличии' : 'Нет в наличии';
  const availability = element('p', product.stock > 0 ? 'availability in-stock' : 'availability', stock);
  bottom.append(price, availability);
  content.append(title, meta, bottom);
  link.append(media, content);
  card.append(link);
  return card;
}

const clean = value => value.toLowerCase().replaceAll('ё', 'е');
const compact = value => clean(value).replace(/[^\p{L}\p{N}]+/gu, '');

function matchesQuery(product, query) {
  const text = clean(`${product.name} ${product.sku} ${product.brand}`);
  const tokens = clean(query).match(/[\p{L}\p{N}]+/gu) ?? [];
  return tokens.length === 0 || tokens.every(token => text.includes(token)) || compact(product.sku).includes(compact(query));
}

function setupPartsIndex(result, chooseCategory) {
  if (document.documentElement.dataset.design !== 'assembly') return;

  const host = document.querySelector('[data-parts-index]');
  const entries = [
    ['', 'Все детали', 'assortment-hd', 'cat-all'],
    ['injectors', 'Форсунки', 'offer-injectors', 'editorial-injector'],
    ['pumps', 'ТНВД', 'pump', 'cat-pumps'],
    ['nozzles', 'Распылители', 'nozzles', 'editorial-nozzle'],
    ['repair', 'Для ремонта', 'offer-repair', 'cat-repair'],
  ];
  const standalone = document.documentElement.hasAttribute('data-catalog-standalone');
  result.id = 'parts-results';
  host.setAttribute('role', 'group');
  host.setAttribute('aria-label', 'Основные разделы каталога');
  const shortcuts = entries.map(([id, name, image, catalogArt]) => {
    const button = element('button', 'part-choice');
    button.type = 'button';
    button.setAttribute('aria-controls', result.id);
    const art = element('img');
    art.src = `assets/catalog-cards/${standalone ? catalogArt : image}.webp`;
    art.alt = '';
    art.loading = 'lazy';
    button.append(art, element('span', '', name));
    button.addEventListener('click', () => chooseCategory(id));
    host.append(button);
    return { id, button };
  });
  document.addEventListener('catalog:updated', ({ detail }) => {
    for (const { id, button } of shortcuts) button.setAttribute('aria-pressed', String(id === detail.category));
  });
  document.querySelector('[data-filter-toggle]').textContent = 'Все фильтры';
}

function setupCatalog() {
  const root = document.documentElement;
  const preview = root.hasAttribute('data-catalog-preview');
  const localSearch = preview || root.hasAttribute('data-catalog-standalone');
  const template = document.querySelector('#catalog-preview-search');
  if (localSearch && template) template.replaceWith(template.content.cloneNode(true));
  const search = document.querySelector(localSearch ? '[data-catalog-search]' : '[data-hero-search]');
  const catalogSection = document.querySelector('#catalog');
  const catalogNav = document.querySelector('[data-catalog-nav]');
  if (catalogNav && !root.hasAttribute('data-catalog-standalone')) catalogNav.href = '#catalog';
  const input = search.elements.q;
  const clearQuery = document.querySelector('[data-clear-query]');
  const filterReset = document.querySelector('.filter-top [data-clear]');
  const brands = document.querySelector('[data-brand]');
  const categories = document.querySelector('[data-categories]');
  const categorySelect = document.querySelector('[data-category-select]');
  const sort = document.querySelector('[data-sort]');
  const minPrice = document.querySelector('[data-min]');
  const maxPrice = document.querySelector('[data-max]');
  const stock = document.querySelector('[data-stock]');
  const result = document.querySelector('[data-results]');
  const count = document.querySelector('[data-count]');
  const empty = document.querySelector('[data-empty]');
  const more = document.querySelector('[data-more]');
  const liveLink = document.querySelector('[data-live-link]');
  const pageSize = 12;
  const params = new URLSearchParams(window.location.search);
  let query = (params.get('q') ?? '').slice(0, 100).trim();
  let category = categoriesById.has(params.get('category')) ? params.get('category') : '';
  let limit = pageSize;
  input.value = query;

  const brandNames = new Map();
  catalog.products.forEach(({ brand }) => {
    if (brand && !brandNames.has(clean(brand))) brandNames.set(clean(brand), brand);
  });
  [...brandNames.entries()].sort((a, b) => a[1].localeCompare(b[1], 'ru')).forEach(([id, label]) => {
    brands.add(new Option(label, id));
  });

  const categoryOptions = [{ id: '', label: 'Все категории' }, ...catalog.categories];
  if (categorySelect) categorySelect.append(...categoryOptions.map(item => new Option(item.label, item.id)));
  const categoryButtons = !categories ? [] : categoryOptions.map(item => {
    const button = element('button', '', item.label);
    button.type = 'button';
    button.dataset.category = item.id;
    return button;
  });
  categories?.append(...categoryButtons);

  function chooseCategory(id) {
    category = id;
    update();
  }
  setupPartsIndex(result, chooseCategory);

  function syncLinks() {
    const next = new URL(window.location.href);
    next.searchParams.delete('q');
    next.searchParams.delete('category');
    if (query) next.searchParams.set('q', query);
    if (category) next.searchParams.set('category', category);
    if (next.href !== window.location.href) window.history.replaceState(null, '', next.href);

    const activeCategory = categoriesById.get(category);
    const live = new URL(query ? 'https://forsunkipro.ru/catalog/' : activeCategory?.url ?? 'https://forsunkipro.ru/catalog/');
    if (query) live.searchParams.set('q', query);
    liveLink.href = live.href;
    liveLink.textContent = query ? 'Повторить поиск в полном каталоге' : 'Перейти в полный каталог';
  }

  function update(resetLimit = true) {
    if (resetLimit) limit = pageSize;
    const min = minPrice.valueAsNumber;
    const max = maxPrice.valueAsNumber;
    const filtered = catalog.products.filter(product => (
      (!category || product.category === category) && (!brands.value || clean(product.brand) === brands.value) &&
      (!query || matchesQuery(product, query)) && (!stock.checked || product.stock > 0) &&
      (Number.isNaN(min) || product.price >= min) && (Number.isNaN(max) || product.price <= max)
    ));
    if (sort.value === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    if (sort.value === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    if (!sort.value && !query && !category) {
      const rank = id => catalogPicks.includes(id) ? catalogPicks.indexOf(id) : catalogPicks.length;
      filtered.sort((a, b) => rank(a.id) - rank(b.id));
    }
    for (const button of categoryButtons) button.setAttribute('aria-pressed', String(button.dataset.category === category));
    if (categorySelect) categorySelect.value = category;
    count.textContent = `Товаров: ${filtered.length}`;
    clearQuery.hidden = !query || preview;
    if (root.hasAttribute('data-catalog-standalone')) {
      filterReset.hidden = !category && !brands.value && !stock.checked && Number.isNaN(min) && Number.isNaN(max) && !sort.value;
    }
    result.replaceChildren(...filtered.slice(0, limit).map((product, i) => productCard(product, i < 8)));
    result.classList.toggle('showcase', !query && !category && !brands.value && !stock.checked && Number.isNaN(min) && Number.isNaN(max) && !sort.value);
    empty.hidden = filtered.length > 0;
    more.hidden = filtered.length <= limit;
    syncLinks();
    document.dispatchEvent(new CustomEvent('catalog:updated', { detail: { category } }));
  }

  search.addEventListener('submit', event => {
    event.preventDefault();
    query = input.value.trim();
    if (!localSearch) {
      category = brands.value = minPrice.value = maxPrice.value = '';
      stock.checked = false;
      const next = new URL(window.location.href);
      next.hash = 'catalog';
      window.history.replaceState(null, '', next.href);
    }
    update();
    if (localSearch) return;
    catalogSection.focus({ preventScroll: true });
    catalogSection.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
  clearQuery.addEventListener('click', () => {
    query = input.value = '';
    update();
    count.setAttribute('tabindex', '-1');
    count.focus({ preventScroll: true });
  });
  input.addEventListener('search', () => {
    if (input.value || !query) return;
    query = '';
    update();
  });
  categories?.addEventListener('click', event => {
    const button = event.target.closest('button[data-category]');
    if (!button) return;
    chooseCategory(button.dataset.category);
  });
  categorySelect?.addEventListener('change', () => chooseCategory(categorySelect.value));
  for (const filter of [brands, sort, minPrice, maxPrice, stock]) filter.addEventListener('change', () => update());
  more.addEventListener('click', () => {
    const next = limit;
    limit += pageSize;
    update(false);
    result.children[next]?.querySelector('.product-link')?.focus({ preventScroll: true });
  });
  for (const clear of document.querySelectorAll('[data-clear]')) clear.addEventListener('click', () => {
    if (clear !== filterReset || !root.hasAttribute('data-catalog-standalone')) query = input.value = '';
    category = minPrice.value = maxPrice.value = brands.value = sort.value = '';
    stock.checked = false;
    const moveFocus = empty.contains(clear);
    update();
    if (moveFocus) input.focus();
    else if (clear.hidden) document.querySelector('[data-filter-toggle]').focus();
  });
  update();
}

if (catalog && document.querySelector('#catalog')) setupCatalog();
