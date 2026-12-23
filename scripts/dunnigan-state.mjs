// Changes one item in the Jim Dunnigan catalog.
//
//   node scripts/dunnigan-state.mjs 12 sold                 one copy is gone; the last one gone
//                                                           marks the whole line sold
//   node scripts/dunnigan-state.mjs 58 sold --copies 3      three copies are gone
//   node scripts/dunnigan-state.mjs 12 hold
//   node scripts/dunnigan-state.mjs 12 available            a sold line comes back, with one copy
//   node scripts/dunnigan-state.mjs 12 available --price 300   its own asking price
//   node scripts/dunnigan-state.mjs 12 available --price list  back to the price of the whole list
//   node scripts/dunnigan-state.mjs 12 auction --link https://... --ends 2026-12-31
//
// What a buyer paid is never written down: the data file is public.
import { parseArgs } from 'node:util';
import {
  CatalogError,
  STATES,
  STATE_LABELS,
  copiesLeft,
  dollars,
  loadCatalog,
  longDate,
} from '../src/lib/dunnigan-catalog.mjs';
import { runCommand, saveCatalog } from './dunnigan-write.mjs';

const USAGE =
  'Use: node scripts/dunnigan-state.mjs NUMBER sold|hold|available|auction [--copies 1] [--price 45|list] [--link URL] [--ends 2026-12-31]';

function readCopies(text) {
  const copies = Number(text);
  if (!Number.isInteger(copies) || copies < 1) {
    throw new CatalogError(`"${text}" is not a number of copies.`);
  }
  return copies;
}

/** null is the price of the whole list. */
function readPrice(text) {
  if (text === 'list') return null;
  const price = Number(text.replace(/^\$/, ''));
  if (!(price > 0) || !Number.isFinite(price)) {
    throw new CatalogError(`The price "${text}" is not a number.`);
  }
  return price;
}

await runCommand(() => {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      copies: { type: 'string' },
      price: { type: 'string' },
      link: { type: 'string' },
      ends: { type: 'string' },
    },
  });
  const [number, state] = positionals;
  if (positionals.length !== 2) throw new CatalogError(USAGE);
  if (!STATES.includes(state)) {
    throw new CatalogError(`"${state}" is not a state. ${USAGE}`);
  }

  const catalog = loadCatalog();
  const item = catalog.items.find((entry) => String(entry.number) === number);
  if (!item) throw new CatalogError(`There is no item ${number} in the catalog.`);
  const copies = values.copies === undefined ? undefined : readCopies(values.copies);
  const price = values.price === undefined ? undefined : readPrice(values.price);

  if (state === 'sold' && price !== undefined) {
    throw new CatalogError(
      'What a buyer paid is not written down, because the data file is public; leave --price out.'
    );
  }
  if (state === 'auction' && price !== undefined) {
    throw new CatalogError('An item at auction has no fixed price, so leave --price out.');
  }
  if (state !== 'auction' && (values.link || values.ends)) {
    throw new CatalogError('--link and --ends belong to an auction only.');
  }
  if (copies !== undefined && state !== 'sold' && item.state !== 'sold') {
    throw new CatalogError('--copies goes with sold, or with a sold line that comes back.');
  }

  const before = item.state;
  const left = item.copies - item.copiesSold;
  if (state === 'sold') {
    if (left === 0) throw new CatalogError(`Item ${number} is sold already.`);
    const gone = copies ?? 1;
    if (gone > left) {
      throw new CatalogError(
        `Item ${number} has only ${left} ${left === 1 ? 'copy' : 'copies'} left, not ${gone}.`
      );
    }
    item.copiesSold += gone;
    // A line with copies left stays as it was: on hold stays on hold, an auction runs on.
    if (item.copiesSold === item.copies) item.state = 'sold';
  } else {
    if (before === 'sold') {
      const back = copies ?? 1;
      if (back > item.copies) {
        throw new CatalogError(`Item ${number} never had ${back} copies, only ${item.copies}.`);
      }
      item.copiesSold = item.copies - back;
    }
    item.state = state;
  }
  if (state === 'auction') {
    item.auctionLink = values.link ?? item.auctionLink;
    item.auctionEnds = values.ends ?? item.auctionEnds;
  } else if (item.state !== 'auction') {
    // No old auction may show up again later.
    delete item.auctionLink;
    delete item.auctionEnds;
  }
  if (price !== undefined) item.price = price;
  saveCatalog(catalog);

  const rest = copiesLeft(item);
  console.log(
    `Item ${item.number} ("${item.title}"): ${STATE_LABELS[before]} -> ${STATE_LABELS[item.state]}${rest ? `, ${rest} left` : ''}.`
  );
  if (state === 'auction') console.log(`Ends ${longDate(item.auctionEnds)}, ${item.auctionLink}`);
  if (price !== undefined) {
    console.log(
      price === null
        ? `Asking price: the price of the whole list, ${dollars(catalog.price)}.`
        : `Asking price: ${dollars(price)}.`
    );
  }
});
