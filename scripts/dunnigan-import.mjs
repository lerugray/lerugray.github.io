// Turns the list Ray sends (csv, or a table pasted into a text file) into the catalog.
//
//   node scripts/dunnigan-import.mjs list.csv            writes src/data/dunnigan-catalog.json
//   node scripts/dunnigan-import.mjs list.csv --dry-run  only says what it would do
//
// It reads two kinds of list: Ray's own, with one whole line per item, and a table with a column
// for each thing. An item already in the catalog keeps its number, state, copies, price, title
// and pictures; where the list says something else, that is reported and a person decides.
// New lines are split by rule, so each one has to be read before it is published.
import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import {
  CatalogError,
  STATE_LABELS,
  dollars,
  itemSchema,
  loadCatalog,
  pictureDir,
} from '../src/lib/dunnigan-catalog.mjs';
import { runCommand, saveCatalog } from './dunnigan-write.mjs';

// THE COLUMN NAMES. When the real list uses another heading, add it here and nowhere else.
// Upper and lower case, spaces and punctuation do not matter.
export const COLUMNS = {
  number: ['number', 'no', 'num', 'nr', '#', 'item', 'item number', 'item no', 'lot', 'id'],
  line: ['line', 'line as ray sends it to buyers'],
  kind: ['kind', 'type', 'category', 'format'],
  title: ['title', 'name', 'item name', 'book', 'game', 'description'],
  by: ['by', 'author', 'authors', 'designer', 'author/designer', 'author or designer', 'creator'],
  publisher: ['publisher', 'company', 'press', 'published by'],
  year: ['year', 'date', 'published', 'pub year', 'copyright'],
  condition: ['condition', 'cond', 'state of item', 'grade'],
  series: ['series', 'magazine'],
  issue: ['issue', 'issue number', 'issue no'],
  copies: ['copies', 'quantity', 'qty'],
  copiesSold: ['copies sold', 'sold copies'],
  price: ['price', 'price usd each', 'asking', 'asking price', 'cost', 'usd', '$'],
  state: ['state', 'status', 'availability'],
};

const KIND_WORDS = {
  magazine: ['magazine', 'magazines', 'mag', 'mags', 'periodical', 'magazine with game'],
  game: ['game', 'games', 'wargame', 'wargames', 'board game', 'boardgame'],
  book: ['book', 'books', 'hardcover', 'paperback', 'hc', 'pb'],
  catalog: ['catalog', 'catalogs', 'catalogue'],
  paper: ['paper', 'papers', 'document', 'documents', 'letter', 'letters', 'manuscript'],
  tape: ['tape', 'tapes', 'video', 'vhs'],
  cards: ['card', 'cards'],
  other: ['other', 'misc', 'miscellaneous'],
};
const STATE_WORDS = {
  available: ['available', 'for sale', 'open'],
  hold: ['hold', 'on hold', 'held', 'reserved'],
  sold: ['sold', 'gone'],
  auction: ['auction', 'at auction'],
};

// "#" and "$" are headings of their own, so they survive the clean-up.
const plain = (text) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}#$]+/gu, ' ')
    .trim();
const sameTitle = (a, b) => plain(a) === plain(b);
const lookUp = (words, text) =>
  Object.keys(words).find((key) => words[key].some((word) => plain(word) === plain(text)));

function readText(file) {
  let bytes;
  try {
    bytes = readFileSync(file);
  } catch {
    throw new CatalogError(`The list ${file} could not be opened.`);
  }
  if (bytes.includes(0)) {
    throw new CatalogError(`${file} is not a text file; save the list as csv and try again.`);
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    // Excel on Windows still writes its own older encoding.
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

/** Splits csv, tab, semicolon or pipe tables into rows of cells, quoted cells included. */
export function readTable(text) {
  const firstLine = text.split(/\r?\n/).find((line) => line.trim()) ?? '';
  const count = (mark) => firstLine.split(mark).length;
  const mark = ['\t', '|', ';', ','].reduce((best, next) =>
    count(next) > count(best) ? next : best
  );
  const rows = [];
  let cells = [];
  let cell = '';
  let quoted = false;
  let line = 1;
  let startLine = 1;
  const endRow = () => {
    cells.push(cell);
    cells = cells.map((value) => value.replace(/\s+/g, ' ').trim());
    if (mark === '|') {
      if (cells[0] === '') cells.shift();
      if (cells.at(-1) === '') cells.pop();
    }
    const ruler = cells.length > 0 && cells.every((value) => /^:?-{2,}:?$/.test(value));
    if (cells.some(Boolean) && !ruler) rows.push({ line: startLine, cells });
    cells = [];
    cell = '';
    startLine = line + 1;
  };
  for (let at = 0; at < text.length; at += 1) {
    const char = text[at];
    if (quoted) {
      if (char === '"' && text[at + 1] === '"') {
        cell += '"';
        at += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && cell.trim() === '' && mark !== '|') {
      quoted = true;
      cell = '';
    } else if (char === mark) {
      cells.push(cell);
      cell = '';
    } else if (char === '\n') endRow();
    else if (char !== '\r') cell += char;
    if (char === '\n') line += 1;
  }
  if (quoted) {
    throw new CatalogError(`The list has a quotation mark on line ${startLine} that never closes.`);
  }
  endRow();
  return rows;
}

function mapColumns(header) {
  const found = {};
  // The first name in a COLUMNS row wins, so "Title" beats "Description" wherever they stand.
  for (const [field, names] of Object.entries(COLUMNS)) {
    const index = names
      .map((name) => header.findIndex((heading) => plain(heading) === plain(name)))
      .find((at) => at >= 0);
    if (index !== undefined) found[field] = index;
  }
  const used = new Set(Object.values(found));
  const unused = header.filter((heading, index) => heading && !used.has(index));
  if (found.title === undefined && found.line === undefined) {
    throw new CatalogError(
      `The list has no title column and no whole lines; its first line reads: ${header.join(', ')}. Add the heading to COLUMNS in scripts/dunnigan-import.mjs.`
    );
  }
  return { found, unused };
}

function readYear(text) {
  const match = text.match(/^[(©\s]*(\d{4})[)\s]*$/);
  return match ? Number(match[1]) : undefined;
}

function readPrice(text) {
  const match = text.match(
    /^(?:US)?\s*\$?\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?\s*(?:USD|dollars)?$/i
  );
  const amount = match ? Number(match[1].replaceAll(',', '') + (match[2] ?? '')) : 0;
  return amount > 0 ? amount : undefined;
}

function readCount(text) {
  return /^\d+$/.test(text) ? Number(text) : undefined;
}

const LINE_KINDS = [
  ['magazine', /^(strategy & tactics|s&t|c3i|kampf)\b/i],
  ['catalog', /\bcatalog/i],
  ['cards', /\bcards?\b/i],
  ['tape', /\b(tape|vhs|video)\b/i],
  ['paper', /\b(letters?|documents?|correspondence|articles?|papers?|photographs?|reports?)\b/i],
  ['game', /\bgame\b/i],
];
const LINE_CONTENTS = [
  ['incomplete', /\bincomplete\b/i],
  ['not-specified', /\bnot specified\b/i],
  ['complete', /^complete\b/i],
  ['partial', /\b(only|no maps?|no counters|map and counters)\b/i],
];
const PRAISE = /^(collector['’]s item|rare|scarce|must[- ]have)$/i;

/**
 * Splits one of Ray's lines: "Strategy & Tactics #52 — Oil War (Complete; signed by Jim, Copy 1)".
 * What it cannot place goes into the note, except praise.
 */
export function splitLine(line) {
  const [, head, inner = ''] = line.match(/^(.*?)\s*(?:\(((?:[^()]|\([^()]*\))*)\))?\s*$/);
  const [first, ...rest] = head.split(/\s+[—–]\s+/);
  const magazine = first.match(/^(.*?)\s*#\s*(\d+)$/);
  const fields = {
    title: rest.join(', ') || head,
    kind: LINE_KINDS.find(([, words]) => words.test(head))?.[0] ?? 'other',
  };
  if (magazine) {
    fields.series = magazine[1];
    fields.issue = magazine[2];
  } else if (rest.length > 0 && fields.kind === 'magazine') fields.series = first;
  const notes = [];
  for (const part of inner.split(/\s*[;,]\s*/).filter(Boolean)) {
    const copy = part.match(/^(?:copy|spare) (\d+)$/i);
    if (copy) fields.copy = Number(copy[1]);
    else if (
      /^(all )?signed by jim$/i.test(part) ||
      /^(about |~)?\d+ (additional )?cop(y|ies)$/i.test(part)
    )
      continue;
    else if (!fields.contents && LINE_CONTENTS.some(([, words]) => words.test(part))) {
      fields.contents = LINE_CONTENTS.find(([, words]) => words.test(part))[0];
      if (!/^(complete|incomplete|completeness not specified)$/i.test(part)) {
        fields.contentsNote = part.replace(/^complete /i, '');
      }
    } else if (fields.contents === 'partial' && LINE_CONTENTS[3][1].test(part)) {
      fields.contentsNote += `, ${part}`;
    } else if (!PRAISE.test(part)) notes.push(part);
  }
  if (!fields.contents && ['magazine', 'game', 'other'].includes(fields.kind)) {
    fields.contents = 'not-specified';
  }
  if (notes.length > 0) fields.note = notes.join(', ');
  return fields;
}

/** Reads one row. A cell it cannot read is left out of the result and reported. */
function readRow(row, columns, problem) {
  const cell = (field) => (columns[field] === undefined ? '' : (row.cells[columns[field]] ?? ''));
  const line = cell('line');
  const fields = line ? { ...splitLine(line), listLine: line } : {};
  for (const field of ['title', 'by', 'publisher', 'condition', 'series', 'issue']) {
    if (cell(field)) fields[field] = cell(field);
  }
  const read = (field, reader, what) => {
    const text = cell(field);
    if (!text) return;
    const value = reader(text);
    if (value === undefined) problem(`${what} "${text}"`);
    else fields[field] = value;
  };
  read('kind', (text) => lookUp(KIND_WORDS, text), 'kind');
  read('year', readYear, 'year');
  read('price', readPrice, 'price');
  read('copies', readCount, 'number of copies');
  read('copiesSold', readCount, 'number of sold copies');
  read('state', (text) => lookUp(STATE_WORDS, text), 'state');
  const number = cell('number');
  if (number) {
    const match = number.match(/^(?:no\.?|nr\.?|#)?\s*0*([1-9]\d*)\.?$/i);
    if (match) fields.number = Number(match[1]);
    else fields.badNumber = number;
  }
  return fields;
}

/** The whole import without touching a file: old catalog and list in, new catalog and notes out. */
export function importList(catalog, text) {
  const [header, ...rows] = readTable(text.replace(/^﻿/, ''));
  if (!header || rows.length === 0) throw new CatalogError('The list is empty.');
  const { found: columns, unused } = mapColumns(header.cells);

  const samples = catalog.items.filter((item) => item.sample);
  const kept = catalog.items.filter((item) => !item.sample);
  const byNumber = new Map(kept.map((item) => [item.number, item]));
  const matched = new Set();
  const notes = [];
  const lost = [];
  const added = [];
  const waiting = [];

  if (unused.length > 0) {
    notes.push(
      `These columns are not used: ${unused.map((heading) => `"${heading}"`).join(', ')}.`
    );
  }

  const place = (row, fields, number) => {
    const old = byNumber.get(number);
    const { state, title, price, copies, copiesSold, listLine, ...listed } = fields;
    const at = `Line ${row.line}: the list says`;
    if (old) {
      matched.add(old);
      if (state && state !== old.state) {
        notes.push(
          `${at} ${STATE_LABELS[state]} for item ${number}, the catalog keeps ${STATE_LABELS[old.state]}.`
        );
      }
      if (
        (copies !== undefined && copies !== old.copies) ||
        (copiesSold !== undefined && copiesSold !== old.copiesSold)
      ) {
        notes.push(
          `${at} ${copiesSold ?? 0} of ${copies ?? 1} copies sold for item ${number}, the catalog keeps ${old.copiesSold} of ${old.copies}.`
        );
      }
      const asked = old.price ?? catalog.price;
      if (price !== undefined && price !== asked) {
        notes.push(
          `${at} ${dollars(price)} for item ${number}, the catalog keeps ${dollars(asked)}.`
        );
      }
      if (listLine) {
        // The page text of these lines was read and corrected by hand, so a list never rewrites it.
        if (old.listLine !== listLine && !old.lineShortened) {
          notes.push(
            `CHECK line ${row.line}: the text of item ${number} is not the one it came in with; the page still says "${old.title}".`
          );
        }
        return;
      }
      if (!sameTitle(old.title, title)) {
        notes.push(
          `CHECK line ${row.line}: number ${number} is "${old.title}" in the catalog and "${title}" on the list; the line was left as it is.`
        );
        return;
      }
      Object.assign(old, listed);
      return;
    }
    if (state === 'auction') {
      notes.push(
        `Line ${row.line}: item ${number} comes in as Available; set the auction with scripts/dunnigan-state.mjs, which needs its link and end date.`
      );
    }
    if (!fields.kind) {
      notes.push(
        `Line ${row.line}: item ${number} has no kind that could be read, so it is "other".`
      );
    }
    if (listLine) {
      notes.push(
        `READ item ${number} before it is published ("${title}"): its line was split by rule and stands whole in the data file, which is public, so take out sums of money and private names.`
      );
    }
    const all = Math.max(1, copies ?? 1);
    const gone = state === 'sold' ? all : Math.min(copiesSold ?? 0, all);
    const item = {
      number,
      kind: 'other',
      title,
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
      signedBy: 'Jim Dunnigan',
      ...listed,
      price: price === undefined || price === catalog.price ? null : price,
      state: gone === all ? 'sold' : state === 'hold' ? 'hold' : 'available',
      copies: all,
      copiesSold: gone,
      pictures: [],
      listLine: listLine ?? null,
    };
    byNumber.set(number, item);
    matched.add(item);
    added.push(item);
  };

  for (const row of rows) {
    const unread = [];
    const fields = readRow(row, columns, (what) => unread.push(what));
    const label = fields.title ? ` ("${fields.title}")` : '';
    if (!fields.title) {
      lost.push(`Line ${row.line}: no title, so the line was left out.`);
      continue;
    }
    if (fields.badNumber) {
      lost.push(
        `Line ${row.line}${label}: the number "${fields.badNumber}" could not be read, so the line was left out.`
      );
      continue;
    }
    if (row.cells.length > header.cells.length) {
      unread.push(`${row.cells.length - header.cells.length} more cells than the heading has`);
    }
    if (fields.year !== undefined && !itemSchema.shape.year.safeParse(fields.year).success) {
      unread.push(`year "${fields.year}"`);
      delete fields.year;
    }
    for (const what of unread) lost.push(`Line ${row.line}${label}: could not read the ${what}.`);
    if (fields.number === undefined) {
      waiting.push({ row, fields });
      continue;
    }
    if (matched.has(byNumber.get(fields.number))) {
      lost.push(
        `Line ${row.line}${label}: number ${fields.number} already stands on an earlier line, so the line was left out.`
      );
      continue;
    }
    place(row, fields, fields.number);
  }

  // Lines without a number: first the same item from an earlier import, else the next free number.
  for (const { row, fields } of waiting) {
    const old = kept.find(
      (item) =>
        !matched.has(item) &&
        sameTitle(item.title, fields.title) &&
        (!fields.by || !item.by || sameTitle(item.by, fields.by)) &&
        (!fields.year || !item.year || item.year === fields.year)
    );
    place(row, fields, old ? old.number : Math.max(0, ...byNumber.keys()) + 1);
  }

  for (const item of kept) {
    if (!matched.has(item)) {
      notes.push(
        `Item ${item.number} ("${item.title}") is not on this list; it stays in the catalog.`
      );
    }
  }
  const items = [...byNumber.values()].sort((a, b) => a.number - b.number);
  return {
    catalog: { ...catalog, items },
    samples,
    added,
    updated: matched.size - added.length,
    notes,
    lost,
  };
}

if (import.meta.main ?? process.argv[1]?.endsWith('dunnigan-import.mjs')) {
  await runCommand(() => {
    const { values, positionals } = parseArgs({
      allowPositionals: true,
      options: { 'dry-run': { type: 'boolean', default: false } },
    });
    if (positionals.length !== 1) {
      throw new CatalogError('Use: node scripts/dunnigan-import.mjs FILE [--dry-run]');
    }
    const result = importList(loadCatalog(), readText(positionals[0]));
    if (result.added.length + result.updated === 0) {
      for (const line of result.lost) console.log(line);
      throw new CatalogError('No line of the list could be read, so nothing was written.');
    }
    if (!values['dry-run']) {
      saveCatalog(result.catalog);
      for (const { file } of result.samples.flatMap((item) => item.pictures)) {
        rmSync(join(pictureDir(), file), { force: true });
      }
    }
    for (const line of result.notes) console.log(line);
    if (result.lost.length > 0) {
      console.log(`\nCOULD NOT READ (${result.lost.length}):`);
      for (const line of result.lost) console.log(line);
    }
    const count = (total, one) => `${total} ${one}${total === 1 ? '' : 's'}`;
    console.log(
      `\n${values['dry-run'] ? 'Would write' : 'Wrote'} ${count(result.catalog.items.length, 'item')}: ${result.added.length} new, ${result.updated} already there, ${count(result.samples.length, 'sample')} removed.`
    );
  });
}
