Visitors to Ray Weiss's personal site (lerugray.github.io) get the approved Redmond Simonsen SPI print-system redesign applied cleanly across the real site with a toggleable Light/Dark mode, an upgraded deluxe die-cut wargame counter logo, a live automated Game Updates section (/updates/), and an auto-synced 31-title Conflict Simulations LLC catalog — ready for final review before merging to main.

ART: ui - full Simonsen SPI print-system reskin, toggleable Light/Dark mode, upgraded die-cut counter SVG logo, automated game updates page, and 31-title catalog for lerugray.github.io (branch-only; no deploy)
ART-SOURCE: code-generated only

## Grounding (verified 2026-12-07 14:38 EST)
- **Target repo:** `lerugray/lerugray.github.io` (Astro 6 static site on GitHub Pages).
- **Base:** `main` @ `225dd69`, pre-seeded with the verified SPI proposal reference (`src/pages/proposals/spi/`, `src/styles/proposal-spi.css`, `src/components/proposals/SpiShell.astro`) and verified automated updates pipeline (`src/data/itch-updates-seed.json` [31 titles / 206 devlogs], `src/data/studio-dispatch.json`, `scripts/sync-itch-updates.mjs`, `scripts/generate-studio-dispatch.mjs`, `docs/workflows/sync-updates.yml.draft`).
- **Owner ruling (Ray Weiss, 2026-12-07 14:38 EST):**
  > "The Simonsen system for my personal site wins for me but a toggleable dark mode should also be included - I also would approve a new logo as we do much better looking counters now (the counter on the top left)."

## Required Changes (Branch-Only Reskin — NEVER modify `main` or `.github/workflows/deploy.yml`)
1. **Apply the Ratified Simonsen SPI System Across the REAL Site (Supersede Old Hallmark Cream & Delete `/proposals/` Sandbox):**
   - Update `src/styles/tokens.css`, `src/styles/base.css`, `src/styles/global.css`, `src/layouts/BaseLayout.astro`, `src/data/navigation.ts`, `src/pages/index.astro`, `src/pages/conflict-simulations-llc.astro`, and `DESIGN.md` so the **entire real site** runs the approved Simonsen SPI system (zero warm oat/cream `oklch(... 82)`, zero Hallmark Specimen cream).
   - Remove the temporary `src/pages/proposals/`, `src/components/proposals/`, and `src/styles/proposal-spi.css` sandbox files once their components/styles are folded cleanly into the real site (`src/styles/`, `src/layouts/`, `src/components/`, `src/pages/`).
   - Keep ALL existing routes, essays (`/writing/*`), business pages, tool pages (including `/hammerstein-model`), `/services`, `/wargame-modules`, `/music`, `/works`, and `/about` working cleanly with zero broken links or content loss, all inheriting the new SPI Light + Dark tokens!
   - **Front Page (`/`):** Simonsen top dateline strip (`THE TIME IS: DEC 2026 | 31 LIVE TITLES ON ITCH | BROOKLYN, NY`), upgraded top-left counter logo + Ray Weiss masthead + bio + key metrics, `[1.0] WORK WITH ME` (with exact `$400 to $800` pricing, real Napoleon at Bay screenshot, and all four commission offers) right beside `[2.0] LATEST GAME UPDATES` (Hammerstein-7B Weekly Dispatch + live deterministic devlog rows), followed by `[3.0] CONFLICT SIMULATIONS LLC (31 TITLES)` flagship strip, `[4.0] WRITING`, and `[5.0] TOOLS & BUSINESSES`.
   - **Live Automated Updates Page (`/updates/`):** Promote the verified SPI `[2.0] AUTOMATED GAME UPDATES FEED` (`[2.1] WEEKLY STUDIO DISPATCH` + `[2.2] VERIFIED PER-GAME CHANGELOG` with working category filters, title selector, and live search across all 31 titles / 206 devlogs) to `/updates/` and link it cleanly in top nav + footer.
   - **Conflict Simulations LLC Page (`/conflict-simulations-llc/`):** Preserve Ray's existing board-wargame history & photographs (The Great Northern War, etc.) AND integrate the auto-synced `[3.1] FLAGSHIP RELEASES` (with real screenshots) + `[3.2] COMPLETE 31-TITLE ORDER OF BATTLE` table powered by `src/data/itch-updates-seed.json`.

2. **Toggleable Light / Dark Mode (Persisted, Zero FOUC, High Contrast):**
   - Add a clean, crisp **Light / Dark** toggle button directly in the top SPI header bar (keyboard-accessible, `aria-pressed`, clear label `DARK MODE` / `LIGHT MODE`, persisted in `localStorage`, respects `prefers-color-scheme` on first visit, with a tiny synchronous inline `<script>` in `<head>` of `BaseLayout.astro` so there is zero flash of wrong theme on reload).
   - **SPI Light (default):** `#f4f4f0` crisp archival stock, `#fefefe` pure white panels, `#262326` deep ink, `#535353` muted ink, `#777777` hairlines, `3px solid #262326` masthead rule, `#066a7a` SPI teal, `#1c4747` deep green, `#c9d277` chartreuse counter chips, `#262326` solid ink bands.
   - **SPI Dark (`html[data-theme="dark"]`):** Grounded in Ray's ratified SPI dark tokens — opaque matte `#1c1e22` dark stock ground, `#252930` dark panels, `#f2f2ee` crisp primary ink, `#b8c0cc` secondary ink, `#626c7a` crisp 1 px rules, `3px solid #f2f2ee` masthead rule, `#6ac2d1` high-contrast SPI teal, `#d4dd7a` chartreuse counter chips (with `#181a1d` dark ink inside), `#141619` deep header/section bands. Strictly opaque matte surfaces — zero dark glass, zero backdrop blur, zero neon glow, WCAG AA `>= 4.5:1` contrast verified programmatically across EVERY surface, link, button, and badge in BOTH Light and Dark!

3. **Upgraded Deluxe Die-Cut Wargame Counter Logo (`public/counter-rw.svg`) + 2 Alternates:**
   - Replace the old flat tan `#e6dcc2` `public/counter-rw.svg` with a genuinely crafted, modern deluxe CSL/SPI die-cut wargame counter SVG (`viewBox="0 0 96 96"`, crisp 1:1 square half-inch counter proportions with authentic `13.5%` clipped die-cut corners):
     - Tactile multi-layer cardstock construction: subtle die-cut outer bevel (crisp highlight top-left edge, deep cardstock edge shadow bottom-right), clean inner registration frame, SPI Teal (`#066a7a`) upper command band + crisp archival light field (`#f4f4f0`) with deep ink (`#1a1d21`) graphics (or balanced two-tone military counter layout that stays super sharp in BOTH Light and Dark mode without ever looking flat tan!).
     - Authentic military counter anatomy: crisp Brigade echelon mark (`X`) centered at top, bold clean NATO infantry symbol box or crossed-bayonet/hex-grid studio emblem centered with a crisp `RW` designation, and bold condensed tabular bottom factor triad (`26 — RW — BK` or `4 · 6 · 8` with `RW` unit ID and `BKLYN` regimental code) modeled on Simonsen's exact `Univers 65` 18% cap-height rule.
     - Verify crisp legibility at BOTH `40x40` (top nav) and `80x80` (homepage masthead) on BOTH Light and Dark backgrounds!
   - Also write 2 alternate deluxe counter SVG options into `/home/lane/vlanes/main-site-spi-reskin-s632/proof-frames/` (`logo-alt-charcoal-gold.svg` and `logo-alt-crimson-brass.svg`) and showcase all 3 logos on Light & Dark grounds inside `COMPARE.html` so Ray can swap if he prefers one of the alternates.

4. **Verification, Anti-Slop Audit & Out-of-Repo Proof Frames (CRITICAL FOR PUBLIC REPO):**
   - **IMPORTANT:** Save all binary PNG screenshots and `COMPARE.html` OUTSIDE the git repository at **`/home/lane/vlanes/main-site-spi-reskin-s632/proof-frames/`** (NOT inside `docs/proof/` in the git tree) so the public `lerugray.github.io` repository stays lean and clean of binary screenshots!
   - Write text-only `docs/proof/site-spi-reskin-s632/REPORT.md` (`VERDICT: READY`) inside the repo with exact check results.
   - Run `npm run check` (`0` errors, `0` warnings), `npm run lint` (`0` errors, `0` warnings), `npm run build` (`0` errors), `node scripts/generate-studio-dispatch.mjs --verify-only`, and `node scripts/sync-itch-updates.mjs --slug=twu-1912-thrace --dry-run`.
   - Run headless Chromium & Firefox Playwright audit across BOTH Light and Dark mode on `/`, `/updates/`, `/conflict-simulations-llc/`, `/wargame-modules/`, and `/writing/how-these-games-are-made/`: verify `0` console/page/HTTP errors, `0` warm cream/beige backgrounds, `0` WCAG AA contrast failures (`>= 4.5:1`), `0` single-word straggler headings, `0` horizontal overflow at `390px` mobile / `1400x730` / `1440x900`, working Light/Dark toggle & persistence across reload, working `/updates/` filters, and `0` broken internal links.
   - Capture **14 DPR-2 PNG frames** in `/home/lane/vlanes/main-site-spi-reskin-s632/proof-frames/`:
     - `light-home-1440x900.png`, `dark-home-1440x900.png`
     - `light-home-full-1440.png`, `dark-home-full-1440.png`
     - `light-updates-1440x900.png`, `dark-updates-1440x900.png`
     - `light-catalog-1440x900.png`, `dark-catalog-1440x900.png`
     - `light-mobile-390x844.png`, `dark-mobile-390x844.png`
     - `light-firefox-1440x900.png`, `dark-firefox-1440x900.png`
     - `logo-sheet-light-dark.png` (close-up comparing new `counter-rw.svg` + 2 alternates at 40px and 84px on both Light & Dark grounds!)
     - `light-writing-1440x900.png` (confirming existing long-form essays look sharp in SPI theme!)
   - Generate `/home/lane/vlanes/main-site-spi-reskin-s632/proof-frames/COMPARE.html` for Ray's desk!
   - **Public-repo hygiene:** Zero private paths, zero internal hostnames, zero binary PNGs committed in the git tree. Leave work uncommitted/unpushed on `s632/site-spi-reskin-work`.
