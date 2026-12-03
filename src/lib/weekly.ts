// PetalPal's Weekly 2.0 report on its code-only path, the one the app takes when AI is off or the model fails
// (lib/sonnet-weekly.js → renderWeekly2(null, …)), ported from Jastrevia/Petalpal, English only:
//   lib/insight-extract.js   code-rule spans (sentences, plans, questions, self-talk, small good things), sensitive filter
//   lib/insight-compute.js   the candidates, their gates and fact lines, the Mon–Thu / Fri–Sun arc, main-insight priority
//   lib/insight-write.js     the 3-entry gate, template headline / insight / question, the petal card's "why"
//   lib/petal-card-match.js  the card pool per insight type and the owner + week hash
// Only what one week of entries can produce is ported. HIDDEN_LINK and BODY_SIGNAL count "the past five weeks",
// RHYTHM needs four weeks, FIRST_TIME four weeks of history, ECHO a year: a page with one week never reaches them.
import type { Mood } from './garden';
import { CARDS } from './petal-cards';

export type Entry = { id: string; date: string; mood: Mood; text: string; at: number };
export type InsightType = 'SAID_BEFORE' | 'SMALL_GOODS' | 'OPEN_QUESTION' | 'TREND';

const BRIGHT = new Set<Mood>(['SUNNY_BLOOM', 'PEACEFUL_BLOOM', 'HEALING_BLOOM', 'GENTLE_BLOOM']);
const LOW = new Set<Mood>(['QUIET_BLOOM', 'DRIFTING_BLOOM', 'FIRE_BLOOM']);
export const MOOD_EN: Record<Mood, string> = { SUNNY_BLOOM: 'Sunny', GENTLE_BLOOM: 'Gentle', QUIET_BLOOM: 'Quiet', HEALING_BLOOM: 'Healing',
  FIRE_BLOOM: 'Fire', WONDER_BLOOM: 'Wonder', DRIFTING_BLOOM: 'Drifting', PEACEFUL_BLOOM: 'Peaceful' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const insightDay = (date: string) => { const [, m, d] = date.split('-').map(Number); return `${MONTHS[m - 1]} ${d}`; };
const norm = (text: string) => String(text).normalize('NFKC').replace(/\s+/gu, ' ').trim();
const MAX_QUOTE = 180, LATER_EVENTS = 3, GOODS = 2, MAX_GOODS = 6, TREND_EVENTS = 4, HEADLINE_LENGTH = 48;
export const MIN_ENTRIES = 3;

// ---- lib/insight-extract.js, English rules ----
const words = (list: string) => list.split(' ').sort((a, b) => b.length - a.length);
const LEXICON = {
  person: words('mom mum mother dad father grandma grandpa grandmother grandfather brother sister husband wife boyfriend girlfriend partner roommate coworker colleague classmate teacher boss manager friend son daughter kid neighbor neighbour doctor coach'),
  place: words('office school classroom dorm library cafe park hospital gym supermarket subway beach home'),
  activity: words('running run workout yoga swimming swim walk hike exam homework essay study interview work job project meeting coding cooking painting drawing reading writing journal music piano guitar singing travel trip moving coffee garden plants'),
};
const SENSITIVE = /\b(?:suicid\w*|kill(?:ing)? myself|self[- ]?harm\w*|cut(?:ting)? myself|hurt(?:ing)? myself|want(?:ed)? to die|abus\w*|rape[ds]?|raping|sex\w*|assault\w*|molest\w*|hit me|beat me|violen\w*)\b/iu;
const INTENT = /\bI(?:\s+(?:really|still|also|just))?(?:\s+want to|\s+wanna|\s+plan to|(?:\s+am|'m|’m)\s+(?:planning|going) to|\s+decided to|\s+will|'ll|’ll)\s+([^,.;!?]{2,})/iu;
const SELF_TALK = /\b(?:am I (?:too|so|just)|I(?:'m| am) (?:so|too|such an?|always|never)|why am I (?:so|always))\b/iu;
const NEGATIVE = /\b(?:not|no|never|but|tired|sad|angry|hate|worried|anxious|sick|hurt|cry|cried|awful|bad)\b|n['’]t\b/iu;
export const textSensitive = (text: string) => SENSITIVE.test(String(text).normalize('NFKC'));
function sentences(text: string) {
  const out: string[] = [], boundary = /(?<=[。！？；!?;])(?![”」』"])|(?<=[。！？!?][”」』"])|(?<=\.)\s+|\n/gu;
  let start = 0;
  const push = (end: number) => { const body = text.slice(start, end).trim(); if (body) out.push(body); };
  for (const m of text.matchAll(boundary)) { push(m.index!); start = m.index! + m[0].length; }
  push(text.length);
  return out;
}
function lexicon(text: string) {
  const found = (type: keyof typeof LEXICON) => [...new Set(LEXICON[type].filter((w) => new RegExp(`\\b${w}s?\\b`, 'iu').test(text)))];
  return { people: found('person'), places: found('place'), topics: found('activity') };
}
type Spans = { sentences: string[]; intents: { text: string; thing: string }[]; questions: string[]; selfTalk: string[]; goods: string[] };
function spans(text: string, mood: Mood): Spans {
  const view: Spans = { sentences: [], intents: [], questions: [], selfTalk: [], goods: [] };
  if (!text.trim() || textSensitive(text)) return view;
  for (const s of sentences(text)) {
    view.sentences.push(s);
    const question = /[?？]$/u.test(s), quoted = /[“”「」『』"]/u.test(s);
    const intent = !question && s.match(INTENT);
    if (intent) view.intents.push({ text: s, thing: intent[1].trim() });
    if (question && !quoted && !/\basked me\b/iu.test(s) && /\b(?:i|me|my|myself)\b/iu.test(s)) view.questions.push(s);
    if (!quoted && SELF_TALK.test(s)) view.selfTalk.push(s);
    const size = s.split(' ').length;
    if (BRIGHT.has(mood) && !/[?？]/u.test(s) && !quoted && !intent && !NEGATIVE.test(s) && size >= 3 && size <= 20) view.goods.push(s);
  }
  return view;
}

// ---- lib/insight-compute.js ----
const EN_FILLER = new Set(('a an the and or but so to of in on at for with from by as is are was were be been am i me my we our us ' +
  'you your he she him her it its they them their this that these those there here then than just very really also too ' +
  'about into over after before again today yesterday tonight morning afternoon evening night week day time got get went ' +
  'go do did have has had').split(' '));
export function keyPhrase(text: string) {
  const l = lexicon(text);
  const word = l.topics[0] ?? l.places[0] ?? l.people[0];
  if (word) return word;
  return (norm(text).toLowerCase().match(/[a-z]+/gu) || []).filter((w) => w.length >= 4 && !EN_FILLER.has(w)).at(-1) ?? null;
}
const mentions = (text: string, phrase: string) => (/^[a-z]+$/u.test(phrase) ? new RegExp(`\\b${phrase}`, 'u').test(norm(text).toLowerCase()) : norm(text).includes(phrase));
const selfTalkKey = (text: string) => text.match(SELF_TALK)?.[0] ?? null;
type Event = Entry & { spans: Spans };
export function weekArc(points: { date: string; mood: Mood }[], days: string[]) {
  const first = points.filter((p) => days.indexOf(p.date) < 4), second = points.filter((p) => days.indexOf(p.date) >= 4);
  const share = (list: typeof points, group: Set<Mood>) => list.filter((p) => group.has(p.mood)).length / list.length;
  if (first.length && second.length) {
    if (share(first, LOW) > 0.5 && share(second, BRIGHT) > 0.5) return { arc: 'LIFTING', first, second };
    if (share(first, BRIGHT) > 0.5 && share(second, LOW) > 0.5) return { arc: 'SINKING', first, second };
  }
  return { arc: new Set(points.map((p) => p.mood)).size >= 4 ? 'MIXED' : 'STEADY', first, second };
}
const topMood = (list: { mood: Mood }[]) => {
  const counts = new Map<Mood, { count: number; last: number }>();
  list.forEach((e, i) => counts.set(e.mood, { count: (counts.get(e.mood)?.count ?? 0) + 1, last: i }));
  return [...counts].sort((a, b) => b[1].count - a[1].count || b[1].last - a[1].last)[0]?.[0] ?? null;
};
export type Candidate = { type: InsightType; score: number; fact: string | null; keyword?: string | null; thing?: string;
  numbers: number[]; spans: { text: string; date: string }[]; arc?: string; to?: string };
const ORDER: InsightType[] = ['SAID_BEFORE', 'SMALL_GOODS', 'OPEN_QUESTION', 'TREND'];

export function computeInsights(entries: Entry[], days: string[]) {
  // insightEvents: only Events with words count, oldest first; sensitive ones are dropped.
  const events: Event[] = entries.filter((e) => e.text.trim()).map((e) => ({ ...e, spans: spans(e.text, e.mood) }))
    .filter((e) => !textSensitive(e.text)).sort((a, b) => a.at - b.at);
  const fits = (t: string) => [...t].length <= MAX_QUOTE;
  const salience = (list: Event[]) => 0.75 + Math.min(0.75, list.reduce((s, e) => s + Math.min(1, e.text.length / 300), 0) / list.length * 0.75);
  const found: Candidate[] = [];
  const add = (c: Omit<Candidate, 'score'>, list: Event[], strength: number) => found.push({ ...c, score: Math.min(2, strength) * salience(list) });
  // 说过的话: a plan with ≥3 later entries, ≥1 of which writes the same thing.
  const plans = new Map<string, { c: Omit<Candidate, 'score'>; list: Event[]; strength: number }>();
  for (const event of events) for (const intent of event.spans.intents) {
    const keyword = keyPhrase(intent.thing), later = events.filter((o) => o.at > event.at);
    if (!keyword || !fits(intent.text) || later.length < LATER_EVENTS) continue;
    const said = later.filter((o) => mentions(o.text, keyword));
    if (!said.length) continue;
    const fact = `On ${insightDay(event.date)} you wrote: “${intent.text}” You have written ${later.length} entries since, and ${said.length} of them ${said.length === 1 ? 'mentions' : 'mention'} “${keyword}”.`;
    plans.set(keyword, { c: { type: 'SAID_BEFORE', keyword, thing: intent.thing, numbers: [later.length, said.length], fact,
      spans: [{ text: intent.text, date: event.date }] }, list: [event, ...said], strength: (said.length + 1) / 2 });
  }
  for (const { c, list, strength } of plans.values()) add(c, list, strength);
  // 好事清单: ≥2 small good things from this week's bright entries.
  const goods = events.flatMap((e) => e.spans.goods.filter(fits).map((text) => ({ e, text }))).slice(0, MAX_GOODS);
  if (goods.length >= GOODS) add({ type: 'SMALL_GOODS', fact: null, numbers: [], spans: goods.map(({ e, text }) => ({ text, date: e.date })) },
    [...new Map(goods.map(({ e }) => [e.id, e])).values()], goods.length / GOODS);
  // 没回答的问题: a question she asked herself that no later entry writes about again.
  for (const event of events) for (const q of event.spans.questions) {
    const keyword = keyPhrase(q);
    if (selfTalkKey(q) || !fits(q) || (keyword && events.some((o) => o.at > event.at && mentions(o.text, keyword)))) continue;
    add({ type: 'OPEN_QUESTION', fact: null, keyword, numbers: [], spans: [{ text: q, date: event.date }] }, [event], 1);
  }
  // 走向: the Mon–Thu / Fri–Sun rule, with ≥4 entries.
  const { arc, first, second } = weekArc(events, days);
  if (days.length === 7 && events.length >= TREND_EVENTS && (arc === 'LIFTING' || arc === 'SINKING')) {
    const from = MOOD_EN[topMood(first)!], to = MOOD_EN[topMood(second)!];
    add({ type: 'TREND', arc, to, numbers: [], spans: [], fact: `Mon–Thu was mostly ${from}; from Friday, ${to} came up more.` }, events, 1);
  }
  const ranked = found.sort((a, b) => b.score - a.score || ORDER.indexOf(a.type) - ORDER.indexOf(b.type))
    .filter((c, i, list) => c.type !== 'OPEN_QUESTION' || list.slice(0, i).filter((o) => o.type === 'OPEN_QUESTION').length < 2);
  const main = [...ranked].sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type) || b.score - a.score)[0] ?? null;
  const candidates = main ? [main, ...ranked.filter((c) => c !== main)] : [];
  return { current: events.length, candidates };
}

// ---- lib/insight-write.js, code-only render ----
const HEADLINES: Record<InsightType, (c: Candidate) => string> = {
  SAID_BEFORE: (c) => `You said you wanted to ${c.thing}`, SMALL_GOODS: () => 'A week of small good things',
  OPEN_QUESTION: () => 'A question still open', TREND: (c) => `From Friday, more ${c.to}`,
};
const GROWING = "This week's flowers are still growing", PLAIN = 'Your flowers for this week';
const QUESTIONS: Record<InsightType | 'GROWING' | 'DEFAULT', (c: Candidate | null) => string> = {
  SAID_BEFORE: (c) => (c?.keyword ? `What does “${c.keyword}” look like to you now?` : 'What does it look like to you now?'),
  SMALL_GOODS: () => 'Which of these small things would you like to meet again?', OPEN_QUESTION: () => 'How would you answer that question now?',
  TREND: () => 'From those last days of the week, which moment stays with you?',
  GROWING: () => 'Which moment this week would you like to keep?', DEFAULT: () => 'What would you like to notice next week?',
};
export const TYPE_LABEL: Record<InsightType, string> = { SAID_BEFORE: 'Something you said', SMALL_GOODS: 'Small good things', OPEN_QUESTION: 'A question still open', TREND: 'How the week turned' };
export const TYPE_ART: Record<InsightType, string> = { SAID_BEFORE: 'said-before', SMALL_GOODS: 'small-goods', OPEN_QUESTION: 'open-question', TREND: 'trend' };
const bare = (t: string) => String(t).replace(/[。！.!…，,；;\s]+$/u, '');
// lib/petal-card-match.js: the card follows the main insight's type; with no insight it follows the week's moods
// (lifting / sinking / mixed pools, or a steady week's most chosen mood). The owner + week hash breaks ties.
const POOLS: Record<string, string[]> = { SAID_BEFORE: ['major-07', 'wands-03'], SMALL_GOODS: ['cups-03', 'major-19'], OPEN_QUESTION: ['major-09', 'major-02'],
  TREND_LIFTING: ['major-17', 'major-20'], TREND_SINKING: ['swords-04', 'major-09', 'major-08'] };
const ARC_CARDS: Record<string, string[]> = { LIFTING: ['major-17', 'swords-06', 'major-14', 'major-20'],
  SINKING: ['swords-04', 'major-09', 'major-08'], MIXED: ['major-14', 'major-10', 'pentacles-02'] };
const CARD_MIN_EVENTS = 3;
const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
const topCount = (list: { mood: Mood }[]) => {
  const counts = new Map<Mood, { count: number; last: number }>();
  list.forEach((e, i) => counts.set(e.mood, { count: (counts.get(e.mood)?.count ?? 0) + 1, last: i }));
  const [mood, { count }] = [...counts].sort((a, b) => b[1].count - a[1].count || b[1].last - a[1].last)[0];
  return { mood, count };
};
// lib/weekly-short.js petalCardFact: the mood line a card carries when no insight gives it a "why".
function moodMatch(points: { date: string; mood: Mood }[], days: string[]) {
  if (days.length !== 7 || points.length < CARD_MIN_EVENTS) return null;
  const dominant = topCount(points), { arc, second } = weekArc(points, days), distinct = new Set(points.map((p) => p.mood)).size;
  const pool = arc === 'STEADY' ? Object.keys(CARDS).filter((id) => CARDS[id].moods.includes(dominant.mood)) : ARC_CARDS[arc];
  const toward = arc === 'LIFTING' ? BRIGHT : arc === 'SINKING' ? LOW : null;
  const shifted = toward ? second.filter((p) => toward.has(p.mood)) : [];
  const shift = shifted.length ? topCount(shifted) : null, dom = MOOD_EN[dominant.mood];
  let fact: string;
  if (dominant.count === 1) fact = `You chose ${distinct} different moods this week, each once.`;
  else if (arc === 'MIXED') fact = `You chose ${distinct} different moods this week, ${dom} most often (${times(dominant.count)}).`;
  else {
    const base = `You chose ${dom} ${times(dominant.count)} this week`;
    fact = !shift ? `${base}.` : shift.mood === dominant.mood ? `${base}, ${shift.count === dominant.count ? 'all on Fri–Sun' : `${times(shift.count)} on Fri–Sun`}.`
      : `${base}; Fri–Sun had ${MOOD_EN[shift.mood]} ${times(shift.count)}.`;
  }
  return { pool, fact };
}
async function stableFraction(seed: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(seed));
  const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 12);
  return Number.parseInt(hex, 16) / 0xffffffffffff;
}
export type Report = {
  locked: boolean; current: number; headline: string; question: string; unlock?: string;
  insight?: { type: InsightType; text: string; quote?: { text: string; date: string }; items: string[] };
  // `reason` when the card follows the insight, otherwise `fact` (the moods line), as ShortWeeklyReport.tsx shows them.
  card?: { id: string; name: string; line: string; reason?: string; fact?: string };
  // The mood curve: one point per entry with its mood, words or not (weekly-short.js weeklyMoodCurve).
  moods: Record<Mood, number> | null;
};
export async function weeklyReport({ ownerId, entries, days }: { ownerId: string; entries: Entry[]; days: string[] }): Promise<Report> {
  const points = entries.filter((e) => days.includes(e.date)).sort((a, b) => a.at - b.at);
  const moods = points.length ? Object.fromEntries(Object.keys(MOOD_EN).map((m) => [m, 0])) as Record<Mood, number> : null;
  points.forEach((e) => moods![e.mood]++);
  const match = moodMatch(points, days);
  const hash = await stableFraction(`petal-card:v1:${ownerId}:${days[0]}`);
  const pickFrom = (pool: string[]) => pool[Math.floor(hash * pool.length) % pool.length];
  const { current, candidates: found } = computeInsights(entries, days);
  // insight-write.js: no candidates below 3 entries with words.
  const candidates = current >= MIN_ENTRIES ? found : [];
  const shown = candidates.find((c) => c.type === 'TREND') ?? candidates[0] ?? null;
  const headline = (() => { const t = shown ? HEADLINES[shown.type](shown) : GROWING; return [...t].length <= HEADLINE_LENGTH && !/undefined|null/u.test(t) ? t : PLAIN; })();
  const question = QUESTIONS[shown?.type ?? (current < MIN_ENTRIES ? 'GROWING' : 'DEFAULT')](shown);
  if (!shown) {
    const id = match?.pool.length ? pickFrom(match.pool) : null;
    return { locked: current < MIN_ENTRIES, current, headline, question, moods,
      card: id ? { id, name: CARDS[id].name, line: CARDS[id].line, fact: match!.fact } : undefined,
      unlock: current < MIN_ENTRIES ? "Write 3 entries in a week to see that week's reflection." : undefined };
  }
  const items = shown.type === 'SMALL_GOODS' ? shown.spans.slice(0, 3).map((s) => s.text) : [];
  const text = shown.fact ?? (shown.type === 'SMALL_GOODS' ? 'Small things you noted this week:' : 'This week you asked yourself:');
  const quote = ['SAID_BEFORE', 'OPEN_QUESTION'].includes(shown.type) ? shown.spans[0] : undefined;
  const reason = shown.type === 'SAID_BEFORE' ? `You wrote “${bare(shown.spans[0].text)}” and came back to it ${shown.numbers[1]} more ${shown.numbers[1] === 1 ? 'time' : 'times'}.`
    : shown.type === 'SMALL_GOODS' ? `This week you noted ${items.slice(0, 2).map((t) => `“${bare(t)}”`).join(' and ')}.`
    : shown.type === 'OPEN_QUESTION' ? `You asked yourself: “${shown.spans[0].text}”` : shown.fact!;
  const id = pickFrom(POOLS[shown.type === 'TREND' ? `TREND_${shown.arc}` : shown.type]);
  return { locked: false, current, headline, question, moods, insight: { type: shown.type, text, quote, items },
    card: match ? { id, name: CARDS[id].name, line: CARDS[id].line, reason } : undefined };
}
