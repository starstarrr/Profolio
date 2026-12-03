// Station 2, PetalPal, Monday to Saturday: pick a mood (required), say what happened (optional), plant a flower.
// The mood picks the species; feelings read from the words colour it. The flower is chosen by a port of
// PetalPal's own engine (lib/garden.ts), and each step adds a note on what the app does and the code behind it.
import { moodOf, plantFlower, readFeelings, selectFeelings, type Flower, type Mood } from '../../lib/garden';
import { ACCENT_HEX, effectKind, flowerImg, pretty } from '../../lib/flowers';
import { earn } from './card';
import { esc, reduced, replay, wait } from './util';

type Planted = Flower & { what: string; day: number };
const DAYS = 7;

export function initGarden() {
  const root = document.querySelector<HTMLElement>('[data-garden]');
  if (!root) return;
  const station = root.closest<HTMLElement>('[data-station]')!;
  const form = root.querySelector<HTMLFormElement>('[data-gd-form]')!;
  const dayEl = root.querySelector<HTMLElement>('[data-gd-day]')!;
  const leftEl = root.querySelector<HTMLElement>('[data-gd-left]')!;
  const plantBtn = root.querySelector<HTMLButtonElement>('[data-gd-plant]')!;
  const what = form.querySelector<HTMLTextAreaElement>('textarea[name="what"]')!;
  const readV = root.querySelector<HTMLElement>('[data-gd-read-v]')!;
  const plots = [...root.querySelectorAll<HTMLLIElement>('[data-plot]')];
  const card = root.querySelector<HTMLElement>('[data-gd-card]')!;
  const notes = root.querySelector<HTMLOListElement>('[data-gd-notes]')!;
  const resetBtn = station.querySelector<HTMLButtonElement>('[data-gd-reset]')!;

  // The visitor stands in for the app's user id.
  let userId = 'visitor';
  try { userId = localStorage.getItem('xm-garden-id') || `visitor-${crypto.randomUUID().slice(0, 8)}`; localStorage.setItem('xm-garden-id', userId); } catch {}
  // The week runs Monday to Sunday, as the app's weekly report does (its Mon–Thu / Fri–Sun halves depend on it).
  const start = new Date();
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const dateOf = (i: number) => { const d = new Date(start); d.setDate(d.getDate() + i); return d; };
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const label = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  plots.forEach((p, i) => (p.querySelector('[data-plot-day]')!.textContent = dateOf(i).toLocaleDateString('en-US', { weekday: 'short' })));

  let planted: Planted[] = [];
  let busy = false;
  // Sunday's reflection (scripts/play/petal.ts) is written from these entries.
  const share = () => document.dispatchEvent(new CustomEvent('petalpal:week', { detail: {
    ownerId: userId, days: Array.from({ length: DAYS }, (_, i) => iso(dateOf(i))),
    entries: planted.map((p) => ({ id: `day-${p.day}`, date: p.localDate, mood: p.mood, text: p.what, at: p.day })),
  } }));

  function showDay() {
    const i = planted.length;
    if (i >= DAYS) {
      dayEl.textContent = 'The week is planted';
      leftEl.textContent = 'Turn to Sunday below';
      plantBtn.disabled = true;
      return;
    }
    dayEl.textContent = `Day ${i + 1} · ${label(dateOf(i))}`;
    leftEl.textContent = `${DAYS - i} day${DAYS - i === 1 ? '' : 's'} left this week`;
    plantBtn.disabled = false;
  }

  // ---------- the steps: each lights up and shows what happened to this entry ----------
  const step = (id: string) => notes.querySelector<HTMLElement>(`[data-step="${id}"]`)!;
  function light(id: string, now?: string) {
    const el = step(id);
    if (now !== undefined) el.querySelector<HTMLElement>('[data-now]')!.innerHTML = now;
    if (!el.classList.contains('lit')) { el.classList.add('lit'); replay(el, 'in'); }
    else if (now !== undefined) replay(el.querySelector('[data-now]')!, 'in');
    notes.querySelectorAll('.note2.is-current').forEach((x) => x.classList.remove('is-current'));
    el.classList.add('is-current');
  }

  // What the reader takes from the words, given today's mood: the feelings it keeps, and why any are dropped.
  function reading() {
    const mood = (form.querySelector<HTMLInputElement>('input[name="mood"]:checked')?.value ?? '') as Mood | '';
    const found = readFeelings(what.value);
    const sel = mood ? selectFeelings(mood, found.map((f) => f.label)) : { kept: found.slice(0, 2).map((f) => f.label), all: [] };
    const redundant = sel.all.filter((x) => x.dropped === 'redundant').map((x) => x.label);
    return { mood, found, kept: sel.kept, redundant };
  }
  function showReading() {
    const r = reading();
    if (!what.value.trim()) { readV.innerHTML = '<span class="read__none">Write what happened, or pick an example.</span>'; return r; }
    const chip = (label: string) => {
      const f = r.found.find((x) => x.label === label)!;
      return `<span class="read__f"><b>${label}</b><small>“${esc(f.words.join('”, “'))}”</small></span>`;
    };
    const parts = r.kept.map(chip);
    if (r.redundant.length && r.mood) parts.push(`<span class="read__drop">${r.redundant.join(', ')}: already the mood (${moodOf(r.mood).en}), dropped</span>`);
    readV.innerHTML = parts.length ? parts.join('') : '<span class="read__none">No feeling words found. The model may return none, too: the flower keeps its own colour.</span>';
    return r;
  }
  form.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name === 'mood') {
      const m = moodOf(t.value);
      light('mood', `Today: <b>${m.en}</b>. This picks the species.`);
      showReading();
    }
  });
  what.addEventListener('input', () => showReading());
  what.addEventListener('change', () => {
    const r = showReading();
    if (what.value.trim()) light('feel', r.kept.length ? `Read here: <b>${r.kept.join('</b>, <b>')}</b>` : 'Read here: none.');
  });
  root.querySelectorAll<HTMLButtonElement>('[data-try]').forEach((b) => b.addEventListener('click', () => {
    what.value = b.dataset.try!;
    what.dispatchEvent(new Event('change'));
    if (!form.querySelector('input[name="mood"]:checked')) form.querySelector<HTMLInputElement>('input[name="mood"]')!.focus();
  }));
  // ---------- planting ----------
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy || planted.length >= DAYS) return;
    const data = new FormData(form);
    const mood = data.get('mood') as Mood | null;
    if (!mood) { (form.querySelector('input[name="mood"]') as HTMLInputElement).focus(); return; }
    busy = true;
    const day = planted.length;
    const text = String(data.get('what') || '').trim();
    const read = readFeelings(text).map((f) => f.label);
    // The page is ready for tomorrow straight away; today's flower grows meanwhile.
    form.reset();
    showReading();
    plantBtn.disabled = true;
    const f = await plantFlower({ userId, localDate: iso(dateOf(day)), mood, feelings: read, recent: [...planted].reverse().map((p) => p.name) });
    const flower: Planted = { ...f, what: text, day };
    planted.push(flower);
    await grow(plots[day], flower);
    tell(flower, read);
    showDay();
    share();
    resetBtn.hidden = false;
    earn('petalpal');
    busy = false;
  });

  async function grow(plot: HTMLLIElement, f: Planted) {
    const btn = plot.querySelector<HTMLButtonElement>('.plot__flower')!;
    const m = moodOf(f.mood);
    const accent = f.colorAccent ? ACCENT_HEX[f.colorAccent] : '';
    btn.disabled = false;
    btn.setAttribute('aria-label', `${label(dateOf(f.day))}: ${f.name}, ${f.meaning}. Mood ${m.en}.`);
    btn.className = `plot__flower fx-${effectKind(f.visualEffect)}${f.rarity === 'RARE' ? ' is-rare' : ''}`;
    btn.style.setProperty('--accent', accent || 'transparent');
    btn.innerHTML = `<span class="halo"></span><span class="sprout"></span>${flowerImg(f.speciesCode)}<span class="fx"><i></i><i></i><i></i><i></i><i></i></span>`;
    plot.querySelector('[data-plot-mood]')!.textContent = m.en;
    plot.classList.add('is-planted');
    replay(btn, 'growing');
    await wait(reduced() ? 0 : 1100);
    // On a phone the card would cover the bed; there it opens when the flower is tapped.
    if (matchMedia('(min-width: 760px)').matches) openCard(f, btn);
    else card.hidden = true;
  }

  function tell(f: Planted, read: string[]) {
    const m = moodOf(f.mood);
    light('mood', `${label(dateOf(f.day))}: <b>${m.en}</b>. This picked the species.`);
    light('feel', !f.what ? 'Nothing written, so nothing to read. The flower keeps its own colour.'
      : f.feelings.length ? `Read from “${esc(f.what.length > 48 ? `${f.what.slice(0, 46)}…` : f.what)}”: <b>${f.feelings.join('</b>, <b>')}</b>` : read.length ? 'Read here: only the mood’s own feeling, so none kept.' : 'Read here: no feeling words. The model may return none, too.');
    light('species', `${m.en} grows ${f.pool.join(', ')}.${f.skipped.length ? ` Skipped ${f.skipped.join(', ')}: planted lately.` : ''} Hash <code>${f.generationSeed.slice(0, 8)}…</code> picked <b>${f.name}</b>, ${f.rarity.toLowerCase()}${f.rarity === 'RARE' ? ' (2% of days are luminous)' : ''}.`);
    const dropped = selectFeelings(f.mood, read).all.filter((x) => x.dropped === 'redundant').map((x) => x.label);
    const [first, second] = f.feelings;
    light('accent', (dropped.length ? `<b>${dropped.join(', ')}</b> dropped: it only repeats ${m.en}. ` : '') + (first
      ? `<b>${m.en}</b> → ${f.name}; <b>${first}</b> → ${pretty(f.colorAccent)} colour${second ? `; <b>${second}</b> → ${pretty(f.visualEffect)}` : ` and ${pretty(f.visualEffect)}`}.`
      : `<b>${m.en}</b> → ${f.name}, in its own colour${f.visualEffect ? `, with the ${f.season.toLowerCase()} effect, ${pretty(f.visualEffect)}` : ''}.`));
    light('memory', `${planted.length} day${planted.length === 1 ? '' : 's'} stored this week`);
    const worded = planted.filter((p) => p.what).length;
    light('week', worded >= 3 ? '<a class="ulink" href="#pp-sunday">Sunday’s reflection is ready</a>' : `${worded} of 3 entries with words so far`);
  }
  // ---------- the flower's card ----------
  function openCard(f: Planted, from: HTMLElement) {
    const m = moodOf(f.mood);
    const plot = from.closest<HTMLElement>('.plot')!;
    card.innerHTML = `
      <button class="fcard__x" type="button" aria-label="Close">×</button>
      <p class="fcard__k">${esc(label(dateOf(f.day)))} · ${m.en}</p>
      <p class="fcard__name">${esc(f.name)}</p>
      <p class="fcard__mean">“${esc(f.meaning)}”</p>
      ${f.what ? `<p class="fcard__what">${esc(f.what)}</p>` : ''}
      <dl class="fcard__dl">
        <dt>Mood</dt><dd>${m.en}, picked the species</dd>
        <dt>Feelings</dt><dd>${f.feelings.length ? f.feelings.map(esc).join(', ') : 'none read'}</dd>
        <dt>Colour</dt><dd>${f.colorAccent ? `<i class="sw" style="--c:${ACCENT_HEX[f.colorAccent]}"></i>${pretty(f.colorAccent)}` : 'its own'}</dd>
        <dt>Effect</dt><dd>${pretty(f.visualEffect) || 'none'}</dd>
        <dt>Rarity</dt><dd>${f.rarity.toLowerCase()}${f.rarity === 'RARE' ? ' · luminous' : ''}</dd>
      </dl>`;
    card.hidden = false;
    const g = card.parentElement!.getBoundingClientRect(), p = plot.getBoundingClientRect();
    const left = Math.min(Math.max(p.left - g.left + p.width / 2 - 120, 8), g.width - 248);
    card.style.left = `${left}px`;
    replay(card, 'pop');
    card.querySelector<HTMLButtonElement>('.fcard__x')!.addEventListener('click', () => { card.hidden = true; from.focus(); });
  }
  plots.forEach((p, i) => p.querySelector('.plot__flower')!.addEventListener('click', (e) => {
    const f = planted[i];
    if (f) openCard(f, e.currentTarget as HTMLElement);
  }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !card.hidden) card.hidden = true; });

  resetBtn.addEventListener('click', () => {
    planted = [];
    plots.forEach((p) => {
      p.classList.remove('is-planted');
      const b = p.querySelector<HTMLButtonElement>('.plot__flower')!;
      b.innerHTML = ''; b.className = 'plot__flower'; b.disabled = true;
      p.querySelector('[data-plot-mood]')!.textContent = '';
    });
    card.hidden = true;
    resetBtn.hidden = true;
    notes.querySelectorAll('.note2').forEach((n) => { n.classList.remove('lit', 'is-current'); n.querySelector('[data-now]')!.innerHTML = ''; });
    showDay();
    share();
  });

  showDay();
  setTimeout(share);
}
