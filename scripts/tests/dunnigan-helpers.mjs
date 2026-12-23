// Made-up lines for the tests. They live in temporary folders and never reach the built site.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const picture = { file: 'shelf.webp', alt: 'A shelf', width: 100, height: 80 };

export const item = (number, more = {}) => ({
  number,
  kind: 'book',
  title: `Made-up book ${number}`,
  series: null,
  issue: null,
  by: null,
  publisher: null,
  year: null,
  contents: null,
  contentsNote: null,
  copy: null,
  condition: null,
  note: null,
  signedBy: 'Nobody',
  price: null,
  state: 'available',
  copies: 1,
  copiesSold: 0,
  pictures: [],
  listLine: null,
  ...more,
});

export const catalog = (...items) => ({
  price: 500,
  shipping: '',
  giftNote: '',
  donationLink: null,
  photos: [picture],
  items,
});

/** A temporary data file and picture folder, gone again when the test ends. */
export function workshop(t, data) {
  const dir = mkdtempSync(join(tmpdir(), 'dunnigan-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, 'catalog.json');
  const save = (next) => writeFileSync(path, JSON.stringify(next));
  if (data) save(data);
  return {
    dir,
    path,
    save,
    read: () => JSON.parse(readFileSync(path, 'utf8')),
    run: (script, ...args) => {
      const result = spawnSync(process.execPath, [`scripts/dunnigan-${script}.mjs`, ...args], {
        encoding: 'utf8',
        env: { ...process.env, DUNNIGAN_DATA: path, DUNNIGAN_PICTURES: dir },
      });
      return { code: result.status, out: result.stdout.trim(), err: result.stderr.trim() };
    },
  };
}
