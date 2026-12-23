// Search, filters and sorting for the list on /jim-dunnigan/. Without it the page is the whole
// list in its printed order, and the bar with the fields stays hidden by the stylesheet.
const STATE_ORDER = ['available', 'auction', 'hold', 'sold'];
const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

/** Lower case, accents and apostrophes gone, "S&T" and "#137" kept as words of their own. */
const words = (text: string): string[] =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ'’]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9&#]+/)
    .filter((word) => /[a-z0-9]/.test(word));

function initList(root: HTMLElement): void {
  const field = <T extends HTMLInputElement | HTMLSelectElement>(name: string): T =>
    root.querySelector<T>(`[name="${name}"]`)!;
  const search = field<HTMLInputElement>('q');
  const kind = field<HTMLSelectElement>('kind');
  const state = field<HTMLSelectElement>('state');
  const sort = field<HTMLSelectElement>('sort');
  const body = root.querySelector('tbody')!;
  const table = root.querySelector('table')!;
  const shown = root.querySelector<HTMLElement>('[data-jd-shown]')!;
  const empty = root.querySelector<HTMLElement>('[data-jd-empty]')!;
  const reset = root.querySelector<HTMLButtonElement>('[data-jd-reset]')!;

  // Lines without a year or a price stand after those that have one.
  const amount = (text: string | undefined) => (text ? Number(text) : Infinity);
  const lines = Array.from(body.rows, (row) => ({
    row,
    number: Number(row.dataset.number),
    kind: row.dataset.kind,
    state: row.dataset.state,
    rank: STATE_ORDER.indexOf(row.dataset.state ?? ''),
    title: (row.querySelector('.jd-title a')?.textContent ?? '')
      .trim()
      .replace(/^(the|an?)\s+/i, ''),
    year: amount(row.dataset.year),
    issue: amount(row.dataset.issue),
    price: amount(row.dataset.price),
    words: words(row.dataset.search ?? ''),
  }));
  type Line = (typeof lines)[number];

  const compare = (a: number, b: number) => (a === b ? 0 : a < b ? -1 : 1);
  const orders: Record<string, (a: Line, b: Line) => number> = {
    number: () => 0,
    title: (a, b) => collator.compare(a.title, b.title),
    year: (a, b) => compare(a.year, b.year) || compare(a.issue, b.issue),
    price: (a, b) => compare(a.price, b.price),
  };
  let order = 'number';

  const apply = (): void => {
    if (sort.value !== order) {
      order = sort.value;
      lines.sort((a, b) => a.rank - b.rank || orders[order](a, b) || compare(a.number, b.number));
      body.append(...lines.map((line) => line.row));
    }
    const asked = words(search.value);
    let count = 0;
    for (const line of lines) {
      // A word matches from its start, so "complete" does not find "incomplete".
      const fits =
        (!kind.value || line.kind === kind.value) &&
        (!state.value || line.state === state.value) &&
        asked.every((ask) => line.words.some((word) => word.startsWith(ask)));
      line.row.hidden = !fits;
      if (fits) line.row.classList.toggle('jd-row--odd', ++count % 2 === 1);
    }
    shown.textContent = `Showing ${count} of ${lines.length}`;
    table.hidden = count === 0;
    empty.hidden = count > 0;
  };

  for (const control of [search, kind, state, sort]) control.addEventListener('input', apply);
  reset.addEventListener('click', () => {
    search.value = '';
    kind.value = '';
    state.value = '';
    apply();
    search.focus();
  });
  // A browser puts old values back into the fields when a visitor returns from an item page.
  window.addEventListener('pageshow', apply);
  apply();
}

const list = document.querySelector<HTMLElement>('[data-jd-list]');
if (list) initList(list);
