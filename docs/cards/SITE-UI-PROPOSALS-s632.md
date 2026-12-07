Visitors to Ray Weiss's personal site (lerugray.github.io) get three distinct, non-cream, anti-slop visual redesign proposals (including an SPI / Redmond Simonsen print-system look) plus a working automated Game Updates feed and full 31-title Conflict Simulations catalog sync to pick by eye before any change reaches main or deploys.

ART: ui - three visual redesign proposals, automated game updates feed, and catalog sync for lerugray.github.io (branch-only; no deploy; no game art redrawn)
ART-SOURCE: code-generated only

## Grounding (verified 2026-12-07)
- **Target repo:** `lerugray/lerugray.github.io` (Astro 6 static site deployed via GitHub Pages).
- **Base branch & SHA:** `main` @ `225dd69` (currently running the October 29 "Hallmark Specimen" theme with warm oat-cream `--color-paper: oklch(96.5% 0.016 82)` and Newsreader serif, listing only ~9 older Conflict Simulations titles).
- **Owner direction (Ray Weiss, 2026-12-07):**
  - Eliminate the warm tan/cream/beige and "artificial corporate light SaaS" LLM aesthetic completely using our anti-slop standards.
  - Build a **3-direction homepage + updates proposal packet** (including one **SPI-pilled** aesthetic grounded in Redmond A. Simonsen's 1970s SPI print graphic design) so Ray can compare all three side-by-side visually.
  - Keep **Work With Me / Commissions** sharing the front door with **Live Games & Latest Updates**.
  - Build the **Automated Game Updates** architecture (`$0/month` hybrid):
    1. A live structured changelog feed (`/updates` + homepage "Latest Game Updates" strip) synced automatically from Conflict Simulations' public itch.io devlogs (`scripts/sync-itch-updates.mjs` + `src/data/itch-updates-seed.json` with all 31 live public titles and 206 verified devlogs, plus a GitHub Actions scheduled workflow draft `.github/workflows/sync-updates.yml.draft` so it never triggers until Ray approves and merges).
    2. A clean **Weekly Studio Dispatch** slot (`src/data/studio-dispatch.json` + `scripts/generate-studio-dispatch.mjs`) designed to accept optional weekly summaries generated locally by Ray's open-source `Hammerstein-7B` model (`hf.co/lerugray/hammerstein-7b-lora:Q4_K_M`, `$0` API cost) — clearly labeled as a weekly studio roundup above the deterministic per-game changelog so factual version records never depend on an LLM.
  - Wire the **Conflict Simulations LLC** catalog section to automatically list all **31 live itch.io titles** (highlighting Ray's flagship titles at the top) from `src/data/itch-updates-seed.json` so the site stops falling behind whenever a new game ships.

## Branch-Only Sandbox Requirement (CRITICAL)
- Work strictly on branch `s632/site-ui-proposals-work`. **NEVER modify `main` and NEVER alter `.github/workflows/deploy.yml`.**
- Keep all existing live pages (`src/pages/index.astro`, `src/styles/tokens.css`, etc.) intact while building the 3 complete, navigable proposal previews under `src/pages/proposals/`:
  - `/proposals/spi/` (+ `/proposals/spi/updates/` and `/proposals/spi/catalog/`)
  - `/proposals/stark-print/` (+ `/proposals/stark-print/updates/`)
  - `/proposals/studio-index/` (+ `/proposals/studio-index/updates/`)
  - `/proposals/` — clean comparison launcher linking all 3 live previews.

## The Three Visual Directions (ZERO cream/beige, ZERO corporate SaaS)
Every direction uses **real site content** (Ray Weiss bio, `/counter-rw.svg`, Work With Me / Commissions with exact live pricing `$400 to $800`, Latest Game Updates from `src/data/itch-updates-seed.json`, Conflict Simulations LLC 31-title catalog, Writing list, Businesses, Tools incl. Hammerstein-7B, Music). Every direction MUST eliminate warm oat/cream/tan (`oklch(... 82)`, `#f3ecd2`, `#faf8f4`), terracotta accents, rounded glass cards, drop shadows, gradient buttons, middle-dot meta clutter, trailing link arrows, and single-word straggler lines.

1. **Direction 1 — SPI-Pilled (`/proposals/spi/`) — Redmond A. Simonsen / *Strategy & Tactics* Print System:**
   - Grounded in Simonsen's *Image and System* (1977) and Ray's ratified SPI web palette: crisp cool-light archival stock (`#f4f4f0`) + pure white data panels (`#fefefe`), deep ink (`#262326`), muted `#535353`, sharp `#777` hairlines and `3px solid #262326` masthead rule, **SPI Teal (`#066a7a`)**, deep green (`#1c4747`), screen grey (`#e2e2e2`), counter stock (`#9eb9b9` / `#c9d277`), and flat solid ink action bands (`#262326` ground, `#fefefe` text). Zero cream/beige, zero gradients, zero box-shadow.
   - **SPI Information Grammar:**
     - Top dateline strip across the full width (inspired by SPI box/magazine headers): `THE TIME IS: DEC 2026 | 31 LIVE TITLES ON ITCH | BROOKLYN, NY`.
     - **Indexed Case-Structure numbering** for major sections: `[1.0] WORK WITH ME`, `[2.0] LATEST GAME UPDATES`, `[3.0] CONFLICT SIMULATIONS LLC (31 TITLES)`, `[4.0] WRITING`, `[5.0] TOOLS & BUSINESSES` — bold caps heads with a brief General Rule dek line and thin-ruled rectangular data boxes (`1px solid #262326` / `#777`) tiled cleanly across the grid.
     - **Two-family typography only:** clean Swiss grotesque (Univers-equivalent: `IBM Plex Sans`) for UI, tables, counters, and case heads + crisp serif (`Newsreader` or `STIX`/Georgia) for long-form prose; `IBM Plex Mono` strictly for version codes/coordinates.
     - **Clipped die-cut counter badges** (`13.5%` corner clip) for `/counter-rw.svg`, version chips (`0.1.11`, `1.1.8`), and category stamps.
   - Include a full `/proposals/spi/updates/` page showing the Weekly Studio Dispatch (Hammerstein-7B ready) + filterable 31-game live changelog table AND `/proposals/spi/catalog/` showing all 31 titles with flagships pinned at the top.

2. **Direction 2 — Stark Print / Technical Manual (`/proposals/stark-print/`):**
   - Pure white paper (`#ffffff`), stark black ink (`#111317`), sharp `1px` black/slate structural rules, high-contrast cobalt (`#1546a8`) and crimson (`#b01e23`) functional accents only, `0px` square geometry, tight editorial-manual hierarchy where real photography and game covers carry the color. Zero cream/oat tint anywhere.
   - Front door pairs **Work With Me / Commissions** and **Latest Game Updates** cleanly above the fold at `1440x900` and `1400x730`, followed by the 31-title catalog preview, Writing, and Tools.

3. **Direction 3 (Off-Signature) — Utilitarian Indie-Dev Studio / Hobbyist Catalog (`/proposals/studio-index/`):**
   - Deliberately breaks away from both "editorial portfolio" and "magazine print": classic cool light-grey & white desktop-web chrome (`#eef0f3` ground, `#ffffff` index panes, `#c5ccd6` 1px etched borders) anchored by a crisp dark charcoal studio masthead (`#1c2128` with `#f4f6f8` ink), dense high-utility directory/table layout with live version badges, filterable game updates right at the top beside Commissions, and zero "designer portfolio" affectation.

## Automated Updates Pipeline Deliverables
1. Commit the clean public seed `src/data/itch-updates-seed.json` (provided in this repo; 31 games, 206 verified devlogs).
2. Add `scripts/sync-itch-updates.mjs` (Node 22 zero-dependency script that reads public itch.io devlog RSS / Atom feeds for all titles in `src/data/itch-updates-seed.json`, merges new posts idempotently without losing history, and writes updated `src/data/itch-updates-seed.json` cleanly; supports `--dry-run`).
3. Add `scripts/generate-studio-dispatch.mjs` (clean local script calling Ollama `hf.co/lerugray/hammerstein-7b-lora:Q4_K_M` on a workstation — never required at build time — to draft `src/data/studio-dispatch.json` from the newest updates with strict fact-checking against `itch-updates-seed.json`; includes a realistic sample `src/data/studio-dispatch.json` built strictly from verified Dec 2026 updates in the seed).
4. Add `.github/workflows/sync-updates.yml.draft` (documented daily cron workflow showing how GitHub Actions runs `sync-itch-updates.mjs` and rebuilds Pages for `$0/month` once enabled).

## Mandatory Anti-Slop & Quality Verification
1. Run `npm run check` (`astro check`), `npm run build` (`astro build`), and verify `0` TypeScript/Astro/build errors and `0` console/page/HTTP errors in headless Chromium & Firefox across every proposal route.
2. Run programmatic anti-slop checks across all 3 proposals and record exact results in `docs/proof/site-proposals-s632/REPORT.md`:
   - Zero warm cream/beige backgrounds (verify computed `backgroundColor` on `body` and major containers).
   - WCAG AA contrast (`>= 4.5:1`) on all body/link/button/badge text, visible keyboard focus rings, zero horizontal overflow at `390px` mobile, `1400x730`, and `1440x900`.
   - Zero single-word straggler lines on headings/dek text, zero middle-dot meta strings, zero trailing link arrows (`→`), zero glassmorphism/drop-shadow cards.
3. Capture **DPR-2 Playwright frames** under `docs/proof/site-proposals-s632/frames/`:
   - For each of `spi`, `stark-print`, and `studio-index`:
     - `<dir>-home-1440x900.png` (Chromium above-the-fold)
     - `<dir>-home-full-1440.png` (Chromium full page)
     - `<dir>-updates-1440x900.png` (Chromium `/updates` feed view)
     - `<dir>-mobile-390x844.png` (Chromium mobile)
     - `<dir>-firefox-1440x900.png` (Firefox parity)
   - Plus `spi-catalog-1440x900.png` (31-title Conflict Simulations catalog view).
4. Write `docs/proof/site-proposals-s632/COMPARE.html` (side-by-side comparison viewer for all 3 directions) and `docs/proof/site-proposals-s632/REPORT.md` (`VERDICT: READY`).
5. **Public-repo safety:** Ensure zero private paths, internal hostnames, or non-public data appear anywhere in the diff. Leave work uncommitted/unpushed on `s632/site-ui-proposals-work`.
