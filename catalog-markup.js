(() => {
  const mount = document.querySelector('[data-catalog-mount]');
  const root = document.documentElement;
  if (!mount || root.hasAttribute('data-home-only')) return;
  const heading = root.hasAttribute('data-catalog-standalone') ? 'h1' : 'h2';
  const standalone = heading === 'h1';
  const resultsBar = `<div class="result-top"><p role="status" aria-live="polite" data-count></p><button class="text-button clear-query" type="button" data-clear-query hidden>Очистить поиск</button><label class="sort"><span>Сортировка</span><select aria-label="Сортировка товаров" data-sort><option value="">По умолчанию</option><option value="price-asc">Сначала дешевле</option><option value="price-desc">Сначала дороже</option></select></label></div>`;
  const searchField = `
            <span class="search-icon" aria-hidden="true"></span>
            <input id="catalog-query" name="q" placeholder="Артикул или название" type="search" autocomplete="off" maxlength="100" enterkeyhint="search">
  `;
  mount.insertAdjacentHTML('beforebegin', `
    <section class="catalog-surface" id="catalog" aria-labelledby="catalog-title" tabindex="-1">
      <div class="catalog-intro">
        <${heading} id="catalog-title">Каталог ${heading === 'h1' ? '<img class="catalog-title-detail" src="assets/haven/detail-macro.webp" alt="">' : ''} запчастей</${heading}>
        <template id="catalog-preview-search">
          <form class="search catalog-search" role="search" data-catalog-search aria-label="Поиск по каталогу">
            <label class="sr-only" for="catalog-query">Найти в каталоге</label>
            ${heading === 'h1' ? `<span class="hero-search-field">${searchField}</span>` : searchField}
            <button class="button" type="submit">Найти</button>
          </form>
        </template>
      </div>
      <div data-parts-index></div>
      <div class="catalog-body">
        <aside class="filters" aria-labelledby="filter-title">
          <div class="filter-top"><h3 id="filter-title">Фильтры</h3><button class="text-button" type="button" data-clear>Сбросить</button></div>
          <button class="button filter-toggle" type="button" aria-controls="filter-fields" aria-expanded="false" data-filter-toggle>Категории и фильтры</button>
          ${standalone ? resultsBar : ''}
          <div class="filter-fields" id="filter-fields">
            ${heading === 'h1'
              ? '<label class="filter-group filter-field" for="catalog-category">Категория<select id="catalog-category" data-category-select></select></label>'
              : '<fieldset class="filter-group categories"><legend>Категории</legend><div data-categories></div></fieldset>'}
            <label class="filter-group filter-field" for="brand">Производитель<select id="brand" data-brand><option value="">Все производители</option></select></label>
            <fieldset class="filter-group price-filter">
              <legend>Цена, ₽</legend>
              <div class="price-fields">
                <label><span class="sr-only">Цена от</span><input type="number" min="0" inputmode="numeric" placeholder="От" data-min></label>
                <label><span class="sr-only">Цена до</span><input type="number" min="0" inputmode="numeric" placeholder="До" data-max></label>
              </div>
            </fieldset>
            <label class="stock-toggle"><input type="checkbox" data-stock><span>Только в наличии</span></label>
          </div>
        </aside>

        <div class="catalog-results">
          ${standalone ? '' : resultsBar}
          <div class="product-grid catalog-grid" data-results></div>
          <div class="empty" data-empty hidden><h3>Товары не найдены</h3><p>Проверьте артикул или измените фильтры.</p><button class="button filter-toggle-inline" type="button" data-clear>${standalone ? 'Сбросить поиск и фильтры' : 'Сбросить фильтры'}</button></div>
          <div class="catalog-bottom">
            <button class="button filter-toggle-inline" type="button" data-more hidden>Показать ещё</button>
            <a class="text-link" href="https://forsunkipro.ru/catalog/" data-live-link>Перейти в полный каталог</a>
          </div>
          <noscript><p><a href="https://forsunkipro.ru/catalog/">Открыть каталог на сайте ФорсункиПро</a></p></noscript>
        </div>
      </div>
    </section>
  `);
  mount.remove();
})();
