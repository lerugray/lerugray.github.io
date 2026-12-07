# Design: lerugray.github.io

The ratified design system for Ray Weiss's personal site (`lerugray.github.io`), modeled on Redmond A. Simonsen's SPI / *Strategy & Tactics* print architecture with toggleable Light and Dark modes. Every page shares this system. Change it on purpose; this file is the rule.

## System

- **Genre:** Editorial wargame ruleset & technical ledger (Redmond A. Simonsen / SPI print system)
- **Themes:** SPI Light (default archival cool-light stock) and SPI Dark (`html[data-theme="dark"]`, opaque matte dark stock), persisted via `localStorage` (`spi-theme`) and initialized synchronously in `<head>` with zero FOUC
- **Surface Discipline:** Strictly opaque matte surfaces — zero warm oat/cream (`oklch(... 82)`), zero Hallmark Specimen cream, zero glassmorphism, zero `backdrop-filter`, zero gradients, zero drop-shadows, zero neon glow
- **Contrast Floor:** WCAG AA `>= 4.5:1` across every surface, ink, link, button, chip, and badge in both Light and Dark modes

## Tokens

`src/styles/tokens.css` is the single source of truth.

### SPI Light (default)

```css
:root {
  --spi-stock: #f4f4f0;
  --spi-panel: #fefefe;
  --spi-ink: #262326;
  --spi-ink-2: #353336;
  --spi-muted: #535353;
  --spi-hairline: #777777;
  --spi-rule-strong: #262326; /* 3px masthead rule */
  --spi-teal: #066a7a;
  --spi-deep-green: #1c4747;
  --spi-screen: #e2e2e2;
  --spi-counter-teal: #9eb9b9;
  --spi-counter-olive: #c9d277;
  --spi-band: #262326;
}
```

### SPI Dark (`html[data-theme="dark"]`)

```css
html[data-theme='dark'] {
  --spi-stock: #1c1e22;
  --spi-panel: #252930;
  --spi-ink: #f2f2ee;
  --spi-ink-2: #d8dde5;
  --spi-muted: #b8c0cc;
  --spi-hairline: #626c7a;
  --spi-rule-strong: #f2f2ee; /* 3px masthead rule */
  --spi-teal: #6ac2d1;
  --spi-deep-green: #17383a;
  --spi-screen: #2f353f;
  --spi-counter-teal: #86b5bd;
  --spi-counter-olive: #d4dd7a;
  --spi-counter-ink: #181a1d;
  --spi-band: #141619;
}
```

Fonts are self-hosted via `@fontsource` packages with zero third-party font requests.

## Typography

- **Headings, Case Bars, UI, Navigation, Tables:** `IBM Plex Sans` (400 / 500 / 600 / 700), crisp uppercase case bars (`[1.0]`, `[2.0]`, `[3.0]`, `[4.0]`, `[5.0]`), balanced line wrapping (`text-wrap: balance`) with zero single-word straggler headings.
- **Long-Form Prose & Editorial Descriptions:** `Newsreader` (400 / 500 / 600 / 700 / 400-italic), comfortable 62ch measure and `1.7` line-height in essays.
- **Data, Dates, Version Chips, Coordinates, Commands:** `IBM Plex Mono` (400 / 500 / 600) with tabular numerals (`font-variant-numeric: tabular-nums`).

## Brand Mark (Die-Cut Wargame Counter)

- `public/counter-rw.svg` is a `96x96` square deluxe half-inch die-cut wargame counter with `13.5%` clipped corners, subtle extruded chipboard depth, highlight/shadow cardstock bevels, inner registration frame, SPI Teal (`#066a7a`) command band with Brigade echelon (`X`), centered NATO Infantry emblem with `RW` escutcheon, `26` / `BK` flank codes, and Simonsen 18% cap-height `4 - 6 - 8` combat factor triad.
- Rendered at `40x40` in the top navigation bar and `80x80` on the homepage masthead plate.

## Page Shapes

- **Header:** Solid dark-ink Simonsen dateline strip (`THE TIME IS: DEC 2026 | 31 LIVE TITLES ON ITCH | BROOKLYN, NY`) with keyboard-accessible `DARK MODE` / `LIGHT MODE` toggle (`aria-pressed`), above a crisp white/matte-dark navigation bar carrying the `40x40` counter logo, `RAY WEISS` wordmark, and seven primary routes (`Commissions`, `Wargame Modules`, `Updates [206]`, `Writing`, `Businesses`, `Tools`, `About`).
- **Front Page (`/`):** Masthead plate (`80x80` counter, wordmark, bio, key metrics), immediately followed above the fold by `[1.0] WORK WITH ME` (exact `$400 to $800` pricing, Napoleon at Bay screenshot, all four commission offers) paired beside `[2.0] LATEST GAME UPDATES` (Hammerstein-7B Weekly Dispatch + deterministic itch.io devlog rows), then `[3.0] CONFLICT SIMULATIONS LLC (31 TITLES)`, `[4.0] WRITING`, and `[5.0] TOOLS & BUSINESSES`.
- **Automated Updates (`/updates/`):** `[2.1] WEEKLY STUDIO DISPATCH`, `[2.2] VERIFIED PER-GAME CHANGELOG` (category pills, 31-title selector, live search, reset), and `[2.3] ZERO-COST HYBRID SYNC ARCHITECTURE`.
- **Conflict Simulations LLC (`/conflict-simulations-llc/`):** `[3.1] FLAGSHIP RELEASES`, filterable `[3.2] COMPLETE 31-TITLE ORDER OF BATTLE`, preserved `[3.3] BOARD WARGAMES & TABLETOP ARCHIVE` with photographs, and `[3.4] SITE DOSSIERS & WARGAME DESIGN BOOK`.
- **Subpages & Essays (`/writing/*`, `/services`, `/kit`, `/works`, `/about`, `/music`, product dossiers):** Framed SPI document sheets (`--spi-panel` on `--spi-stock`) with `3px` strong top/header rules, sticky margin heads on desktop, and comfortable long-form prose.
- **Footer:** Full sitemap directory (`SiteNav`) + contact strip + solid dark-ink `.spi-footer` colophon bar.

## Controls & Motifs

- **Primary Action:** Solid ink plate (`.spi-btn`, `.btn-primary`), square corners, zero shadow.
- **Teal Action:** Solid SPI teal plate (`.spi-btn--teal`), high-contrast ink (`#fefefe` Light / `#141619` Dark).
- **Outline Action:** `1px` crisp border (`.spi-btn--outline`, `.btn-secondary`, `.cta`).
- **Counter Chips & Stamps:** `13.5%` clipped-corner die-cut badges (`.spi-counter-chip`, `.spi-counter-stamp`) in chartreuse (`#c9d277` / `#d4dd7a`), counter teal (`#9eb9b9` / `#86b5bd`), or solid band ink.

## Exports

- `src/styles/tokens.css`
- `src/styles/base.css`
- `src/styles/global.css`
