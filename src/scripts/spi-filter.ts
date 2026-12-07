function initSpiFilter(root: HTMLElement): void {
  const rows = Array.from(root.querySelectorAll<HTMLElement>('[data-filter-row]'));
  const catButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-filter-category]'));
  const gameSelect = root.querySelector<HTMLSelectElement>('[data-filter-game]');
  const searchInput = root.querySelector<HTMLInputElement>('[data-filter-search]');
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-filter-reset]');
  const countEl = root.querySelector<HTMLElement>('[data-filter-count]');
  const emptyEl = root.querySelector<HTMLElement>('[data-filter-empty]');

  let activeCategory = 'all';
  let activeGame = 'all';
  let searchQuery = '';

  const unit = countEl?.dataset.unit ?? 'entries';

  const applyFilter = (): void => {
    const query = searchQuery.trim().toLowerCase();
    let visible = 0;

    for (const row of rows) {
      const rowCategory = row.dataset.category ?? '';
      const rowGame = row.dataset.game ?? '';
      const rowSearch = (row.dataset.search ?? '').toLowerCase();

      const matchesCategory = activeCategory === 'all' || rowCategory === activeCategory;
      const matchesGame = activeGame === 'all' || rowGame === activeGame;
      const matchesQuery = query.length === 0 || rowSearch.includes(query);
      const show = matchesCategory && matchesGame && matchesQuery;

      row.hidden = !show;
      if (show) visible += 1;
    }

    if (countEl) {
      countEl.textContent = `${visible} ${unit}`;
    }

    if (emptyEl) {
      emptyEl.hidden = visible > 0;
    }
  };

  for (const btn of catButtons) {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.filterCategory ?? 'all';
      for (const other of catButtons) {
        const isCurrent = other === btn;
        other.classList.toggle('is-active', isCurrent);
        other.setAttribute('aria-pressed', String(isCurrent));
      }
      applyFilter();
    });
  }

  gameSelect?.addEventListener('change', () => {
    activeGame = gameSelect.value || 'all';
    applyFilter();
  });

  searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value;
    applyFilter();
  });

  resetBtn?.addEventListener('click', () => {
    activeCategory = 'all';
    activeGame = 'all';
    searchQuery = '';

    for (const btn of catButtons) {
      const isAll = (btn.dataset.filterCategory ?? 'all') === 'all';
      btn.classList.toggle('is-active', isAll);
      btn.setAttribute('aria-pressed', String(isAll));
    }

    if (gameSelect) gameSelect.value = 'all';
    if (searchInput) searchInput.value = '';
    applyFilter();
  });

  applyFilter();
}

for (const root of document.querySelectorAll<HTMLElement>('[data-filter-root]')) {
  initSpiFilter(root);
}
