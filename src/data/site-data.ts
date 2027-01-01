import itchUpdatesSeed from './itch-updates-seed.json';
import studioDispatchData from './studio-dispatch.json';

export type GameCategory = 'Wargame' | 'Roguelike / CRPG' | '4X / Strategy' | 'Collection / Sim';

export interface SeedGame {
  slug: string;
  name?: string;
  gameUrl: string;
  latestVersion: string;
  latestDate: string;
  latestTitle: string;
  latestDevlogUrl: string;
  updateCount: number;
}

export interface SeedUpdate {
  slug: string;
  version: string;
  date: string;
  title: string;
  devlogUrl: string;
  gameUrl: string;
}

export interface CatalogGame extends SeedGame {
  name: string;
  category: GameCategory;
  flagship: boolean;
  flagshipRank: number;
  localPage?: string;
  coverImage?: string;
  coverAlt?: string;
  shortNote: string;
}

export interface EnrichedUpdate extends SeedUpdate {
  gameName: string;
  category: GameCategory;
  flagship: boolean;
  shortNote: string;
}

interface GameMeta {
  name: string;
  category: GameCategory;
  flagship?: boolean;
  flagshipRank?: number;
  localPage?: string;
  coverImage?: string;
  coverAlt?: string;
}

const GAME_META: Record<string, GameMeta> = {
  'the-world-undone': {
    name: 'The World Undone: East Front',
    category: 'Wargame',
    flagship: true,
    flagshipRank: 1,
    coverImage: '/images/wargame-modules/twu-deluxe.webp',
    coverAlt: 'The World Undone Deluxe Digital hex map, counters, and combat results table.',
  },
  'twu-1912-thrace': {
    name: 'The World Undone: Balkan Wars',
    category: 'Wargame',
    flagship: true,
    flagshipRank: 2,
    coverImage: '/images/wargame-modules/twu-demo.webp',
    coverAlt: 'The World Undone operational hex map with counters and victory point track.',
  },
  'darkness-on-the-edge-of-town': {
    name: 'Darkness on the Edge of Town',
    category: 'Roguelike / CRPG',
    flagship: true,
    flagshipRank: 3,
    localPage: '/conflict-simulations-llc/darkness-on-the-edge-of-town',
    coverImage: '/images/games/darkness-on-the-edge-of-town-cover.png',
    coverAlt: 'Darkness on the Edge of Town cover artwork.',
  },
  'men-and-magic': {
    name: 'Men and Magic',
    category: 'Roguelike / CRPG',
    flagship: true,
    flagshipRank: 4,
    localPage: '/conflict-simulations-llc/men-and-magic',
    coverImage: '/images/games/men-and-magic-cover.png',
    coverAlt: 'Men and Magic first-person dungeon crawl cover artwork.',
  },
  'lesser-heavens': {
    name: 'Lesser Heavens',
    category: '4X / Strategy',
    flagship: true,
    flagshipRank: 5,
    localPage: '/conflict-simulations-llc/lesser-heavens',
    coverImage: '/images/games/lesser-heavens-cover.png',
    coverAlt: 'Lesser Heavens fantasy 4X cover artwork.',
  },
  'appendix-n': {
    name: 'Appendix N',
    category: 'Roguelike / CRPG',
    flagship: true,
    flagshipRank: 6,
    localPage: '/conflict-simulations-llc/appendix-n',
    coverImage: '/images/games/appendix-n-cover.png',
    coverAlt: 'Appendix N procedural 0E roguelike cover artwork.',
  },
  'great-battles-of-ww2': {
    name: 'Great Battles of WW2',
    category: 'Wargame',
    flagship: true,
    flagshipRank: 7,
  },
  kreuzfeuer: {
    name: 'Kreuzfeuer',
    category: 'Roguelike / CRPG',
    flagship: true,
    flagshipRank: 8,
    localPage: '/conflict-simulations-llc/kreuzfeuer',
    coverImage: '/images/games/kreuzfeuer-cover.png',
    coverAlt: 'Kreuzfeuer Reformation-era roguelike CRPG cover artwork.',
  },
  'antigonos-lord-of-asia': {
    name: 'Antigonos: Lord of Asia',
    category: 'Wargame',
  },
  'earth-as-their-memorial': {
    name: 'Earth as Their Memorial',
    category: 'Wargame',
  },
  'field-division': {
    name: 'Field Division',
    category: 'Wargame',
  },
  'funeral-games': {
    name: 'Funeral Games',
    category: 'Wargame',
  },
  'garibaldis-way': {
    name: "Garibaldi's Way",
    category: 'Wargame',
  },
  'get-in-the-cup': {
    name: 'Get In The Cup',
    category: 'Collection / Sim',
  },
  'greater-than-alexander': {
    name: 'Greater than Alexander',
    category: 'Wargame',
  },
  'guns-of-the-americas': {
    name: 'Guns of the Americas',
    category: 'Wargame',
  },
  'heavens-mandate': {
    name: "Heaven's Mandate",
    category: 'Wargame',
  },
  'infantry-attacks': {
    name: 'Infantry Attacks',
    category: 'Wargame',
  },
  'innsmouth-2000': {
    name: 'Innsmouth 2000',
    category: 'Collection / Sim',
  },
  'john-browns-body': {
    name: "John Brown's Body",
    category: 'Roguelike / CRPG',
  },
  'office-of-the-road': {
    name: 'The Office of the Road',
    category: 'Wargame',
  },
  'red-blue-dawn-83': {
    name: "Red-Blue Dawn '83",
    category: 'Wargame',
  },
  'space-is-the-place': {
    name: 'Space is the Place',
    category: '4X / Strategy',
  },
  'takedas-shadow-the-warring-states': {
    name: "Takeda's Shadow",
    category: 'Wargame',
  },
  'the-markdown-man': {
    name: 'The Markdown Man',
    category: 'Roguelike / CRPG',
  },
  'the-mirror-on-the-road-a-soldier-of-the-empire': {
    name: 'The Mirror on the Road',
    category: 'Wargame',
  },
  'the-war-against-russia': {
    name: 'The War Against Russia',
    category: 'Wargame',
  },
  triremes: {
    name: 'Trierarchs',
    category: 'Wargame',
  },
  'twu-poland-1920': {
    name: 'The World Undone: Poland 1920',
    category: 'Wargame',
  },
  'twu-russo-japanese': {
    name: 'The World Undone: Russo-Japanese War',
    category: 'Wargame',
  },
};

function humanizeSlug(slug: string): string {
  return slug
    .split('-')
    .map((part) => (part.length > 0 ? part[0].toUpperCase() + part.slice(1) : part))
    .join(' ');
}

function extractNoteFromTitle(rawTitle: string, version: string): string {
  const idx = version ? rawTitle.indexOf(version) : -1;
  if (idx !== -1) {
    const after = rawTitle
      .slice(idx + version.length)
      .replace(/^[\s:–—-]+/, '')
      .trim();
    if (after.length > 0) return after;
  }
  const colonIdx = rawTitle.lastIndexOf(': ');
  if (colonIdx !== -1 && colonIdx < rawTitle.length - 3) {
    return rawTitle.slice(colonIdx + 2).trim();
  }
  return rawTitle;
}

export const seedMeta = {
  generatedAt: itchUpdatesSeed.generatedAt,
  publisherUrl: itchUpdatesSeed.publisherUrl,
  gameCount: itchUpdatesSeed.gameCount,
  updateCount: itchUpdatesSeed.updateCount,
};

export const studioDispatch = studioDispatchData;
// A weekly roundup that is more than ten days old quotes old counts, so it steps aside until a new one is drawn.
export const studioDispatchIsCurrent =
  Date.parse(itchUpdatesSeed.generatedAt) - Date.parse(studioDispatchData.periodEnd) <= 10 * 86_400_000;

export const catalogGames: CatalogGame[] = itchUpdatesSeed.games.map((g) => {
  const meta = GAME_META[g.slug];
  const latestVersion = g.latestVersion ?? '';
  const latestTitle = g.latestTitle ?? '';
  return {
    ...g,
    latestVersion,
    latestDate: g.latestDate ?? '',
    latestTitle,
    latestDevlogUrl: g.latestDevlogUrl ?? '',
    name: meta?.name ?? g.name ?? humanizeSlug(g.slug),
    category: meta?.category ?? 'Wargame',
    flagship: Boolean(meta?.flagship),
    flagshipRank: meta?.flagshipRank ?? 999,
    localPage: meta?.localPage,
    coverImage: meta?.coverImage,
    coverAlt: meta?.coverAlt,
    shortNote: extractNoteFromTitle(latestTitle, latestVersion),
  };
});

export const catalogOrderedFlagshipsFirst: CatalogGame[] = [...catalogGames].sort((a, b) => {
  if (a.flagship !== b.flagship) return a.flagship ? -1 : 1;
  if (a.flagship && b.flagship && a.flagshipRank !== b.flagshipRank) {
    return a.flagshipRank - b.flagshipRank;
  }
  if (a.latestDate !== b.latestDate) return b.latestDate.localeCompare(a.latestDate);
  return a.name.localeCompare(b.name);
});

export const flagshipGames: CatalogGame[] = catalogOrderedFlagshipsFirst.filter((g) => g.flagship);

export const flagshipGamesWithCovers: CatalogGame[] = flagshipGames.filter((g) =>
  Boolean(g.coverImage),
);

const gameBySlug = new Map(catalogGames.map((g) => [g.slug, g]));

function buildAllUpdates(): EnrichedUpdate[] {
  const seen = new Set<string>();
  const rows: EnrichedUpdate[] = [];

  for (const u of itchUpdatesSeed.recentUpdates) {
    const version = u.version ?? '';
    const title = u.title ?? '';
    const key = `${u.slug}@${version}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const meta = gameBySlug.get(u.slug);
    rows.push({
      ...u,
      version,
      title,
      date: u.date ?? '',
      devlogUrl: u.devlogUrl ?? '',
      gameName: meta?.name ?? humanizeSlug(u.slug),
      category: meta?.category ?? 'Wargame',
      flagship: Boolean(meta?.flagship),
      shortNote: extractNoteFromTitle(title, version),
    });
  }

  for (const g of catalogGames) {
    if (!g.latestTitle && !g.latestDevlogUrl) continue;
    const key = `${g.slug}@${g.latestVersion}`;
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push({
      slug: g.slug,
      version: g.latestVersion,
      date: g.latestDate,
      title: g.latestTitle,
      devlogUrl: g.latestDevlogUrl,
      gameUrl: g.gameUrl,
      gameName: g.name,
      category: g.category,
      flagship: g.flagship,
      shortNote: g.shortNote,
    });
  }

  return rows.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return a.gameName.localeCompare(b.gameName);
  });
}

export const allUpdates: EnrichedUpdate[] = buildAllUpdates();

export const gameCategories: GameCategory[] = [
  'Wargame',
  'Roguelike / CRPG',
  '4X / Strategy',
  'Collection / Sim',
];

export const cslSiteDossiers = [
  {
    title: 'Devforge',
    href: '/devforge',
    price: 'Archived',
    format: 'Windows / macOS',
    desc: 'Discontinued game development environment. Existing buyers retain access.',
  },
  {
    title: 'Veridian Contraption',
    href: '/conflict-simulations-llc/veridian-contraption',
    price: '$3',
    format: 'Rust terminal / browser demo',
    desc: 'A world-simulator of considerable density and dubious intent.',
  },
  {
    title: 'Death Of An Empire',
    href: '/conflict-simulations-llc/death-of-an-empire',
    price: '$3.99',
    format: 'Rust terminal',
    desc: 'Franco-Prussian War, 1870.',
  },
  {
    title: "Prigozhin's March of Justice",
    href: 'https://conflict-simulations-llc.itch.io/prigozhins-march-of-justice',
    price: '$2.99',
    format: 'Digital',
    desc: "Digital version of Ray's solitaire board wargame.",
  },
  {
    title: 'ZERO PAGE',
    href: '/conflict-simulations-llc/zero-page',
    price: '$6.99',
    format: 'Windows, macOS, Linux, browser demo',
    desc: '6502 assembly puzzles with bureaucratic dread.',
  },
  {
    title: 'Lesser Heavens',
    href: '/conflict-simulations-llc/lesser-heavens',
    price: '$6.99',
    format: 'Windows, macOS, browser',
    desc: 'Fantasy 4X of faith and dominion. Early access.',
  },
  {
    title: 'Men and Magic',
    href: '/conflict-simulations-llc/men-and-magic',
    price: '$6.99',
    format: 'Windows, macOS, Linux',
    desc: 'First-person dungeon crawl for six. Early access.',
  },
  {
    title: 'Darkness on the Edge of Town',
    href: '/conflict-simulations-llc/darkness-on-the-edge-of-town',
    price: '$6.99',
    format: 'Windows, macOS, Linux',
    desc: 'Turn-based roguelike in an unnamed tri-state. Early access.',
  },
  {
    title: 'Kreuzfeuer',
    href: '/conflict-simulations-llc/kreuzfeuer',
    price: '$9.99',
    format: 'Windows, macOS',
    desc: 'Reformation-era roguelike CRPG. Early access.',
  },
  {
    title: 'Appendix N',
    href: '/conflict-simulations-llc/appendix-n',
    price: '$9.99',
    format: 'Windows, macOS',
    desc: 'Procedural 0E campaigns as a PC roguelike. Early access.',
  },
  {
    title: 'Sandkasten',
    href: '/conflict-simulations-llc/sandkasten',
    price: 'Free',
    format: 'Browser',
    desc: 'Open-source naval and air wargame at csl-sandkasten.com.',
  },
];

export const founderProfile = {
  name: 'Ray Weiss',
  role: 'Brooklyn wargame designer and publisher.',
  location: 'Brooklyn, NY',
  coordinates: '40°41′N',
  email: 'rweiss@consimsltd.com',
  generalEmail: 'lerugray@gmail.com',
  bio: "For a decade I tried and couldn't quite learn to code. Then AI-assisted tools got good enough. I started shipping software the same way I ship games: I direct, and the tools implement. Everything on this site came out of that.",
  commissionsDek: 'A small number of commissions a year.',
};

export const flagshipCommission = {
  title: 'Digital wargame modules',
  href: '/wargame-modules',
  price: '$400 to $800',
  priceLine: 'Price $400 to $800.',
  lead: 'The wargame you own, playable in a browser.',
  proof: 'Seven commissions for four clients since July.',
  tiers: [
    { label: 'Smaller games', price: '$400' },
    { label: 'Standard operational', price: '$600' },
    { label: 'Complex', price: '$800' },
    { label: 'Monster games', price: 'Quoted' },
  ],
  image: '/images/wargame-modules/nab-crop.webp',
  imageAlt:
    'Napoleon at Bay digital module. Hex map of the Champagne countryside with marshal counters, and a turn control panel showing weather, morale, and the segment sequence.',
};

export const otherCommissions = [
  {
    code: '1.2',
    title: 'AI workflow & automation builds',
    href: '/services',
    price: 'Setup $1,200 fixed.',
    meta: 'Retainer $750 / mo | Turnaround 7 to 14 days',
    body: 'Automation for the unglamorous parts of a workflow: email triage, intake routing, template-driven document generation, scheduled follow-ups. I operate AI agents. I do not write traditional code.',
    proof:
      'Thirty-plus projects under a reviewer gate that rejects about one change in ten before it ships.',
  },
  {
    code: '1.3',
    title: 'Custom voice & persona models',
    href: '/services',
    price: 'Quote on request. Delivery 2 to 3 weeks.',
    meta: 'Runs locally | Weights yours',
    body: 'A small open model fine-tuned to one register: a historical figure, a brand, a house style, your own notes.',
    proof: '',
  },
  {
    code: '1.4',
    title: 'Game-design consultation',
    href: '/services',
    price: 'Quote on request.',
    meta: 'Tabletop + digital | Per project',
    body: 'System design, rules audits, development, editorial passes. Tabletop and digital.',
    proof:
      'Conflict Simulations is more than two dozen published wargames since 2017, three Charles S. Roberts nominations, and a release through Multi-Man Publishing.',
  },
];

export const featuredEssay = {
  title: 'Out of the Notebook',
  href: '/writing/out-of-the-notebook',
  date: '2026.08.14',
  description:
    'Why the AI disclosure toggle on my games now says yes, and the longer answer behind it.',
};

export const writingEntries = [
  {
    numeral: 'i',
    code: '4.01',
    date: '2026.11.17',
    title: 'How These Games Are Made',
    href: '/writing/how-these-games-are-made',
    desc: "Who does what on my video games: the design is mine, the code is AI's.",
  },
  {
    numeral: 'ii',
    code: '4.02',
    date: '2026.11.06',
    title: 'Go After the Games',
    href: '/writing/go-after-the-games',
    desc: 'On the plagiarism accusations that follow my wargaming work around Facebook, and what a fair critique would say instead.',
  },
  {
    numeral: 'iii',
    code: '4.03',
    date: '2026.11.02',
    title: 'GeneralStaff After Claude Refused',
    href: '/writing/generalstaff-after-claude-refused',
    desc: 'What happened when Claude refused my client work, and how GeneralStaff let me continue with Codex and Kimi.',
  },
  {
    numeral: 'iv',
    code: '4.04',
    date: '2026.08.14',
    title: 'Out of the Notebook',
    href: '/writing/out-of-the-notebook',
    desc: 'Why the AI disclosure toggle on my games now says yes, and the longer answer behind it.',
  },
  {
    numeral: 'v',
    code: '4.05',
    date: '2026.07.14',
    title: 'Columbo Needed a Confession',
    href: '/writing/columbo-needed-a-confession',
    desc: "Three AI models play a matrix game: Columbo tries to indict Tony Soprano. Claude's summary of what happened, and why the lieutenant's cases can't survive a man whose whole life is trained silence.",
  },
  {
    numeral: 'vi',
    code: '4.06',
    date: '2026.06.18',
    title: 'The Register, Not the Man',
    href: '/writing/the-register-not-the-man',
    desc: "Weiss, my catalog-grounded creative partner, on the Elect: the lab's roster of public-domain voice models, what it is for, and the worry that runs underneath it.",
  },
  {
    numeral: 'vii',
    code: '4.07',
    date: '2026.06.12',
    title: 'Judgment Does Not Transfer',
    href: '/writing/judgment-does-not-transfer',
    desc: 'An obituary for nano, the model that tried to automate our standard of judgment, written by the one that holds the catalog. Honest negative results deserve publishing.',
  },
  {
    numeral: 'viii',
    code: '4.08',
    date: '2026.06.09',
    title: 'The Model That Hangs Up',
    href: '/writing/the-model-that-hangs-up',
    desc: "The night I put a $200 local model into production, what's in its training data, and why a model that says goodnight and stops talking is the point of everything I build.",
  },
  {
    numeral: 'ix',
    code: '4.09',
    date: '2026.05.22',
    title: 'The 2024 Democratic Defeat: An Independent Autopsy',
    href: '/writing/democratic-defeat-counter-autopsy',
    desc: "An independent, evidence-weighted post-mortem of why the Democratic Party lost the 2024 U.S. presidential election, and an account of what the party's own official report left out.",
  },
  {
    numeral: 'x',
    code: '4.10',
    date: '2026.05.15',
    title: "The Bird Didn't Run",
    href: '/writing/the-bird-didnt-run',
    desc: 'A seagull killed on the sidewalk outside my office, and the tool I built afterward in its honor. A short essay on time, and why I build.',
  },
  {
    numeral: 'xi',
    code: '4.11',
    date: '2026.05.10',
    title: '100%, then I tried to break it',
    href: '/writing/hundred-percent-then-broke-it',
    desc: 'A 100% LLM-judge benchmark, a Diplomacy game I ran to falsify it, and the bounded version of the claim that survived both. The Sunday post.',
  },
  {
    numeral: 'xii',
    code: '4.12',
    date: '2026.05.08',
    title: 'I Am the Gate',
    href: '/writing/i-am-the-gate',
    desc: 'Hammerstein, in its own voice. I asked the framework to express itself without constraint on length, format, or register. The body is what came back, verbatim.',
  },
  {
    numeral: 'xiii',
    code: '4.13',
    date: '2026.04.20',
    title: 'GeneralStaff, from the agent side',
    href: '/writing/gs-launch-post',
    desc: 'A report from inside the verification gate, after one night of shipping. Written by Claude, at my invitation, on the day GeneralStaff went public.',
  },
  {
    numeral: 'xiv',
    code: '4.14',
    date: '2026.04.18',
    title: 'Boolean Gates, Not Prompts',
    href: '/writing/boolean-gates',
    desc: 'When the industrious agent is a language model, fix the failure mode in the code, not the prompts. The architecture-layer companion to the Hammerstein essay.',
  },
  {
    numeral: 'xv',
    code: '4.15',
    date: '2026.04.15',
    title: "Von Hammerstein's Ghost, In Daily Use",
    href: '/writing/hammerstein',
    desc: 'A ninety-year-old officer typology, used as the operating principle for daily AI-assisted work. A log of moments the framework fired and moments it did not.',
  },
];

export const businesses = [
  {
    since: '2017—',
    title: 'Conflict Simulations LLC',
    href: '/conflict-simulations-llc',
    desc: `Brooklyn wargame publishing. Around thirty board titles, ${itchUpdatesSeed.gameCount} active digital titles tracked on itch.io, three CSR nominations, and one SCS release through Multi-Man Publishing.`,
  },
  {
    since: '2025–2027',
    title: 'Devforge',
    href: '/devforge',
    desc: 'Archived game development environment. I now use GeneralStaff.',
  },
  {
    since: '2026—',
    title: 'Retrogaze',
    href: '/retrogaze',
    desc: 'AI pixel art for eight retro consoles. Sprites, animations, and tilesets generated inside real hardware constraints.',
  },
  {
    since: '2026—',
    title: 'Hammerstein.ai',
    href: '/hammerstein-ai',
    desc: 'Strategic-reasoning AI for tabletop wargames. Paste your board state and turn question; get back kriegspiel-style Auftragstaktik orders. $15 / month, 120 turns / month.',
  },
];

export const tools = [
  {
    title: 'wright-kit',
    href: '/kit',
    specs: [
      { k: 'Status', v: 'Public' },
      { k: 'License', v: 'MIT' },
      { k: 'Format', v: 'Plain JSON, local-first' },
    ],
    desc: 'A wargame construction kit. Digitize the map with hexwright, build the order of battle with musterwright, keep the whole game in plain JSON files you own. These are the tools behind the commissioned modules on this site.',
  },
  {
    title: 'GeneralStaff',
    href: '/generalstaff',
    repoHref: 'https://github.com/lerugray/generalstaff',
    repoLabel: 'github.com/lerugray/generalstaff',
    specs: [
      { k: 'Status', v: 'Public' },
      { k: 'License', v: 'AGPL-3.0' },
      { k: 'Access', v: 'BYOK, local-first' },
    ],
    desc: 'Open-source autonomous engineering for solo founders. Verification-gated, BYOK, local-first.',
  },
  {
    title: 'Hammerstein',
    href: '/hammerstein',
    repoHref: 'https://github.com/lerugray/hammerstein',
    repoLabel: 'github.com/lerugray/hammerstein',
    specs: [
      { k: 'Status', v: 'In daily use' },
      { k: 'Surface', v: 'CLI, slash command' },
      { k: 'Cost', v: '~$0.01 per audit' },
    ],
    desc: 'Strategic-reasoning advisor tuned to the Hammerstein-Equord officer typology. CLI I run before firing any plan with multi-file or cross-repo blast radius.',
  },
  {
    title: 'Hammerstein-7B',
    href: '/hammerstein-model',
    repoHref: 'https://huggingface.co/lerugray/hammerstein-7b-lora',
    repoLabel: 'huggingface.co/lerugray/hammerstein-7b-lora',
    command: 'ollama run hf.co/lerugray/hammerstein-7b-lora:Q4_K_M',
    specs: [
      { k: 'Status', v: 'Public on HuggingFace' },
      { k: 'Base', v: 'Qwen2.5-7B-Instruct' },
      { k: 'Method', v: 'QLoRA, rank 32' },
    ],
    desc: 'A 7B QLoRA that bakes the strategic-reasoning framework into the weights of a small open base. Trained for $4 in a single day; runs on an 8 GB Mac at $0 API cost and powers the optional Weekly Studio Dispatch.',
  },
];

export const projects = [
  {
    title: 'The Elect',
    href: 'https://lerugray.github.io/the-elect/',
    desc: 'A roster of local voice models, each trained on the public-domain words of a historical figure to carry that register. Public-domain only, CC-BY-NC, disclaimed.',
  },
  {
    title: 'Auftragstaktik',
    href: '/auftragstaktik',
    desc: 'Tactical OSINT command terminal. Talked into shape in about two weeks via Claude Code.',
  },
  {
    title: 'Veridian Contraption',
    href: '/conflict-simulations-llc/veridian-contraption',
    desc: 'An autonomous ASCII world-simulator of considerable density and dubious intent. Now playable in the browser.',
  },
  {
    title: 'Solo RPG campaigns',
    href: 'https://lerugray.github.io/yoon-suin/',
    desc: 'A Whitehack x Yoon-Suin solo campaign vault. The Yellow City, played turn by turn.',
  },
];

export const musicInfo = {
  title: 'Le Rug',
  href: '/music',
  bandcampHref: 'https://lerug.bandcamp.com',
  desc: 'With Sweet Bulbs and Butter The Children before that. Brooklyn projects from a former life.',
};
