// The rules of the Jim Dunnigan catalog, in one place: what a valid line is, what order the
// lines stand in, and what a visitor may see. The pages, the build check in astro.config.mjs
// and the scripts/dunnigan-*.mjs commands all read the catalog through this file.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { z } from 'astro/zod';

export const KINDS = /** @type {const} */ ([
  'magazine',
  'game',
  'book',
  'catalog',
  'paper',
  'tape',
  'cards',
  'other',
]);
export const STATES = /** @type {const} */ (['available', 'auction', 'hold', 'sold']);
/** What of a game is there. null in the data means the question does not arise: a letter, a book. */
export const CONTENTS = /** @type {const} */ ([
  'complete',
  'partial',
  'incomplete',
  'not-specified',
]);

/** @type {Record<typeof KINDS[number], string>} */
export const KIND_LABELS = {
  magazine: 'Magazine',
  game: 'Game',
  book: 'Book',
  catalog: 'Catalog',
  paper: 'Paper',
  tape: 'Tape',
  cards: 'Cards',
  other: 'Other',
};
/** @type {Record<typeof CONTENTS[number], string>} */
export const CONTENTS_LABELS = {
  complete: 'Complete',
  partial: 'In part',
  incomplete: 'Incomplete',
  'not-specified': 'Not specified',
};
/** @type {Record<typeof STATES[number], string>} */
export const STATE_LABELS = {
  available: 'Available',
  auction: 'At auction',
  hold: 'On hold',
  sold: 'Sold',
};

export const SALE_EMAIL = 'rweiss@consimsltd.com';
export const SECTION_TITLE = 'From Jim Dunnigan’s Shelves';
/** Ray's own wording, 23 December 2026. It stands the same wherever the terms stand. */
export const TERMS =
  'My friend and I each receive 10% of every sale for helping Jim out. Donations go straight to Jim, less PayPal fees.';

const isDate = (/** @type {string} */ text) =>
  /^\d{4}-\d{2}-\d{2}$/.test(text) &&
  !Number.isNaN(Date.parse(text)) &&
  new Date(text).toISOString().startsWith(text);
const isWebLink = (/** @type {string} */ text) => /^https?:\/\/[^\s/]+\.[^\s]+$/.test(text);

const text = z.string('must be text').trim();
const money = z.number('is not a number').positive('must be more than 0');
const size = z.int('must be a whole number').positive('must be more than 0');
const count = size;

const pictureSchema = z.strictObject({
  file: z
    .string('must be a file name')
    .regex(/^[a-z0-9][a-z0-9-]*\.webp$/, 'must be a plain .webp file name'),
  alt: text.min(1, 'is missing'),
  caption: text.min(1, 'is empty').optional(),
  width: size,
  height: size,
});

export const itemSchema = z
  .strictObject({
    /** Buyers ask by this number. It never changes and is never given out twice. */
    number: z.int('must be a whole number').positive('must be more than 0'),
    kind: z.enum(KINDS, `must be one of: ${KINDS.join(', ')}`),
    title: text.min(1, 'is missing'),
    /** Stands in for the title in a mail subject, a page title and a preview image. */
    mailTitle: text.min(1, 'is empty').optional(),
    series: text.nullable(),
    issue: text.nullable(),
    by: text.nullable(),
    publisher: text.nullable(),
    year: z
      .int('must be a whole number')
      .min(1400, 'is before 1400')
      .max(2100, 'is after 2100')
      .nullable(),
    contents: z.enum(CONTENTS, `must be one of: ${CONTENTS.join(', ')}`).nullable(),
    contentsNote: text.nullable(),
    /** Which copy of the same title this line is, as the list counts them. */
    copy: count.nullable(),
    condition: text.nullable(),
    note: text.nullable(),
    signedBy: text.min(1, 'is empty'),
    /** null means the price of the whole list. */
    price: money.nullable(),
    state: z.enum(STATES, `must be one of: ${STATES.join(', ')}`),
    copies: count,
    copiesSold: z.int('must be a whole number').min(0, 'is below 0'),
    copiesAbout: z.literal(true, 'can only be true').optional(),
    auctionLink: z.string('must be a link').refine(isWebLink, 'must be a web link').optional(),
    auctionEnds: z
      .string('must be a date')
      .refine(isDate, 'must be a date like 2026-12-31')
      .optional(),
    pictures: z.array(pictureSchema, 'must be a list').default([]),
    /** The line as Ray sent it, so a correction can always be traced. Never on a page. */
    listLine: text.nullable(),
    /** Set where a sum or a name was left out of listLine, because this file is public. */
    lineShortened: z.literal(true, 'can only be true').optional(),
    sample: z.literal(true, 'can only be true').optional(),
  })
  .superRefine((item, ctx) => {
    const report = (/** @type {string} */ field, /** @type {string} */ message) =>
      ctx.addIssue({ code: 'custom', path: [field], message });
    if (item.state === 'auction' && !item.auctionLink) report('auctionLink', 'is missing');
    if (item.state === 'auction' && !item.auctionEnds) report('auctionEnds', 'is missing');
    if (item.copiesSold > item.copies) report('copiesSold', 'is more than there are copies');
    if (item.state === 'sold' && item.copiesSold < item.copies)
      report('state', 'does not fit, because not every copy is sold');
    if (item.state !== 'sold' && item.copiesSold >= item.copies)
      report('state', 'does not fit, because every copy is sold');
  });

const catalogSchema = z.strictObject({
  /** Dollars for one signed item. A line with its own price overrules it. */
  price: money,
  /** One sentence about shipping, printed under the terms as soon as it holds text. */
  shipping: z.string('must be text').trim(),
  /** A line for the season under the first paragraph. Empty: the page says nothing. */
  giftNote: z.string('must be text').trim(),
  donationLink: z.string('must be a link').refine(isWebLink, 'must be a web link').nullable(),
  photos: z.array(pictureSchema, 'must be a list').min(1, 'needs at least one picture'),
  items: z.array(z.unknown(), 'must be a list'),
});

/**
 * @typedef {z.infer<typeof itemSchema>} Item
 * @typedef {z.infer<typeof pictureSchema>} Picture
 * @typedef {{ price: number, shipping: string, giftNote: string, donationLink: string | null, photos: Picture[], items: Item[] }} Catalog
 */

/** @type {Record<string, string>} */
const FIELD_NAMES = {
  number: 'number',
  contentsNote: 'note on what is there',
  copiesSold: 'count of sold copies',
  copiesAbout: 'about-so-many mark',
  mailTitle: 'title for mails',
  listLine: 'line from the list',
  auctionLink: 'auction link',
  auctionEnds: 'auction end date',
  signedBy: 'signature',
  donationLink: 'donation link',
  sample: 'sample mark',
};

/** An error the seat can read: one plain sentence, no stack. */
export class CatalogError extends Error {}

/**
 * @param {string} subject
 * @param {{ path: PropertyKey[], message: string, code?: string, keys?: string[] }} issue
 * @param {any} raw
 */
function sentence(subject, issue, raw) {
  if (issue.code === 'unrecognized_keys') {
    return `${subject} has a field nobody knows: ${issue.keys?.join(', ')}.`;
  }
  const field = String(issue.path[0] ?? '');
  const value = field ? raw?.[field] : undefined;
  const name = (FIELD_NAMES[field] ?? field) || 'entry';
  const inner =
    issue.path.length > 1
      ? ` (${issue.path
          .slice(1)
          .map((part) => (typeof part === 'number' ? part + 1 : String(part)))
          .join(', ')})`
      : '';
  if (field && value === undefined) return `${subject} has no ${name}.`;
  const shown = typeof value === 'string' || typeof value === 'number' ? ` "${value}"` : '';
  return `${subject}: the ${name}${inner}${shown} ${issue.message}.`;
}

/** @param {any} raw @param {number} index */
function nameOf(raw, index) {
  const title =
    typeof raw?.title === 'string' && raw.title.trim() ? ` ("${raw.title.trim()}")` : '';
  return raw?.number === undefined || raw?.number === null || raw?.number === ''
    ? `Line ${index + 1} of the catalog${title}`
    : `Item ${raw.number}${title}`;
}

/**
 * Checks the whole catalog and returns it, or throws a CatalogError with one sentence.
 * @param {any} raw
 * @returns {Catalog}
 */
export function parseCatalog(raw) {
  const outer = catalogSchema.safeParse(raw);
  if (!outer.success) {
    throw new CatalogError(sentence('The catalog', outer.error.issues[0], raw));
  }
  /** @type {Map<number, string>} */
  const seen = new Map();
  const items = outer.data.items.map((entry, index) => {
    const parsed = itemSchema.safeParse(entry);
    if (!parsed.success) {
      throw new CatalogError(sentence(nameOf(entry, index), parsed.error.issues[0], entry));
    }
    const item = parsed.data;
    const twin = seen.get(item.number);
    if (twin !== undefined) {
      throw new CatalogError(
        `The number ${item.number} is used twice, by "${twin}" and by "${item.title}".`
      );
    }
    seen.set(item.number, item.title);
    return item;
  });
  return { ...outer.data, items };
}

export const catalogPath = () =>
  resolve(process.env.DUNNIGAN_DATA ?? 'src/data/dunnigan-catalog.json');
export const pictureDir = () =>
  resolve(process.env.DUNNIGAN_PICTURES ?? 'public/images/jim-dunnigan');

/** @param {string} [path] */
export function loadCatalog(path = catalogPath()) {
  let raw;
  try {
    raw = JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    const reason = error instanceof Error ? error.message.replace(/\.$/, '') : String(error);
    throw new CatalogError(`The catalog file could not be read: ${reason}.`);
  }
  return parseCatalog(raw);
}

/**
 * Names what a WebP or JPEG carries besides the picture itself. An empty list means clean.
 * @param {Buffer} bytes
 */
export function hiddenData(bytes) {
  /** @type {string[]} */
  const found = [];
  if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') {
    const picture = new Set(['VP8 ', 'VP8L', 'VP8X', 'ALPH']);
    const end = 8 + bytes.readUInt32LE(4);
    let at = 12;
    while (at + 8 <= bytes.length) {
      const tag = bytes.toString('latin1', at, at + 4);
      if (!picture.has(tag)) found.push(tag.trim());
      const length = bytes.readUInt32LE(at + 4);
      at += 8 + length + (length % 2);
    }
    if (bytes.length > end) found.push('data after the picture');
    return found;
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    let at = 2;
    while (at + 4 <= bytes.length && bytes[at] === 0xff && bytes[at + 1] !== 0xda) {
      const marker = bytes[at + 1];
      // APP0 is the plain JFIF header; every other APPn and the comment block can carry data.
      if ((marker > 0xe0 && marker <= 0xef) || marker === 0xfe) found.push(`marker ${marker}`);
      at += 2 + bytes.readUInt16BE(at + 2);
    }
    return found;
  }
  return ['a format that is neither WebP nor JPEG'];
}

/** "Strategy & Tactics #137", or an empty text. @param {Item} item */
export function issueLine(item) {
  return [item.series, item.issue && `#${item.issue}`].filter(Boolean).join(' ');
}

/** What stands under a title on a preview: "Strategy & Tactics #50, 1975". @param {Item} item */
export function sourceLine(item) {
  const print = [issueLine(item), item.publisher, item.year].filter(Boolean).join(', ');
  return [item.by, print].filter(Boolean).join('. ');
}

/** The title for places a stranger sees first. @param {Item} item */
export function plainTitle(item) {
  return item.mailTitle ?? item.title;
}

/** One line that tells two copies of one title apart. @param {Item} item */
export function fullTitle(item) {
  const name = [issueLine(item), plainTitle(item)].filter(Boolean).join(', ');
  return item.copy ? `${name}, copy ${item.copy}` : name;
}

/** @param {Item} item */
export function contentsText(item) {
  if (!item.contents) return '';
  if (item.contents === 'partial') return item.contentsNote ?? CONTENTS_LABELS.partial;
  return CONTENTS_LABELS[item.contents];
}

/** Holds the last two words together, so no line ends on a word of its own. @param {string} [text] */
export function tie(text = '') {
  const joined = text.replace(/ \/ /g, '\u00a0/ ');
  return / .* /.test(joined) ? joined.replace(/ (?=[^ ]*$)/, '\u00a0') : joined;
}

/** "about 24 copies", or an empty text for a line with a single copy. @param {Item} item */
export function copiesLeft(item) {
  if (item.copies === 1 || item.state === 'sold') return '';
  const left = item.copies - item.copiesSold;
  return `${item.copiesAbout ? 'about ' : ''}${left} ${left === 1 ? 'copy' : 'copies'}`;
}

/**
 * The preview picture's file name carries a print of everything drawn on it, so a corrected
 * title or a new picture asks for a new preview, and Facebook never serves the old one.
 * @param {{ number: number | 'section', title: string, line: string, picture: string }} card
 * @param {string} [dir]
 */
export function previewName(card, dir = pictureDir()) {
  const path = join(dir, card.picture);
  const print = createHash('sha256')
    .update(JSON.stringify([card.title, card.line]))
    .update(existsSync(path) ? readFileSync(path) : '')
    .digest('hex')
    .slice(0, 8);
  return `${card.number}-${print}.jpg`;
}

/** @param {Catalog} catalog */
export function sectionCard(catalog) {
  return {
    number: /** @type {const} */ ('section'),
    title: SECTION_TITLE,
    line: 'Signed games, magazines and papers, for sale.',
    picture: catalog.photos[0].file,
  };
}

/** @param {Item} item */
export function itemCard(item) {
  const [first] = item.pictures;
  return first
    ? { number: item.number, title: plainTitle(item), line: sourceLine(item), picture: first.file }
    : null;
}

/** The preview an item page points to: its own picture, else the section's. @param {Catalog} catalog @param {Item} [item] */
export function previewPath(catalog, item) {
  const card = (item && itemCard(item)) ?? sectionCard(catalog);
  return `/images/jim-dunnigan/previews/${previewName(card)}`;
}

/**
 * Everything that must hold before the site is built. Throws one sentence.
 * @param {{ samples?: boolean }} [options]
 */
export function checkForBuild({ samples = false } = {}) {
  const catalog = loadCatalog();
  const dir = pictureDir();
  const invented = catalog.items.filter((item) => item.sample);
  if (invented.length > 0 && !samples) {
    throw new CatalogError(
      `Item ${invented[0].number} ("${invented[0].title}") is a sample, so this catalog cannot be published; to look at it, run: npm run build -- --samples`
    );
  }
  const listed = [
    { name: 'The section', pictures: catalog.photos },
    ...catalog.items.map((item) => ({
      name: `Item ${item.number} ("${item.title}")`,
      pictures: item.pictures,
    })),
  ];
  for (const { name, pictures } of listed) {
    for (const { file } of pictures) {
      if (!existsSync(join(dir, file))) {
        throw new CatalogError(`${name} lists the picture ${file}, which is not in ${dir}.`);
      }
    }
  }
  // Every file in the folder is published, listed or not, so every file is checked.
  for (const file of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const found = hiddenData(readFileSync(join(file.parentPath, file.name)));
    if (found.length > 0) {
      throw new CatalogError(
        `The picture ${file.name} still carries hidden data (${found.join(', ')}); run it through scripts/dunnigan-pictures.mjs first.`
      );
    }
  }
  for (const card of [sectionCard(catalog), ...catalog.items.map(itemCard)]) {
    if (card && !existsSync(join(dir, 'previews', previewName(card)))) {
      const name = card.number === 'section' ? 'The section' : `Item ${card.number}`;
      throw new CatalogError(
        `${name} has no up-to-date preview image; run: node scripts/dunnigan-previews.mjs`
      );
    }
  }
  return catalog;
}

/** Available first, then what is still open, then what is gone; the list's own numbers inside. @param {Item[]} items */
export function inListOrder(items) {
  return [...items].sort(
    (a, b) => STATES.indexOf(a.state) - STATES.indexOf(b.state) || a.number - b.number
  );
}

/** @param {number} amount */
export function dollars(amount) {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * The price a visitor may see, as a number for sorting and as text. A sold line shows none.
 * @param {Item} item
 * @param {number} listPrice
 * @returns {{ amount: number | null, label: string }}
 */
export function shownPrice(item, listPrice) {
  if (item.state === 'sold') return { amount: null, label: '' };
  if (item.state === 'auction') return { amount: null, label: 'By auction' };
  const amount = item.price ?? listPrice;
  return { amount, label: dollars(amount) };
}

/** @param {Item} item */
export function mailLink(item) {
  return `mailto:${SALE_EMAIL}?subject=${encodeURIComponent(`No. ${item.number}: ${fullTitle(item)}`)}`;
}

/** @param {string} date */
export function longDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
