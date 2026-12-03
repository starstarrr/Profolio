// Station 2, PetalPal, Sunday: the week's reflection, written from the visitor's own planted entries by a port of
// PetalPal's code-only Weekly 2.0 path (lib/weekly.ts). Under 3 entries with words it says the flowers are still
// growing, as the app does; from 3 it shows the headline, the moods chart, one finding, a petal card and a question.
import { MOOD_EN, insightDay, MIN_ENTRIES, TYPE_ART, TYPE_LABEL, weeklyReport, type Entry, type Report } from '../../lib/weekly';
import type { Mood } from '../../lib/garden';
import { esc, replay } from './util';

export type WeekDetail = { ownerId: string; days: string[]; entries: Entry[] };
const ORDER: Mood[] = ['SUNNY_BLOOM', 'GENTLE_BLOOM', 'QUIET_BLOOM', 'HEALING_BLOOM', 'FIRE_BLOOM', 'WONDER_BLOOM', 'DRIFTING_BLOOM', 'PEACEFUL_BLOOM'];
const PETAL: Record<Mood, string> = { SUNNY_BLOOM: 'sunny', GENTLE_BLOOM: 'gentle', QUIET_BLOOM: 'quiet', HEALING_BLOOM: 'healing',
  FIRE_BLOOM: 'fire', WONDER_BLOOM: 'wonder', DRIFTING_BLOOM: 'drifting', PEACEFUL_BLOOM: 'peaceful' };

// MoodPetalChart (mobile WeeklyBloom.tsx): 8 axes clockwise from the top in the app's mood order; a painted petal grows with
// how often its mood was chosen; every axis is labelled with the mood's name and count.
function chart(moods: Record<Mood, number>) {
  const box = 150, c = box / 2, longest = box * 0.27, shortest = box * 0.1, most = Math.max(1, ...Object.values(moods));
  const label = `Moods this week: ${ORDER.map((m) => `${MOOD_EN[m]} ${moods[m]}`).join(', ')}`;
  const parts = ORDER.map((m, i) => {
    const n = moods[m], a = i * 45, r = (a * Math.PI) / 180, len = n ? shortest + ((longest - shortest) * n) / most : 0, w = len * 0.5;
    // Top and bottom labels are centred on their axis; the others start at the axis end and run outward, so a long
    // name never covers its petal or the label above it.
    const out = longest + 14, s = Math.sin(r), lx = c + s * out, ly = c - Math.cos(r) * out;
    const side = Math.abs(s) < 0.1 ? 'center' : s > 0 ? 'left' : 'right', left = side === 'center' ? lx - 34 : side === 'left' ? lx - 4 : lx - 64;
    return `<i class="pc__axis" style="left:${c}px;top:${c - longest}px;height:${longest}px;rotate:${a}deg"></i>` +
      (n ? `<img class="pc__petal" src="/petalpal/weekly/petals/${PETAL[m]}.webp" alt="" style="left:${(c - w / 2).toFixed(1)}px;top:${(c - len).toFixed(1)}px;width:${w.toFixed(1)}px;height:${len.toFixed(1)}px;rotate:${a}deg" />` : '') +
      `<span class="pc__label${n ? '' : ' is-zero'}" style="left:${left.toFixed(1)}px;top:${(ly - 8).toFixed(1)}px;text-align:${side}">${MOOD_EN[m]} ${n}</span>`;
  }).join('');
  return `<div class="pc" role="img" aria-label="${label}" style="width:${box}px;height:${box}px"><i class="pc__ring" style="left:${c - longest}px;top:${c - longest}px;width:${longest * 2}px;height:${longest * 2}px"></i>${parts}</div>`;
}
const question = (q: string) => `<p class="sun__q"><img src="/petalpal/weekly/question.webp" alt="" width="34" height="36" /><span>${esc(q)}</span></p>`;

// The app's order: headline, main insight, the moods (curve), the unlock line, the petal card, the question.
// A week below 3 entries with words still shows its moods and, from 3 moods, a card matched to them.
function render(r: Report) {
  const moods = r.moods ? `<div class="sun__chart"><p class="sun__lab">Moods this week</p>${chart(r.moods)}</div>` : '';
  const card = r.card ? `<div class="sun__card"><img src="/petalpal/cards/${r.card.id}.webp" alt="" width="64" height="96" loading="lazy" />
      <div><p class="sun__cardk">Petal card · ${esc(r.card.name)}</p><p class="sun__cardl">${esc(r.card.line)}</p></div>
      <p class="sun__why">${esc(r.card.reason ?? r.card.fact ?? '')}</p></div>
    <p class="sun__disc">Petal cards are for reflection only. They don’t predict anything and aren’t a substitute for professional support.</p>` : '';
  const head = `<p class="sun__h">${esc(r.headline)}</p>`;
  // Three column groups. In the small card they read as one column (display: contents) in the app's order, the card
  // before the question; opened across the row they sit side by side: the week, the finding and its question, the card.
  const cols = (...groups: string[]) => groups.map((g) => `<div class="sun__col">${g}</div>`).join('');
  if (!r.insight) {
    const dots = Array.from({ length: MIN_ENTRIES }, (_, i) => `<i class="${i < r.current ? 'on' : ''}"></i>`).join('');
    const unlock = r.unlock ? `<p class="sun__unlock">${esc(r.unlock)}</p><p class="sun__count"><span class="sun__dots">${dots}</span>${Math.min(r.current, MIN_ENTRIES)} of ${MIN_ENTRIES} entries with words</p>` : '';
    return unlock ? cols(head + moods, unlock + question(r.question), card) : cols(head + moods, card, question(r.question));
  }
  const ins = r.insight;
  const quote = ins.quote ? `<p class="sun__slip">${esc(ins.quote.text)}<small>${insightDay(ins.quote.date)}</small></p>` : '';
  const items = ins.items.length ? `<ul class="sun__items">${ins.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
  return cols(head + moods,
    `<div class="sun__ins">${ins.type === 'SAID_BEFORE' ? '' /* the card's own seal is this art */ : `<img class="sun__art" src="/petalpal/weekly/${TYPE_ART[ins.type]}.webp" alt="" loading="lazy" />`}
      <p class="sun__lab">${TYPE_LABEL[ins.type]}</p><p class="sun__text">${esc(ins.text)}</p></div>${quote}${items}${question(r.question)}`,
    card);
}

const motion = () => document.documentElement.classList.contains('motion');
const seen = (r: DOMRect) => r.width > 0 && r.top >= 0 && r.bottom <= innerHeight;

function label(deck: HTMLElement, r: Report) {
  const now = deck.querySelector<HTMLElement>('[data-pdeck-now]')!;
  const text = r.card ? `This week: ${r.card.name}, matched to ${r.card.reason ? 'the week’s finding' : 'your moods'}.` : 'Plant 3 days to get this week’s card.';
  if (now.textContent !== text) { now.textContent = text; replay(now, 'in'); }
  deck.classList.toggle('is-dealt', !!r.card);
}

// Dealing a new card: once the deck is on screen, its top card lifts off, the deck goes, Sunday opens across the
// row and the card turns over on its way into its place. Returns false while the deck is still off screen.
// On a phone, where the row is one column and nothing is left empty, the card is simply there.
const narrow = () => matchMedia('(max-width: 759px)').matches;
function deal(week: HTMLElement, sun: HTMLElement) {
  const top = week.querySelector<HTMLImageElement>('.pdeck__back:last-child'), face = () => sun.querySelector<HTMLImageElement>('.sun__card img');
  if (!top || !face()) { open(week); return true; }
  const from = top.getBoundingClientRect();
  if (!seen(from)) return false;
  const tilt = Number.parseFloat(getComputedStyle(top).rotate) || 0, w = top.offsetWidth, src = top.currentSrc || top.src;
  // Page coordinates, taken before the deck goes: the layout changes under the flight, and the visitor may scroll.
  const start = new DOMRect(from.left + scrollX, from.top + scrollY, from.width, from.height);
  week.classList.add('is-dealt');
  void flight(src, w, tilt, face()!, start); // measures its landing place synchronously, before Sunday's opening scale
  replay(sun, 'opening');
  return true;
}
const open = (week: HTMLElement) => week.classList.add('is-dealt');
async function flight(src: string, w: number, tilt: number, face: HTMLImageElement, from: DOMRect) {
  const b = face.getBoundingClientRect(), to = new DOMRect(b.left + scrollX, b.top + scrollY, b.width, b.height);
  const img = Object.assign(document.createElement('img'), { src, alt: '', className: 'pdeck-fly' });
  Object.assign(img.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px` });
  const centre = (r: DOMRect) => [r.left + r.width / 2, r.top + r.height / 2];
  const [fx, fy] = centre(from), [tx, ty] = centre(to), dx = fx - tx, dy = fy - ty, s = w / face.offsetWidth;
  face.style.visibility = 'hidden';
  document.body.append(img);
  const at = (x: number, y: number, k: number, turn: number, tilt: number) =>
    `perspective(700px) translate(${x}px, ${y}px) scale(${k}) rotateY(${turn}deg) rotate(${tilt}deg)`;
  const mid = at(dx / 2, dy / 2 - 40, (1 + s) / 2, 90, -6);
  try {
    await img.animate([{ transform: at(dx, dy, s, 0, tilt) }, { transform: mid }], { duration: 320, easing: 'cubic-bezier(0.4, 0, 1, 1)' }).finished;
    img.src = face.currentSrc || face.src;
    await img.animate([{ transform: mid }, { transform: at(0, 0, 1, 0, -1) }], { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }).finished;
  } finally { img.remove(); face.style.visibility = ''; }
}

export function initPetal() {
  const card = document.querySelector<HTMLElement>('[data-sun]');
  if (!card) return;
  const body = card.querySelector<HTMLElement>('[data-sun-body]')!;
  const range = card.querySelector<HTMLElement>('[data-sun-range]')!;
  const week = document.querySelector<HTMLElement>('[data-week]');
  const deck = document.querySelector<HTMLElement>('[data-pdeck]');
  let wasUnlocked = false;
  let seq = 0;
  // `dealt` is the card already in the Sunday card; `pending` a new one still waiting in the deck.
  let dealt: string | null | undefined;
  let pending = false;
  const check = () => { if (pending && week) pending = !deal(week, card); };
  addEventListener('scroll', check, { passive: true });
  addEventListener('resize', check, { passive: true });
  document.addEventListener('petalpal:week', async (e) => {
    const { ownerId, days, entries } = (e as CustomEvent<WeekDetail>).detail;
    const n = ++seq;
    const r = await weeklyReport({ ownerId, entries, days });
    if (n !== seq) return;
    range.textContent = `${insightDay(days[0])} – ${insightDay(days[6])}`;
    body.innerHTML = render(r);
    const unlocked = !!r.insight;
    card.classList.toggle('is-locked', !unlocked);
    if (unlocked && !wasUnlocked) replay(card, 'unseal');
    else if (entries.length) replay(body, 'tick');
    wasUnlocked = unlocked;
    if (!deck || !week) return;
    label(deck, r);
    const id = r.card?.id ?? null;
    if (!id) week.classList.remove('is-dealt');
    // A first card waits in the deck (its place in Sunday stays empty) until the visitor can watch it dealt. On load,
    // without motion, or when Sunday is already open, it is simply there.
    pending = !!id && motion() && !narrow() && !week.classList.contains('is-dealt') && (pending || (dealt !== undefined && !dealt));
    if (id && !pending) open(week);
    if (pending) { card.querySelector<HTMLElement>('.sun__card img')!.style.visibility = 'hidden'; requestAnimationFrame(check); }
    dealt = id;
  });
}
