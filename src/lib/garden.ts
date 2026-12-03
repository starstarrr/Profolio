// PetalPal's flower choice, ported from Jastrevia/Petalpal:
//   lib/flower-variant-config.js  (moods, species pools, feelings, colour and effect modifiers)
//   lib/flower-engine.js          (generateFlowerMetadata: species, rarity, season, variant)
//   lib/secondary-emotion-selector.js (selectFlowerSecondaryEmotions with the "llm" policy)
//   data/flowerDB.js              (species names and meanings)
// Same inputs give the same flower as the app. Checked against the original in .shots/garden.test.mjs.

export const SRC = 'https://github.com/Jastrevia/Petalpal/blob/main/';

export type Mood = 'SUNNY_BLOOM' | 'GENTLE_BLOOM' | 'QUIET_BLOOM' | 'HEALING_BLOOM' | 'FIRE_BLOOM' | 'WONDER_BLOOM' | 'DRIFTING_BLOOM' | 'PEACEFUL_BLOOM';

// Names as the Events screen shows them (mobile/src/services/reflections.ts, EventsPanel.tsx).
export const MOODS: { id: Mood; en: string; zh: string; pool: string[]; redundant: string[] }[] = [
  { id: 'SUNNY_BLOOM', en: 'Sunny', zh: '开心', pool: ['SUNFLOWER', 'GERBERA_DAISY', 'COREOPSIS', 'DAISY'], redundant: ['joy'] },
  { id: 'GENTLE_BLOOM', en: 'Gentle', zh: '温柔', pool: ['HYDRANGEA'], redundant: ['caring'] },
  { id: 'QUIET_BLOOM', en: 'Quiet', zh: '低落', pool: ['BLUEBELL', 'ANEMONE', 'HEATHER'], redundant: ['sadness'] },
  { id: 'HEALING_BLOOM', en: 'Healing', zh: '治愈', pool: ['CHAMOMILE', 'SNOWDROP'], redundant: [] },
  { id: 'FIRE_BLOOM', en: 'Fire', zh: '愤怒', pool: ['POPPY', 'PETUNIA', 'GENTIAN'], redundant: ['anger'] },
  { id: 'WONDER_BLOOM', en: 'Wonder', zh: '好奇', pool: ['TULIP', 'BIRD_OF_PARADISE', 'YELLOW_DAFFODIL', 'WHITE_ROSE'], redundant: ['curiosity'] },
  { id: 'DRIFTING_BLOOM', en: 'Drifting', zh: '迷茫', pool: ['DANDELION', 'ASTER', 'YELLOW_RAPESEED_FLOWER'], redundant: ['confusion'] },
  { id: 'PEACEFUL_BLOOM', en: 'Peaceful', zh: '平静', pool: ['LAVENDER', 'CHINESE_VIOLET_CRESS', 'OLIVE'], redundant: [] },
];
export const moodOf = (id: string) => MOODS.find((m) => m.id === id)!;

// data/flowerDB.js, canonical list.
export const SPECIES: Record<string, { name: string; meaning: string }> = {
  SUNFLOWER: { name: 'Sunflower', meaning: 'Happiness' },
  GERBERA_DAISY: { name: 'Gerbera Daisy', meaning: 'Cheerfulness' },
  COREOPSIS: { name: 'Coreopsis', meaning: 'Bright days' },
  DAISY: { name: 'Daisy', meaning: 'Simple joy' },
  HYDRANGEA: { name: 'Hydrangea', meaning: 'Heartfelt thanks' },
  BLUEBELL: { name: 'Bluebell', meaning: 'Gentle solitude' },
  ANEMONE: { name: 'Anemone', meaning: 'Quiet longing' },
  HEATHER: { name: 'Heather', meaning: 'Holding on' },
  CHAMOMILE: { name: 'Chamomile', meaning: 'Strength in hard times' },
  SNOWDROP: { name: 'Snowdrop', meaning: 'Hope' },
  POPPY: { name: 'Poppy', meaning: 'Burning heart' },
  PETUNIA: { name: 'Petunia', meaning: 'Restless energy' },
  GENTIAN: { name: 'Gentian', meaning: 'Standing firm' },
  TULIP: { name: 'Tulip', meaning: 'Fresh wonder' },
  BIRD_OF_PARADISE: { name: 'Bird of Paradise', meaning: 'Wonder' },
  YELLOW_DAFFODIL: { name: 'Yellow Daffodil', meaning: 'New beginnings' },
  WHITE_ROSE: { name: 'White Rose', meaning: 'An open heart' },
  DANDELION: { name: 'Dandelion', meaning: 'Wishes on the wind' },
  ASTER: { name: 'Aster', meaning: 'Patience' },
  YELLOW_RAPESEED_FLOWER: { name: 'Yellow Rapeseed Flower', meaning: 'Gentle drift' },
  LAVENDER: { name: 'Lavender', meaning: 'Serenity' },
  CHINESE_VIOLET_CRESS: { name: 'Chinese Violet Cress', meaning: 'Quiet companionship' },
  OLIVE: { name: 'Olive', meaning: 'Peace' },
};

// SECONDARY_EMOTION_LABELS minus EXCLUDED_SECONDARY_EMOTIONS (neutral, approval, disapproval), with
// SECONDARY_FLOWER_MODIFIERS. Chinese names from mobile/src/services/treehouseCopy.ts.
export const FEELINGS: { id: string; zh: string; color: string; effect: string }[] = [
  { id: 'admiration', zh: '欣赏', color: 'PEARL_GOLD', effect: 'SOFT_SHIMMER' },
  { id: 'amusement', zh: '开怀', color: 'BRIGHT_CORAL', effect: 'PLAYFUL_SPARKLE' },
  { id: 'anger', zh: '生气', color: 'EMBER_RED', effect: 'HEAT_SPARK' },
  { id: 'annoyance', zh: '烦躁', color: 'SHARP_ORANGE', effect: 'SUBTLE_FLICKER' },
  { id: 'caring', zh: '关爱', color: 'WARM_CREAM', effect: 'GENTLE_GLOW' },
  { id: 'confusion', zh: '困惑', color: 'MIXED_VIOLET', effect: 'DRIFTING_MOTES' },
  { id: 'curiosity', zh: '好奇', color: 'IRIDESCENT_BLUE', effect: 'ORBITING_MOTES' },
  { id: 'disappointment', zh: '失望', color: 'MUTED_BLUE', effect: 'SOFT_RAIN' },
  { id: 'disgust', zh: '反感', color: 'COOL_GREEN', effect: 'SUBTLE_SPORES' },
  { id: 'excitement', zh: '兴奋', color: 'VIVID_GOLD', effect: 'BURST_SPARKLE' },
  { id: 'fear', zh: '害怕', color: 'COOL_DARK_EDGE', effect: 'SUBTLE_MIST' },
  { id: 'gratitude', zh: '感激', color: 'WARM_GOLD', effect: 'SOFT_SPARKLE' },
  { id: 'joy', zh: '快乐', color: 'SUNLIT_YELLOW', effect: 'SUNLIGHT' },
  { id: 'love', zh: '爱', color: 'SOFT_PINK', effect: 'GENTLE_GLOW' },
  { id: 'optimism', zh: '乐观', color: 'DAWN_GOLD', effect: 'RISING_LIGHT' },
  { id: 'remorse', zh: '懊悔', color: 'SILVER_BLUE', effect: 'DEW_SHIMMER' },
  { id: 'sadness', zh: '难过', color: 'COOL_BLUE', effect: 'SOFT_RAIN' },
  { id: 'surprise', zh: '惊讶', color: 'CONTRAST_POP', effect: 'FLASH_SPARKLE' },
];
const feelingOf = (id: string) => FEELINGS.find((f) => f.id === id);

async function sha256hex(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function stableFraction(seed: string, namespace: string) {
  const hex = (await sha256hex(`${namespace}:${seed}`)).slice(0, 12);
  return Number.parseInt(hex, 16) / 0xffffffffffff;
}
export function seasonForLocalDate(localDate: string) {
  const month = Number(localDate.slice(5, 7));
  if ([3, 4, 5].includes(month)) return 'SPRING';
  if ([6, 7, 8].includes(month)) return 'SUMMER';
  if ([9, 10, 11].includes(month)) return 'AUTUMN';
  return 'WINTER';
}

/** selectFlowerSecondaryEmotions, "llm" policy: keep the model's order, drop invalid, redundant and duplicate labels, at most two. */
export function selectFeelings(mood: Mood, candidates: string[]) {
  const redundant = new Set(moodOf(mood).redundant);
  const out: { label: string; dropped?: 'redundant' | 'invalid' }[] = [];
  const kept: string[] = [];
  for (const raw of candidates) {
    const label = String(raw || '').trim().toLowerCase();
    if (!feelingOf(label)) { out.push({ label, dropped: 'invalid' }); continue; }
    if (redundant.has(label)) { out.push({ label, dropped: 'redundant' }); continue; }
    if (kept.includes(label) || kept.length >= 2) continue;
    kept.push(label);
    out.push({ label });
  }
  return { kept, all: out };
}

export type Flower = {
  speciesCode: string; name: string; meaning: string; mood: Mood; localDate: string;
  rarity: 'RARE' | 'UNCOMMON' | 'COMMON'; season: string; variant: string;
  colorAccent: string | null; visualEffect: string | null; feelings: string[];
  generationSeed: string; speciesRoll: number; pool: string[]; skipped: string[];
};

/** generateFlowerMetadata for one Event. recent: species names planted most recently first. */
export async function plantFlower({ userId, localDate, mood, feelings = [], recent = [] }:
  { userId: string; localDate: string; mood: Mood; feelings?: string[]; recent?: string[] }): Promise<Flower> {
  const m = moodOf(mood);
  const options = m.pool.map((code) => ({ code, ...SPECIES[code] }));
  const generationSeed = await sha256hex(`${userId}:${localDate}:${mood}:none`);
  // selectCandidate: skip the species planted most recently (up to pool size - 1 of them).
  const recentSet = new Set(recent.slice(0, Math.max(0, options.length - 1)));
  const fresh = options.filter((o) => !recentSet.has(o.name));
  const pool = fresh.length ? fresh : options;
  const speciesRoll = await stableFraction(generationSeed, 'species');
  const selected = pool[Math.floor(speciesRoll * pool.length)];
  // selectRarity with no intensity.
  const roll = await stableFraction(generationSeed, 'rarity');
  const rarity = roll < 0.02 ? 'RARE' : roll < 0.17 ? 'UNCOMMON' : 'COMMON';
  const season = seasonForLocalDate(localDate);
  const variant = rarity === 'RARE' ? 'luminous' : season.toLowerCase();
  const { kept } = selectFeelings(mood, feelings);
  const first = kept[0] ? feelingOf(kept[0]) : undefined, second = kept[1] ? feelingOf(kept[1]) : undefined;
  const fallback = rarity === 'RARE' ? 'PRISM_SPARKLE' : season === 'SPRING' ? 'PETAL_DRIFT' : season === 'WINTER' ? 'SOFT_GLOW' : null;
  return {
    speciesCode: selected.code, name: selected.name, meaning: selected.meaning, mood, localDate,
    rarity, season, variant,
    colorAccent: first?.color || second?.color || null,
    visualEffect: second?.effect || first?.effect || fallback,
    feelings: kept, generationSeed, speciesRoll, pool: options.map((o) => o.name),
    skipped: options.filter((o) => recentSet.has(o.name)).map((o) => o.name),
  };
}
// A stand-in for the model that reads the Event. In the app, Claude Haiku (lib/haiku-event-emotion.js) is told to
// return up to two of the 18 feelings the author explicitly expresses, strongest first, and to abstain when the
// text is neutral or unclear. A static page can't call it, so this word list does the same job in miniature:
// it only knows a few explicit words per feeling, and ranks by how often they appear, then by which came first.
const CUES: Record<string, RegExp> = {
  admiration: /\b(admir\w*|impress\w*|inspir\w*|look up to)\b/giu,
  amusement: /\b(laugh\w*|funny|hilarious|lol|giggl\w*|joke\w*)\b/giu,
  anger: /\b(angry|furious|mad at|rage\w*|livid)\b/giu,
  annoyance: /\b(annoy\w*|irritat\w*|frustrat\w*|fed up|ugh)\b/giu,
  caring: /\b(took care|take care|look(?:ed)? after|comfort\w*|checked on)\b/giu,
  confusion: /\b(confus\w*|unsure|puzzl\w*|no idea|don['’]?t know what)\b/giu,
  curiosity: /\b(curious|fascinat\w*|want(?:ed)? to learn|wonder(?:ed|ing)? (?:how|why|what|if))\b/giu,
  disappointment: /\b(disappoint\w*|let down|bummed)\b/giu,
  disgust: /\b(disgust\w*|gross|revolting)\b/giu,
  excitement: /\b(excit\w*|thrilled|can['’]?t wait|pumped)\b/giu,
  fear: /\b(scared|afraid|terrified|nervous|anxious|panick?\w*|dread\w*)\b/giu,
  gratitude: /\b(thank\w*|grateful|gratitude|appreciat\w*)\b/giu,
  joy: /\b(happy|joy\w*|glad|delight\w*)\b/giu,
  love: /\b(love[ds]?|loving|adore\w*)\b/giu,
  optimism: /\b(hope\w*|optimis\w*|looking forward)\b/giu,
  remorse: /\b(sorry|regret\w*|guilty|my fault|apologi\w*)\b/giu,
  sadness: /\b(sad|sadly|cried|crying|lonely|heartbroken|miss(?:ed)? (?:her|him|them|home|you))\b/giu,
  surprise: /\b(surpris\w*|unexpected\w*|shocked|didn['’]?t expect|out of nowhere)\b/giu,
};
/** Feelings the words express, strongest first (before the mood's redundant feeling and the cap of two are applied). */
export function readFeelings(text: string) {
  const hits = Object.entries(CUES).map(([label, re]) => {
    const found = [...String(text).matchAll(re)];
    return { label, n: found.length, at: found[0]?.index ?? Infinity, words: found.map((m) => m[0].toLowerCase()) };
  }).filter((h) => h.n > 0);
  hits.sort((a, b) => b.n - a.n || a.at - b.at);
  return hits.map(({ label, words }) => ({ label, words: [...new Set(words)] }));
}
