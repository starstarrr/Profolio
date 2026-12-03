// Station 1, BeagleDocs. Beat 1: clip the professor's email to the scholarship guide; the planner port
// (lib/plan.ts) plans the chain and the blocks land on the track, past the closing flag.
// Beat 2: try to sneak a deadline in; the evidence port (lib/evidence.ts) refuses anything it can't find.
import { EvidenceIndex } from '../../lib/evidence';
import { analyze } from '../../lib/plan';
import { dayLabel, type Doc } from '../../data/lab';
import { earn, reject } from './card';
import { esc, finePointer, marked, reduced, replay, say, wait, type Range } from './util';

type ChainTask = { id: string; doc: string; title: string; short: string; duration: number; due: number | null; quote: string };
type Data = { docs: Doc[]; chain: { tasks: ChainTask[]; edges: [string, string][] } };

const NAMES: Record<string, string> = { cv: 'CV + draft', letter: 'Reference letter', submit: 'Submit' };

export function initBeagle(data: Data) {
  const root = document.querySelector<HTMLElement>('[data-station="beagledocs"]');
  if (!root) return;
  const mat = root.querySelector<HTMLElement>('[data-mat]')!;
  const docsEl = root.querySelector<HTMLElement>('[data-docs]')!;
  const docEls = new Map(data.docs.map((d) => [d.id, root.querySelector<HTMLElement>(`[data-doc="${d.id}"]`)!]));
  const excerptIx = new Map(data.docs.map((d) => [d.id, new EvidenceIndex(d.excerpt)]));
  const fullIx = new Map(data.docs.map((d) => [d.id, new EvidenceIndex(d.text)]));
  const ranges = new Map<string, (Range & { key: string })[]>(data.docs.map((d) => [d.id, []]));
  const track = root.querySelector<HTMLElement>('[data-track]')!;
  const verdict = root.querySelector<HTMLElement>('[data-verdict]')!;
  const planlist = root.querySelector<HTMLElement>('[data-planlist]')!;
  const bubble = root.querySelector<HTMLElement>('[data-bubble2]')!;
  const dog = root.querySelector<SVGElement>('.beagle--mat')!;
  const linkBtn = root.querySelector<HTMLButtonElement>('[data-link]')!;
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-reset]')!;
  const email = docEls.get('email')!;
  const guide = docEls.get('guide')!;
  const bill = docEls.get('tuition')!;
  let linked = false;

  // ---------- The plan, computed once by the planner port ----------
  const result = analyze(
    data.chain.tasks.map(({ id, title, duration, due }) => ({ id, title, duration, due })),
    data.chain.edges,
    0,
  );
  const planned = result.planned;
  const due = Math.max(...data.chain.tasks.map((t) => t.due ?? -Infinity));
  const lo = Math.min(...planned.map((p) => p.ls ?? 0), 0) - 1;
  const hi = Math.max(...planned.map((p) => p.es + p.duration)) + 1;
  const pct = (d: number) => `${(((d - lo) / (hi - lo)) * 100).toFixed(3)}%`;
  const width = (a: number, b: number) => `${(((b - a) / (hi - lo)) * 100).toFixed(3)}%`;
  const first = planned[0];

  let ticks = '';
  for (let d = lo; d <= hi; d++) {
    const week = ((d % 7) + 7) % 7 === 0;
    ticks += `<i style="left:${pct(d)}" class="${week ? 'wk' : ''}"></i>`;
    if (week && d !== 0 && d > lo + 2 && d < hi - 1) ticks += `<b style="left:${pct(d)}">${dayLabel(d)}</b>`;
  }
  track.innerHTML = `
    <div class="rail"></div>
    <div class="ticks">${ticks}</div>
    <div class="pin" style="left:${pct(0)}"><span>Today · ${dayLabel(0)}</span></div>
    <div class="closeflag" data-flag style="left:${pct(due)}"><div class="flag__pole"></div><div class="flag__label">Closes ${dayLabel(due)}</div></div>
    <p class="ghost-label" style="left:${pct(first.ls ?? 0)}">where the chain had to be</p>
    ${planned.map((p) => (p.ls == null ? '' : `<div class="ghost" style="left:${pct(p.ls)};width:${width(p.ls, p.ls + p.duration)}">${p.id === first.id ? dayLabel(p.ls) : ''}</div>`)).join('')}
    ${first.ls != null && first.ls < first.es ? `<div class="gap" style="left:${pct(first.ls)};width:${width(first.ls, first.es)}"><span>${result.short} days short</span></div>` : ''}
    ${planned.map((p) => {
      const end = p.es + p.duration;
      const late = Math.max(0, end - Math.max(p.es, due));
      const quote = data.chain.tasks.find((t) => t.id === p.id)!.quote;
      const inner = p.duration >= 4 ? `<span class="blk__t">${NAMES[p.id]}<small>${p.duration} days</small></span>` : '';
      return `<div class="blk blk--${p.id}${late === p.duration ? ' blk--late' : ''}" title="${esc(quote)}" style="left:${pct(p.es)};width:${width(p.es, end)}">${late && late < p.duration ? `<span class="blk__late" style="width:${((late / p.duration) * 100).toFixed(2)}%"></span>` : ''}${inner}</div>
        ${inner ? '' : `<p class="blk__out" style="left:${pct(p.es)}">${NAMES[p.id]}<span>${dayLabel(p.es)}, ${late ? 'too late' : 'on time'}</span></p>`}`;
    }).join('')}`;

  planlist.innerHTML = planned.map((p) => {
    const t = data.chain.tasks.find((x) => x.id === p.id)!;
    const end = p.es + p.duration;
    const late = end > due;
    return `<li class="${late ? 'is-late' : ''}"><i class="sw sw--${p.id}"></i><b>${esc(t.short)}</b> · ${p.duration} ${p.duration === 1 ? 'day' : 'days'} · ${dayLabel(p.es)}–${dayLabel(end)}${late ? ' · after applications close' : ''}${p.ls != null ? ` · had to start ${dayLabel(p.ls)}` : ''}</li>`;
  }).join('');
  planlist.hidden = true;

  // ---------- Highlights in the documents ----------
  const paint = (id: string) => {
    const d = data.docs.find((x) => x.id === id)!;
    docEls.get(id)!.querySelector('[data-text]')!.innerHTML = marked(d.excerpt, ranges.get(id)!);
  };
  const initialHtml = new Map(data.docs.map((d) => [d.id, docEls.get(d.id)!.querySelector('[data-text]')!.innerHTML]));
  const addRange = (doc: string, r: Range, key: string) => {
    const list = ranges.get(doc)!.filter((x) => x.key !== key);
    list.push({ ...r, key });
    ranges.set(doc, list);
    paint(doc);
  };

  // ---------- Beat 1: clip them together ----------
  async function link(fromKeyboard = false) {
    if (linked) return;
    linked = true;
    mat.classList.add('linked');
    placeEmailOnGuide();
    linkBtn.hidden = true;
    resetBtn.hidden = false;
    earn('beagledocs');
    say(bubble, 'Same scholarship. Planning these as one chain…');

    // Each obligation is stored only because its quote is found in its document.
    data.chain.tasks.forEach((t, i) => {
      const hit = excerptIx.get(t.doc)!.locate(t.quote);
      if (hit.ok) setTimeout(() => addRange(t.doc, { start: hit.start, end: hit.end, cls: 'sweep' }, `chain-${t.id}`), reduced() ? 0 : 200 + i * 220);
    });

    await wait(600);
    for (const b of track.querySelectorAll('.blk, .blk__out')) { b.classList.add('in'); await wait(360); }
    track.querySelector('[data-flag]')!.classList.add('hit');
    await wait(450);
    track.querySelectorAll('.ghost, .ghost-label, .gap').forEach((g) => g.classList.add('in'));
    verdict.innerHTML = esc(result.message ?? '').replace(/It is (\d+) day\(s\) short\./, 'It is <b>$1 days short</b>.');
    planlist.hidden = false;
    dog.classList.add('tilt');
    say(bubble, `Awoo. This chain is <b>${result.short} days short</b>. It had to start ${dayLabel(first.ls ?? 0)}.`);
    if (fromKeyboard) { verdict.tabIndex = -1; verdict.focus({ preventScroll: false }); }
  }

  function placeEmailOnGuide() {
    // Measure where the email sits without any drag offset, then move it from wherever it is now.
    const now = email.style.transform;
    email.style.transition = 'none';
    email.style.transform = '';
    const e = email.getBoundingClientRect();
    email.style.transform = now;
    void email.offsetWidth;
    email.style.transition = '';
    const g = guide.getBoundingClientRect();
    const stacked = getComputedStyle(docsEl).flexDirection === 'column';
    const dx = stacked ? 12 : g.left + 120 - e.right;
    const dy = stacked ? g.top - e.top - Math.min(60, e.height * 0.4) : g.top + 18 - e.top;
    email.style.transform = `translate(${dx}px, ${dy}px) rotate(-4deg)`;
  }

  function resetAll() {
    linked = false;
    mat.classList.remove('linked');
    email.style.transform = '';
    linkBtn.hidden = false;
    resetBtn.hidden = true;
    track.querySelectorAll('.in, .hit').forEach((el) => el.classList.remove('in', 'hit'));
    data.docs.forEach((d) => { ranges.set(d.id, []); docEls.get(d.id)!.querySelector('[data-text]')!.innerHTML = initialHtml.get(d.id)!; });
    verdict.textContent = '';
    planlist.hidden = true;
    bubble.classList.remove('on');
    dog.classList.remove('tilt');
    linkBtn.focus();
  }

  linkBtn.addEventListener('click', (e) => link((e as PointerEvent).detail === 0));
  resetBtn.addEventListener('click', resetAll);
  addEventListener('resize', () => { if (linked) placeEmailOnGuide(); });

  // Drag the email (or the tuition bill) onto the guide. Fine pointers only; the button works everywhere.
  if (finePointer()) {
    mat.classList.add('can-drag');
    [email, bill].forEach((el) => {
      let start: { x: number; y: number } | null = null;
      let last = { x: 0, t: 0 };
      let vx = 0;
      let moved = false;
      el.addEventListener('pointerdown', (e) => {
        if ((el === email && linked) || e.button !== 0 || (e.target as HTMLElement).closest('a, button')) return;
        e.preventDefault(); // an object to move here, not text to select
        start = { x: e.clientX, y: e.clientY };
        last = { x: e.clientX, t: performance.now() };
        vx = 0;
        moved = false;
        el.setPointerCapture(e.pointerId);
      });
      el.addEventListener('pointermove', (e) => {
        if (!start) return;
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        if (!moved) { moved = true; el.classList.add('dragging'); }
        const now = performance.now();
        vx = vx * 0.7 + ((e.clientX - last.x) / Math.max(1, now - last.t)) * 0.3;
        last = { x: e.clientX, t: now };
        const r = reduced() ? 0 : Math.max(-16, Math.min(16, vx * 14));
        el.style.transform = `translate(${dx}px, ${dy}px) rotate(${r}deg) scale(1.04)`;
        guide.classList.toggle('is-over', overlaps(el, guide));
      });
      const end = () => {
        if (!start) return;
        start = null;
        el.classList.remove('dragging');
        const hit = moved && overlaps(el, guide);
        guide.classList.remove('is-over');
        if (!moved) return;
        if (hit && el === email) { link(); return; }
        el.style.transform = '';
        if (hit) { say(bubble, 'Tuition is its own deadline. It isn’t part of this chain.'); replay(dog, 'wiggle'); }
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    });
  }

  // ---------- Beat 2: sneak one in ----------
  const qForm = root.querySelector<HTMLFormElement>('[data-quote-form]')!;
  const qInput = qForm.querySelector('input')!;
  const qOut = root.querySelector<HTMLElement>('[data-quote-out]')!;
  function store(quote: string) {
    dog.classList.remove('tilt', 'wag');
    for (const d of data.docs) {
      const hit = fullIx.get(d.id)!.locate(quote);
      if (!hit.ok) continue;
      const shown = excerptIx.get(d.id)!.locate(quote);
      if (shown.ok) addRange(d.id, { start: shown.start, end: shown.end, cls: 'try' }, 'try');
      qOut.dataset.kind = 'ok';
      qOut.innerHTML = `<b>Stored.</b> Found in <span class="mono">${esc(d.file)}</span>, characters ${hit.start}–${hit.end}. The deadline keeps that sentence as its evidence.`;
      replay(dog, 'wag');
      say(bubble, 'Found it in the document. Stored, with its sentence.');
      return;
    }
    const res = fullIx.get('guide')!.locate(quote);
    const short = !res.ok && res.reason === 'short';
    const total = reject();
    qOut.dataset.kind = 'no';
    qOut.innerHTML = `<b class="stampmark">Not stored</b> ${short ? 'Too short to be evidence: under 12 characters.' : 'Those words aren’t in any of the documents.'} <span class="mono">stats.rejected_evidence += 1 → ${total}</span>`;
    dog.classList.add('tilt');
    say(bubble, short ? 'Too short. Could be from anywhere.' : 'I can’t find that anywhere. Not stored.');
  }
  qForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!qInput.value.trim()) { qInput.focus(); return; }
    store(qInput.value);
  });
  root.querySelectorAll<HTMLButtonElement>('[data-quote]').forEach((b) =>
    b.addEventListener('click', () => { qInput.value = b.dataset.quote!; store(b.dataset.quote!); }),
  );

  // ---------- The case and the note ----------
  const caseBtn = root.querySelector<HTMLButtonElement>('[data-case-toggle]')!;
  const casePanel = root.querySelector<HTMLElement>('#bd-case')!;
  caseBtn.addEventListener('click', () => {
    const open = casePanel.hidden;
    casePanel.hidden = !open;
    caseBtn.setAttribute('aria-expanded', String(open));
    caseBtn.querySelector('[data-case-label]')!.textContent = open ? 'Close the case' : 'Open the case';
    caseBtn.querySelector('[aria-hidden]')!.textContent = open ? '−' : '+';
    if (open) { earn('beagledocs'); replay(casePanel, 'unfold'); }
  });
  const noteBtn = root.querySelector<HTMLButtonElement>('[data-note]')!;
  const noteBody = root.querySelector<HTMLElement>('#note-bd')!;
  noteBtn.addEventListener('click', () => {
    const open = noteBody.hidden;
    noteBody.hidden = !open;
    noteBtn.setAttribute('aria-expanded', String(open));
    if (open) earn('me');
  });
}

function overlaps(a: HTMLElement, b: HTMLElement) {
  const r1 = a.getBoundingClientRect();
  const r2 = b.getBoundingClientRect();
  const cx = r1.left + r1.width / 2;
  const cy = r1.top + r1.height / 2;
  return cx > r2.left - 30 && cx < r2.right + 30 && cy > r2.top - 30 && cy < r2.bottom + 30;
}
