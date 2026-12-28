#!/usr/bin/env node
/**
 * sync-itch-updates.mjs
 *
 * Node 22 zero-dependency sync script for Conflict Simulations LLC's public itch.io devlogs.
 * Reads public RSS / Atom devlog feeds for every title in src/data/itch-updates-seed.json,
 * merges newly published devlog entries idempotently without losing historical counts, and
 * writes a clean deterministic seed back to src/data/itch-updates-seed.json.
 *
 * Usage:
 *   node scripts/sync-itch-updates.mjs --dry-run
 *   node scripts/sync-itch-updates.mjs --slug=twu-1912-thrace --dry-run
 *   node scripts/sync-itch-updates.mjs --fixture=path/to/sample-feed.xml --slug=twu-1912-thrace --dry-run
 *   node scripts/sync-itch-updates.mjs
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const DEFAULT_SEED_PATH = resolve(REPO_ROOT, 'src/data/itch-updates-seed.json');
const MAX_RECENT_UPDATES = 120;
const RETIRED_SLUGS = new Set(['csl-50']);
// Pages on the publisher profile that are not tracked games (tools, soundtracks). Any other new slug found on
// the profile is added to the seed automatically, so a newly released game appears without a hand edit.
const NOT_TRACKED_SLUGS = new Set([
  'veridian-contraption-soundtrack', 'veridian-contraption-original-soundtrack', 'devforge', 'hammerstein',
]);

async function discoverNewGames(seed, timeoutMs) {
  const base = (seed.publisherUrl || 'https://conflict-simulations-llc.itch.io').replace(/\/$/, '');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(base, { signal: controller.signal, headers: { 'user-agent': USER_AGENT } });
    if (!res.ok) return [];
    const html = await res.text();
    const esc = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`href="${esc}/([a-z0-9-]+)"`, 'g');
    // The page prints every game's real name; keep it in the seed so no title is guessed from its address.
    const titles = new Map();
    const titleRe = new RegExp(`<a[^>]*href="${esc}/([a-z0-9-]+)"[^>]*>([^<]+)</a>`, 'g');
    for (const m of html.matchAll(titleRe)) titles.set(m[1], decodeXmlEntities(m[2]));
    for (const game of seed.games) {
      const title = titles.get(game.slug);
      if (title) game.name = title;
    }
    const known = new Set(seed.games.map((g) => g.slug));
    const found = new Set();
    for (const m of html.matchAll(re)) {
      const slug = m[1];
      if (!known.has(slug) && !NOT_TRACKED_SLUGS.has(slug) && !RETIRED_SLUGS.has(slug)) found.add(slug);
    }
    return [...found].map((slug) => ({
      slug, name: titles.get(slug), gameUrl: `${base}/${slug}`, updateCount: 0,
    }));
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}
const USER_AGENT = 'lerugray-site-updates-sync/1.0 (+https://lerugray.github.io)';

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    seedPath: DEFAULT_SEED_PATH,
    slug: null,
    fixturePath: null,
    timeoutMs: 12000,
    concurrency: 1,
    limit: null,
    quiet: false,
  };

  for (const arg of argv) {
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--quiet') opts.quiet = true;
    else if (arg.startsWith('--seed=')) opts.seedPath = resolve(arg.slice('--seed='.length));
    else if (arg.startsWith('--slug=')) opts.slug = arg.slice('--slug='.length).trim();
    else if (arg.startsWith('--fixture=')) opts.fixturePath = resolve(arg.slice('--fixture='.length));
    else if (arg.startsWith('--timeout=')) opts.timeoutMs = Number(arg.slice('--timeout='.length)) || 12000;
    else if (arg.startsWith('--limit=')) opts.limit = Number(arg.slice('--limit='.length)) || null;
    else if (arg === '--help' || arg === '-h') {
      console.log(
        [
          'Usage: node scripts/sync-itch-updates.mjs [options]',
          '',
          'Options:',
          '  --dry-run             Parse and merge feeds without modifying the seed file',
          '  --slug=<slug>         Sync only a single game slug',
          '  --limit=<n>           Sync at most N games from the catalog',
          '  --timeout=<ms>        HTTP timeout per feed request (default: 12000)',
          '  --seed=<path>         Path to itch-updates-seed.json',
          '  --fixture=<path>      Parse a local RSS/Atom XML file instead of fetching over HTTP',
          '  --quiet               Suppress per-game progress lines',
        ].join('\n'),
      );
      process.exit(0);
    }
  }
  return opts;
}

export function decodeXmlEntities(raw) {
  if (!raw) return '';
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(Number(num)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block, tagName) {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const m = block.match(re);
  return m ? decodeXmlEntities(m[1]) : '';
}

function extractAtomLink(block) {
  const alt = block.match(/<link\b[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (alt) return decodeXmlEntities(alt[1]);
  const anyHref = block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (anyHref) return decodeXmlEntities(anyHref[1]);
  return extractTag(block, 'link');
}

export function normalizeIsoDate(rawDate) {
  if (!rawDate) return '';
  const isoMatch = rawDate.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];
  const parsed = Date.parse(rawDate);
  if (Number.isNaN(parsed)) return '';
  return new Date(parsed).toISOString().slice(0, 10);
}

export function extractVersion(title, url = '') {
  const clean = `${title} ${url}`;
  const semver = clean.match(/\bv?(\d+\.\d+\.\d+(?:-[a-z0-9.]+)?)\b/i);
  if (semver) return semver[1];
  const twoPart = title.match(/\bv?(\d+\.\d+)\b/i);
  if (twoPart) return twoPart[1];
  const buildHash = url.match(/\/devlog\/(\d+)/);
  if (buildHash) return `post-${buildHash[1]}`;
  return 'update';
}

export function sanitizePublicTitle(title) {
  // Keep only the public devlog title; strip any accidentally appended URLs or trailing metadata.
  return title
    .replace(/\s+https?:\/\/\S+[\s\S]*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseFeedXml(xmlText, game) {
  const entries = [];
  const rssItems = [...xmlText.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)];
  const atomEntries = rssItems.length === 0 ? [...xmlText.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)] : [];
  const blocks = rssItems.length > 0 ? rssItems : atomEntries;

  for (const match of blocks) {
    const block = match[1];
    const rawTitle = extractTag(block, 'title');
    const title = sanitizePublicTitle(rawTitle);
    const link = rssItems.length > 0 ? extractTag(block, 'link') || extractTag(block, 'guid') : extractAtomLink(block);
    const rawDate =
      extractTag(block, 'pubDate') ||
      extractTag(block, 'published') ||
      extractTag(block, 'updated') ||
      extractTag(block, 'dc:date');
    const date = normalizeIsoDate(rawDate);

    if (!title || !link || !link.startsWith('https://')) continue;

    entries.push({
      slug: game.slug,
      version: extractVersion(title, link),
      date: date || game.latestDate || '',
      title,
      devlogUrl: link,
      gameUrl: game.gameUrl,
    });
  }

  return entries;
}

function compareVersionParts(a, b) {
  const pa = String(a).split(/[^0-9]+/).filter(Boolean).map(Number);
  const pb = String(b).split(/[^0-9]+/).filter(Boolean).map(Number);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const diff = (pb[i] ?? 0) - (pa[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return String(b).localeCompare(String(a));
}

function sortUpdatesDescending(updates) {
  return [...updates].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    if (a.slug !== b.slug) return b.slug.localeCompare(a.slug);
    return compareVersionParts(a.version, b.version);
  });
}

function updateIdentityKey(entry) {
  const idMatch = entry.devlogUrl?.match(/\/devlog\/(\d+)/);
  if (idMatch) return `${entry.slug}#${idMatch[1]}`;
  return `${entry.slug}@${entry.version}@${entry.date}`;
}

function isBareDevlogUrl(url) {
  return !url || url.endsWith('/devlog') || /\/devlog\/\d+\/?$/.test(url);
}

export function mergeFeedEntries(seed, fetchedBySlug) {
  const existingByKey = new Map();
  const existingBySlugVersion = new Map();

  const activeRecent = seed.recentUpdates
    .filter((item) => !RETIRED_SLUGS.has(item.slug))
    .map((item) => ({ ...item, date: item.date ?? '' }));
  for (const item of activeRecent) {
    const key = updateIdentityKey(item);
    existingByKey.set(key, item);
    existingBySlugVersion.set(`${item.slug}@${item.version}`, item);
  }

  const recentCutoffDate = activeRecent.reduce(
    (min, item) => (item.date && item.date < min ? item.date : min),
    seed.generatedAt || '9999-12-31',
  );

  let newlyAddedCount = 0;
  const mergedUpdates = [...activeRecent];

  const activeGames = seed.games.filter((game) => !RETIRED_SLUGS.has(game.slug));
  const updatedGames = activeGames.map((source) => {
    const game = {
      ...source,
      latestVersion: source.latestVersion ?? '',
      latestDate: source.latestDate ?? '',
      latestTitle: source.latestTitle ?? '',
      latestDevlogUrl: source.latestDevlogUrl ?? '',
    };
    const fetched = fetchedBySlug.get(game.slug) ?? [];
    if (fetched.length === 0) return game;

    let addedForGame = 0;
    for (const post of fetched) {
      const key = updateIdentityKey(post);
      const svKey = `${post.slug}@${post.version}`;
      const existingById = existingByKey.get(key);
      const existingByVer = existingBySlugVersion.get(svKey);

      if (existingById) {
        if (isBareDevlogUrl(existingById.devlogUrl) && !isBareDevlogUrl(post.devlogUrl)) {
          existingById.devlogUrl = post.devlogUrl;
          existingById.title = post.title;
        }
        continue;
      }

      if (existingByVer) {
        // Upgrade generic /devlog or bare numeric /devlog/<id> URL to canonical slugged URL.
        if (isBareDevlogUrl(existingByVer.devlogUrl) && !isBareDevlogUrl(post.devlogUrl)) {
          existingByVer.devlogUrl = post.devlogUrl;
          existingByVer.title = post.title;
        }
        continue;
      }

      // Skip historical posts older than the seed's recent window; they are already reflected in updateCount.
      if (post.date < recentCutoffDate && post.date < game.latestDate) {
        continue;
      }

      // Skip if this matches the game's already-recorded latest version outside recentUpdates.
      if (post.version === game.latestVersion && post.date === game.latestDate) {
        continue;
      }

      existingByKey.set(key, post);
      existingBySlugVersion.set(svKey, post);
      mergedUpdates.push(post);
      addedForGame += 1;
      newlyAddedCount += 1;
    }

    const sortedFetched = sortUpdatesDescending(fetched);
    const newest = sortedFetched[0];
    const isNewerThanSeed =
      newest &&
      (!game.latestDate ||
        newest.date > game.latestDate ||
        (newest.date === game.latestDate && compareVersionParts(game.latestVersion, newest.version) > 0));

    const upgradedDirectUrl =
      newest &&
      newest.version === game.latestVersion &&
      isBareDevlogUrl(game.latestDevlogUrl) &&
      !isBareDevlogUrl(newest.devlogUrl);

    return {
      ...game,
      latestVersion: isNewerThanSeed ? newest.version : game.latestVersion,
      latestDate: isNewerThanSeed ? newest.date : game.latestDate,
      latestTitle: isNewerThanSeed || upgradedDirectUrl ? newest.title : game.latestTitle,
      latestDevlogUrl: isNewerThanSeed || upgradedDirectUrl ? newest.devlogUrl : game.latestDevlogUrl,
      updateCount: Math.max(game.updateCount + addedForGame, fetched.length),
    };
  });

  const sortedRecent = sortUpdatesDescending(mergedUpdates).slice(0, MAX_RECENT_UPDATES);
  const totalDevlogs = updatedGames.reduce((sum, g) => sum + g.updateCount, 0);
  const newestDate = updatedGames.reduce(
    (max, g) => (g.latestDate > max ? g.latestDate : max),
    seed.generatedAt,
  );

  return {
    newlyAddedCount,
    nextSeed: {
      generatedAt: newlyAddedCount > 0 ? new Date().toISOString().slice(0, 10) : newestDate || seed.generatedAt,
      publisherUrl: seed.publisherUrl,
      gameCount: updatedGames.length,
      updateCount: totalDevlogs,
      games: updatedGames,
      recentUpdates: sortedRecent,
    },
  };
}

async function fetchGameFeed(game, timeoutMs) {
  const feedUrl = `${game.gameUrl.replace(/\/$/, '')}/devlog.rss`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(feedUrl, {
      signal: controller.signal,
      headers: {
        'user-agent': USER_AGENT,
        accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9',
      },
    });
    if (!res.ok) {
      const retryAfterMs = Number(res.headers.get('retry-after')) * 1000 || 0;
      return { ok: false, status: res.status, retryAfterMs, entries: [], feedUrl };
    }
    const xml = await res.text();
    const entries = parseFeedXml(xml, game);
    return { ok: true, status: res.status, entries, feedUrl };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: err instanceof Error ? err.message : String(err),
      entries: [],
      feedUrl,
    };
  } finally {
    clearTimeout(timer);
  }
}

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

// itch.io answers 429 when the feeds are read too quickly. Wait as long as it asks (or longer each time) and go back for
// the same title, so that a throttled game is not left out of the day's refresh.
async function fetchGameFeedPatiently(game, timeoutMs) {
  await pause(600);
  let result = await fetchGameFeed(game, timeoutMs);
  for (let attempt = 1; attempt <= 4 && !result.ok && (result.status === 429 || result.status === 0); attempt += 1) {
    await pause(Math.min(Math.max(result.retryAfterMs ?? 0, attempt * 15_000), 90_000));
    result = await fetchGameFeed(game, timeoutMs);
  }
  return result;
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;

  async function next() {
    while (cursor < items.length) {
      const idx = cursor;
      cursor += 1;
      results[idx] = await worker(items[idx], idx);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => next());
  await Promise.all(workers);
  return results;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const serializedBefore = readFileSync(opts.seedPath, 'utf8');
  const seed = JSON.parse(serializedBefore);
  if (!opts.slug && !opts.fixturePath) {
    const added = await discoverNewGames(seed, opts.timeoutMs);
    for (const g of added) {
      seed.games.push(g);
      if (!opts.quiet) console.log(`[new game] ${g.slug}`);
    }
  }

  let targetGames = seed.games;
  if (opts.slug) {
    targetGames = targetGames.filter((g) => g.slug === opts.slug);
    if (targetGames.length === 0) {
      console.error(`Unknown game slug: ${opts.slug}`);
      process.exit(1);
    }
  }
  if (opts.limit && opts.limit > 0) {
    targetGames = targetGames.slice(0, opts.limit);
  }

  const fetchedBySlug = new Map();
  let okCount = 0;
  let failCount = 0;

  if (opts.fixturePath) {
    const xml = readFileSync(opts.fixturePath, 'utf8');
    const game = targetGames[0];
    const entries = parseFeedXml(xml, game);
    fetchedBySlug.set(game.slug, entries);
    okCount = 1;
    if (!opts.quiet) {
      console.log(`[fixture] ${game.slug}: parsed ${entries.length} devlog item(s)`);
    }
  } else {
    const outcomes = await runPool(targetGames, opts.concurrency, async (game) => {
      const result = await fetchGameFeedPatiently(game, opts.timeoutMs);
      if (result.ok) {
        okCount += 1;
        fetchedBySlug.set(game.slug, result.entries);
        if (!opts.quiet) {
          console.log(`[ok ${result.status}] ${game.slug}: ${result.entries.length} item(s)`);
        }
      } else {
        failCount += 1;
        if (!opts.quiet) {
          console.log(
            `[skip ${result.status || 'net'}] ${game.slug}: ${result.error ?? `HTTP ${result.status}`}`,
          );
        }
      }
      return result;
    });

    if (outcomes.length > 0 && okCount === 0 && !opts.dryRun) {
      console.error('No itch.io feeds responded; keeping existing seed untouched.');
      process.exit(1);
    }
  }

  const { newlyAddedCount, nextSeed } = mergeFeedEntries(seed, fetchedBySlug);
  const serializedAfter = `${JSON.stringify(nextSeed, null, 2)}\n`;
  const changed = serializedBefore !== serializedAfter;

  console.log(
    `Summary: checked=${targetGames.length} ok=${okCount} skipped=${failCount} new_posts=${newlyAddedCount} games=${nextSeed.gameCount} total_devlogs=${nextSeed.updateCount} changed=${changed}`,
  );

  if (opts.dryRun) {
    console.log('Dry run complete; seed file was not modified.');
    return;
  }

  if (changed) {
    writeFileSync(opts.seedPath, serializedAfter, 'utf8');
    console.log(`Updated ${opts.seedPath}`);
  } else {
    console.log('Seed is already up to date.');
  }
}

const isDirectRun =
  process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  await main();
}
