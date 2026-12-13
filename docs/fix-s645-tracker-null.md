# s645 tracker build fix

The nightly itch sync discovered `auftragstaktik` without a usable devlog and wrote `null` into its four latest-devlog fields. During static route generation, `extractNoteFromTitle` in `src/data/site-data.ts:219` called `rawTitle.indexOf(version)` with `rawTitle` set to the game's null `latestTitle`.

## Files changed

- `scripts/sync-itch-updates.mjs` normalizes missing devlog metadata before writing the seed.
- `src/data/itch-updates-seed.json` updates the existing empty Auftragstaktik fields.
- `src/data/site-data.ts` handles legacy nulls and adds a catalog-derived update only when a devlog title or link exists.
- `src/pages/index.astro`, `src/pages/conflict-simulations-llc.astro`, and `src/pages/updates.astro` display missing metadata without empty links.

## Build result

`npm run build` passed and generated 45 pages. All 121 existing update rows rendered identically, and Imperial Bayonets appeared in the homepage roster, game catalog, and updates tracker with its launch devlog.

`npm run lint` and `npm run check` passed. `npm run format:check` reported the same 64 files as the baseline.

Network restrictions blocked `npm ci` and the live itch sync. Verification used installed dependencies from a checkout with an identical lockfile, the failed run's committed seed, and an offline replay of the sync.
