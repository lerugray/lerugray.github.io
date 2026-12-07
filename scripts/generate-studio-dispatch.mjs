#!/usr/bin/env node
/**
 * generate-studio-dispatch.mjs
 *
 * Optional local workstation script that drafts src/data/studio-dispatch.json from the
 * newest verified itch.io updates using Ray Weiss's open-source Hammerstein-7B model
 * (hf.co/lerugray/hammerstein-7b-lora:Q4_K_M) via local Ollama ($0 API cost).
 *
 * Never required at Astro build time. Every draft is deterministically fact-checked
 * against src/data/itch-updates-seed.json before writing so factual version records
 * never depend on an LLM.
 *
 * Usage:
 *   node scripts/generate-studio-dispatch.mjs --verify-only
 *   node scripts/generate-studio-dispatch.mjs --days=7 --dry-run
 *   OLLAMA_HOST=http://127.0.0.1:11434 node scripts/generate-studio-dispatch.mjs --days=7
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const SEED_PATH = resolve(REPO_ROOT, 'src/data/itch-updates-seed.json');
const DISPATCH_PATH = resolve(REPO_ROOT, 'src/data/studio-dispatch.json');
const DEFAULT_MODEL = 'hf.co/lerugray/hammerstein-7b-lora:Q4_K_M';
const DEFAULT_OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';

function parseArgs(argv) {
  const opts = {
    verifyOnly: false,
    dryRun: false,
    days: 7,
    model: DEFAULT_MODEL,
    ollamaHost: DEFAULT_OLLAMA_HOST,
    seedPath: SEED_PATH,
    dispatchPath: DISPATCH_PATH,
  };

  for (const arg of argv) {
    if (arg === '--verify-only') opts.verifyOnly = true;
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg.startsWith('--days=')) opts.days = Math.max(1, Number(arg.slice('--days='.length)) || 7);
    else if (arg.startsWith('--model=')) opts.model = arg.slice('--model='.length);
    else if (arg.startsWith('--host=')) opts.ollamaHost = arg.slice('--host='.length);
    else if (arg === '--help' || arg === '-h') {
      console.log(
        [
          'Usage: node scripts/generate-studio-dispatch.mjs [options]',
          '',
          'Options:',
          '  --verify-only     Verify existing src/data/studio-dispatch.json against seed (no Ollama needed)',
          '  --dry-run         Generate and fact-check a dispatch draft without writing to disk',
          '  --days=<n>        Rolling window in days from seed generatedAt (default: 7)',
          `  --model=<name>    Local Ollama model (default: ${DEFAULT_MODEL})`,
          '  --host=<url>      Ollama endpoint (default: http://127.0.0.1:11434)',
        ].join('\n'),
      );
      process.exit(0);
    }
  }
  return opts;
}

function collectSeedRecords(seed) {
  const bySlugVersion = new Map();
  const bySlug = new Map();
  const knownVersions = new Set();
  const knownDevlogUrls = new Set();

  for (const g of seed.games) {
    bySlug.set(g.slug, g);
    knownVersions.add(g.latestVersion);
    knownDevlogUrls.add(g.latestDevlogUrl);
    bySlugVersion.set(`${g.slug}@${g.latestVersion}`, {
      slug: g.slug,
      version: g.latestVersion,
      date: g.latestDate,
      title: g.latestTitle,
      devlogUrl: g.latestDevlogUrl,
    });
  }

  for (const u of seed.recentUpdates) {
    knownVersions.add(u.version);
    knownDevlogUrls.add(u.devlogUrl);
    bySlugVersion.set(`${u.slug}@${u.version}`, u);
  }

  return { bySlug, bySlugVersion, knownVersions, knownDevlogUrls };
}

export function verifyDispatchAgainstSeed(dispatch, seed) {
  const errors = [];
  const { bySlug, bySlugVersion, knownVersions, knownDevlogUrls } = collectSeedRecords(seed);

  if (!dispatch || typeof dispatch !== 'object') {
    return ['Dispatch JSON is empty or malformed.'];
  }
  if (dispatch.model !== DEFAULT_MODEL) {
    errors.push(`Expected model "${DEFAULT_MODEL}", got "${dispatch.model}".`);
  }
  if (dispatch.apiCostUsd !== 0) {
    errors.push(`Expected apiCostUsd to be 0, got ${dispatch.apiCostUsd}.`);
  }
  if (!dispatch.headline || typeof dispatch.headline !== 'string') {
    errors.push('Missing headline.');
  }
  if (!dispatch.summary || typeof dispatch.summary !== 'string') {
    errors.push('Missing summary.');
  }

  // Verify every 3-part semver token cited in headline + summary exists in the seed.
  const prose = `${dispatch.headline ?? ''} ${dispatch.summary ?? ''}`;
  const citedVersions = prose.match(/\b\d+\.\d+\.\d+\b/g) ?? [];
  for (const ver of citedVersions) {
    if (!knownVersions.has(ver)) {
      errors.push(`Unverified version cited in prose: ${ver}`);
    }
  }

  if (dispatch.windowStats) {
    if (dispatch.windowStats.totalCatalogGames !== seed.games.length) {
      errors.push(
        `totalCatalogGames mismatch: dispatch=${dispatch.windowStats.totalCatalogGames}, seed=${seed.games.length}`,
      );
    }
    if (dispatch.windowStats.totalVerifiedDevlogs !== seed.updateCount) {
      errors.push(
        `totalVerifiedDevlogs mismatch: dispatch=${dispatch.windowStats.totalVerifiedDevlogs}, seed=${seed.updateCount}`,
      );
    }
  }

  if (!Array.isArray(dispatch.highlights) || dispatch.highlights.length === 0) {
    errors.push('highlights must be a non-empty array.');
  } else {
    for (const [idx, h] of dispatch.highlights.entries()) {
      if (!bySlug.has(h.slug)) {
        errors.push(`highlights[${idx}] unknown slug: ${h.slug}`);
      }
      const record = bySlugVersion.get(`${h.slug}@${h.version}`);
      if (!record) {
        errors.push(`highlights[${idx}] unverified slug@version: ${h.slug}@${h.version}`);
      } else if (record.date !== h.date) {
        errors.push(`highlights[${idx}] date mismatch for ${h.slug}@${h.version}: got ${h.date}, seed has ${record.date}`);
      }
      if (!knownDevlogUrls.has(h.devlogUrl)) {
        errors.push(`highlights[${idx}] unverified devlogUrl: ${h.devlogUrl}`);
      }
    }
  }

  return errors;
}

function buildWindowUpdates(seed, days) {
  const endDate = seed.generatedAt;
  const endMs = Date.parse(`${endDate}T00:00:00Z`);
  const startMs = endMs - (days - 1) * 24 * 60 * 60 * 1000;
  const startDate = new Date(startMs).toISOString().slice(0, 10);

  const byKey = new Map();
  for (const u of seed.recentUpdates) {
    if (u.date >= startDate && u.date <= endDate) {
      byKey.set(`${u.slug}@${u.version}`, u);
    }
  }
  for (const g of seed.games) {
    if (g.latestDate >= startDate && g.latestDate <= endDate) {
      const key = `${g.slug}@${g.latestVersion}`;
      if (!byKey.has(key)) {
        byKey.set(key, {
          slug: g.slug,
          version: g.latestVersion,
          date: g.latestDate,
          title: g.latestTitle,
          devlogUrl: g.latestDevlogUrl,
          gameUrl: g.gameUrl,
        });
      }
    }
  }

  const updates = [...byKey.values()].sort((a, b) => b.date.localeCompare(a.date));
  const updatedSlugs = new Set(updates.map((u) => u.slug));
  const finalDayCount = updates.filter((u) => u.date === endDate).length;

  return {
    startDate,
    endDate,
    updates,
    gamesUpdatedInWindow: updatedSlugs.size,
    finalDayCount,
  };
}

function buildPrompt(windowInfo, seed) {
  const lines = windowInfo.updates.slice(0, 40).map((u) => `- ${u.date} | ${u.slug} | v${u.version} | ${u.title}`);
  return [
    'You are drafting the Weekly Studio Dispatch for Conflict Simulations LLC (Ray Weiss).',
    'Write plain, concrete, structural-truth prose with zero hype, zero filler, and zero invented facts.',
    'Cite ONLY game titles and version numbers present in the verified changelog list below.',
    'Return strict JSON with keys: "headline" (one concise sentence <= 120 chars) and "summary" (3-4 sentences).',
    '',
    `Catalog total: ${seed.games.length} public itch.io titles, ${seed.updateCount} verified devlogs.`,
    `Window: ${windowInfo.startDate} to ${windowInfo.endDate} (${windowInfo.gamesUpdatedInWindow} titles updated, ${windowInfo.updates.length} devlogs).`,
    '',
    'Verified devlogs:',
    ...lines,
  ].join('\n');
}

async function callLocalOllama(ollamaHost, model, prompt) {
  const endpoint = `${ollamaHost.replace(/\/$/, '')}/api/generate`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model,
      prompt,
      format: 'json',
      stream: false,
      options: { temperature: 0.2 },
    }),
  });
  if (!res.ok) {
    throw new Error(`Ollama returned HTTP ${res.status} at ${endpoint}`);
  }
  const payload = await res.json();
  return JSON.parse(payload.response);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const seed = JSON.parse(readFileSync(opts.seedPath, 'utf8'));

  if (opts.verifyOnly) {
    const existing = JSON.parse(readFileSync(opts.dispatchPath, 'utf8'));
    const errors = verifyDispatchAgainstSeed(existing, seed);
    if (errors.length > 0) {
      console.error('Studio dispatch verification FAILED:');
      for (const err of errors) console.error(`  - ${err}`);
      process.exit(1);
    }
    console.log(
      `Verified studio-dispatch.json (${existing.periodStart} to ${existing.periodEnd}, ${existing.highlights.length} highlights) against ${seed.games.length} titles / ${seed.updateCount} devlogs.`,
    );
    return;
  }

  const windowInfo = buildWindowUpdates(seed, opts.days);
  const prompt = buildPrompt(windowInfo, seed);

  let llmDraft;
  try {
    llmDraft = await callLocalOllama(opts.ollamaHost, opts.model, prompt);
  } catch (err) {
    console.error(
      `Could not reach local Ollama at ${opts.ollamaHost} (${err instanceof Error ? err.message : String(err)}).`,
    );
    console.error(`Run locally with: ollama run ${opts.model}`);
    process.exit(1);
  }

  const topHighlights = windowInfo.updates.slice(0, 5).map((u) => ({
    slug: u.slug,
    gameTitle: u.title.split(/\s+v?\d+\.\d+/)[0].trim() || u.slug,
    version: u.version,
    date: u.date,
    note: u.title,
    devlogUrl: u.devlogUrl,
  }));

  const candidate = {
    schemaVersion: 1,
    label: 'Weekly Studio Dispatch',
    disclaimer:
      'Optional weekly roundup drafted locally by Hammerstein-7B and checked against the deterministic itch.io changelog below. Version records never depend on an LLM.',
    generatedAt: windowInfo.endDate,
    periodStart: windowInfo.startDate,
    periodEnd: windowInfo.endDate,
    model: opts.model,
    runner: 'ollama-local',
    apiCostUsd: 0,
    verificationStatus: 'verified-against-seed',
    seedGeneratedAt: seed.generatedAt,
    windowStats: {
      totalCatalogGames: seed.games.length,
      totalVerifiedDevlogs: seed.updateCount,
      gamesUpdatedInWindow: windowInfo.gamesUpdatedInWindow,
      devlogsPublishedInWindow: windowInfo.updates.length,
      releasesOnFinalDay: windowInfo.finalDayCount,
    },
    headline: String(llmDraft.headline ?? '').trim(),
    summary: String(llmDraft.summary ?? '').trim(),
    highlights: topHighlights,
  };

  const errors = verifyDispatchAgainstSeed(candidate, seed);
  if (errors.length > 0) {
    console.error('Generated draft FAILED deterministic fact-check against itch-updates-seed.json:');
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  const output = `${JSON.stringify(candidate, null, 2)}\n`;
  if (opts.dryRun) {
    console.log(output);
    return;
  }

  writeFileSync(opts.dispatchPath, output, 'utf8');
  console.log(`Wrote verified studio dispatch to ${opts.dispatchPath}`);
}

const isDirectRun =
  process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  await main();
}
