// Station 1, BeagleDocs. Beat 1: link two documents and the planner port finds the chain that is
// already late. Beat 2: try to store a made-up deadline; the evidence port refuses it.
import { gsap } from 'gsap';
import { EvidenceIndex } from '../../lib/evidence';
import { analyze } from '../../lib/plan';
import { dayLabel, type Doc } from '../../data/lab';
import { earn, reject } from './card';
import { esc, finePointer, marked, reduced, type Range } from './util';

type ChainTask = { id: string; doc: string; title: string; short: string; duration: number; due: number | null; quote: string };
type Data = { docs: Doc[]; chain: { tasks: ChainTask[]; edges: [string, string][] } };

export function initBeagle(data: Data) {
  const root = document.querySelector<HTMLElement>('[data-station="beagledocs"]');
  if (!root) return;
  const docsEl = root.querySelector<HTMLElement>('[data-docs]')!;
  const docEls = new Map(data.docs.map((d) => [d.id, root.querySelector<HTMLElement>(`[data-doc="${d.id}"]`)!]));
  const index = new Map(data.docs.map((d) => [d.id, new EvidenceIndex(d.text)]));
  const ranges = new Map<string, Range[]>(data.docs.map((d) => [d.id, []]));
  let linked = false;

  const paint = (id: string) => {
    const el = docEls.get(id)!.querySelector('[data-text]')!;
    el.innerHTML = marked(data.docs.find((d) => d.id === id)!.text, ranges.get(id)!);
  };
  const addRange = (doc: string, r: Range, key: string) => {
    const list = ranges.get(doc)!.filter((x) => (x as Range & { key?: string }).key !== key);
    list.push({ ...r, key } as Range);
    ranges.set(doc, list);
    paint(doc);
  };

  // ---------- Beat 1: link ----------
  const linkBtn = root.querySelector<HTMLButtonElement>('[data-link]')!;
  const plan = root.querySelector<HTMLElement>('[data-plan]')!;
  const verdict = root.querySelector<HTMLElement>('[data-verdict]')!;
  const board = root.querySelector<HTMLElement>('[data-board]')!;

  function link() {
    if (linked) return;
    linked = true;
    docsEl.classList.add('is-linked');
    const hadFocus = document.activeElement === linkBtn;
    if (hadFocus) requestAnimationFrame(() => { verdict.tabIndex = -1; verdict.focus(); });
    const bar = linkBtn.closest('[data-linkbar]')!;
    bar.classList.add('is-done');
    const done = document.createElement('span');
    done.className = 'linkbar__done';
    done.innerHTML = '<svg aria-hidden="true"><use href="#paperclip" /></svg>Clipped together';
    linkBtn.replaceWith(done);
    root!.querySelector('[data-link-hint]')!.innerHTML = '<strong>Linked.</strong> The professor’s email and the guide share one scholarship, so BeagleDocs plans them as one chain.';

    // Each obligation is stored only because its quote is found in its document.
    data.chain.tasks.forEach((t, i) => {
      const hit = index.get(t.doc)!.locate(t.quote);
      if (hit.ok) setTimeout(() => addRange(t.doc, { start: hit.start, end: hit.end, cls: 'sweep' }, `chain-${t.id}`), reduced() ? 0 : i * 260);
    });

    const result = analyze(
      data.chain.tasks.map(({ id, title, duration, due }) => ({ id, title, duration, due })),
      data.chain.edges,
      0,
    );
    verdict.innerHTML = esc(result.message ?? '').replace(/It is (\d+) day\(s\) short\./, 'It is <b>$1 days short</b>.');
    board.innerHTML = renderBoard(result.planned, data.chain.tasks, result.short);
    plan.hidden = false;

    ['guide', 'email'].forEach((id) => {
      const el = docEls.get(id)!;
      el.classList.add('is-late');
      el.querySelector('[data-status-text]')!.textContent = `On a chain that is ${result.short} days short`;
    });

    if (!reduced()) {
      gsap.from(plan, { autoAlpha: 0, y: 16, duration: 0.6, ease: 'expo.out', delay: 0.5 });
      gsap.from(board.querySelectorAll('.plan__bar'), { scaleX: 0, duration: 0.9, ease: 'power3.inOut', stagger: 0.35, delay: 0.8 });
      gsap.from(board.querySelectorAll('.plan__gap, .plan__ghost'), { autoAlpha: 0, duration: 0.5, delay: 2, stagger: 0.08 });
    }
    earn('beagledocs');
  }
  linkBtn.addEventListener('click', link);

  // Hover a row: its quote lights in its document.
  board.addEventListener('pointerover', (e) => {
    const row = (e.target as HTMLElement).closest<HTMLElement>('[data-task]');
    docEls.forEach((el) => el.classList.remove('is-target'));
    if (row) docEls.get(row.dataset.doc!)!.classList.add('is-target');
  });
  board.addEventListener('pointerleave', () => docEls.forEach((el) => el.classList.remove('is-target')));

  // Drag the email onto the guide (fine pointers; the button does the same everywhere).
  const email = docEls.get('email')!;
  const guide = docEls.get('guide')!;
  if (finePointer()) {
    docsEl.classList.add('can-drag');
    let start: { x: number; y: number } | null = null;
    let dragging = false;
    email.addEventListener('pointerdown', (e) => {
      if (linked || e.button !== 0 || (e.target as HTMLElement).closest('a, button:not([data-grip])')) return;
      e.preventDefault(); // the email is an object to move here, not text to select
      start = { x: e.clientX, y: e.clientY };
      email.setPointerCapture(e.pointerId);
    });
    email.addEventListener('pointermove', (e) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (!dragging && Math.hypot(dx, dy) < 6) return;
      if (!dragging) { dragging = true; email.classList.add('is-dragging'); document.body.style.userSelect = 'none'; }
      email.style.translate = `${dx}px ${dy}px`;
      guide.classList.toggle('is-target', overlaps(email, guide));
    });
    const end = () => {
      if (!start) return;
      const hit = dragging && overlaps(email, guide);
      start = null;
      document.body.style.userSelect = '';
      email.classList.remove('is-dragging');
      guide.classList.remove('is-target');
      if (!dragging) return;
      dragging = false;
      if (hit) {
        email.style.translate = '';
        link();
      } else if (reduced()) {
        email.style.translate = '';
      } else {
        const [x, y] = (email.style.translate || '0px 0px').split(' ').map(parseFloat);
        email.style.translate = '';
        gsap.fromTo(email, { x: x || 0, y: y || 0 }, { x: 0, y: 0, duration: 0.5, ease: 'back.out(1.6)', clearProps: 'transform' });
      }
    };
    email.addEventListener('pointerup', end);
    email.addEventListener('pointercancel', end);
  }

  // ---------- Beat 2: make one up ----------
  const qForm = root.querySelector<HTMLFormElement>('[data-quote-form]')!;
  const qInput = qForm.querySelector('input')!;
  const qReceipt = root.querySelector<HTMLElement>('[data-quote-receipt]')!;
  function store(quote: string) {
    for (const d of data.docs) {
      const hit = index.get(d.id)!.locate(quote);
      if (hit.ok) {
        addRange(d.id, { start: hit.start, end: hit.end, cls: 'sweep' }, 'try');
        qReceipt.innerHTML = `<div class="receipt__paper print">
          <div class="receipt__row"><span class="receipt__k">Quote</span><span class="receipt__claim">“${esc(quote)}”</span></div>
          <div class="receipt__row"><span class="receipt__k">Stored</span><span class="receipt__src">Found in <b>${esc(d.file)}</b>, characters ${hit.start}–${hit.end}: ${marked(d.text.slice(hit.start, hit.end), [{ start: 0, end: hit.end - hit.start, cls: 'sweep' }])}</span></div>
        </div>`;
        return;
      }
    }
    const res = index.get('guide')!.locate(quote);
    const short = !res.ok && res.reason === 'short';
    const total = reject();
    qReceipt.innerHTML = `<div class="receipt__paper print">
      <div class="receipt__row"><span class="receipt__k">Quote</span><span class="receipt__claim">“${esc(quote)}”</span></div>
      <div class="receipt__row"><span class="receipt__k">Result</span><span><span class="stamp thump">${short ? 'Too short to be evidence' : 'Not in any document'} · not stored</span></span></div>
      <div class="receipt__row"><span class="receipt__k">Counter</span><span class="receipt__count">stats.rejected_evidence += 1 → ${total}</span></div>
    </div>`;
  }
  qForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!qInput.value.trim()) { qInput.focus(); return; }
    store(qInput.value);
  });
  root.querySelectorAll<HTMLButtonElement>('[data-quote]').forEach((b) =>
    b.addEventListener('click', () => { qInput.value = b.dataset.quote!; store(b.dataset.quote!); }),
  );

  // ---------- The case ----------
  const caseBtn = root.querySelector<HTMLButtonElement>('[data-case-toggle]')!;
  const casePanel = root.querySelector<HTMLElement>('#bd-case')!;
  caseBtn.addEventListener('click', () => {
    const open = casePanel.hidden;
    casePanel.hidden = !open;
    caseBtn.setAttribute('aria-expanded', String(open));
    caseBtn.lastChild!.textContent = open ? ' Close the case' : ' Read the case';
    if (open) {
      earn('beagledocs');
      if (!reduced()) gsap.from(casePanel, { autoAlpha: 0, y: 12, duration: 0.5, ease: 'expo.out' });
    }
  });
}

function overlaps(a: HTMLElement, b: HTMLElement) {
  const r1 = a.getBoundingClientRect();
  const r2 = b.getBoundingClientRect();
  const w = Math.min(r1.right, r2.right) - Math.max(r1.left, r2.left);
  const h = Math.min(r1.bottom, r2.bottom) - Math.max(r1.top, r2.top);
  return w > 60 && h > 60;
}

function renderBoard(planned: ReturnType<typeof analyze>['planned'], tasks: ChainTask[], short: number) {
  const due = Math.max(...planned.map((p) => p.due ?? -Infinity));
  const lo = Math.min(...planned.map((p) => p.ls ?? 0), 0) - 1;
  const hi = Math.max(...planned.map((p) => p.es + p.duration)) + 1;
  const pct = (d: number) => `${(((d - lo) / (hi - lo)) * 100).toFixed(3)}%`;
  const span = (a: number, b: number) => `left:${pct(a)};width:${(((b - a) / (hi - lo)) * 100).toFixed(3)}%`;
  const ticks: number[] = [];
  for (let d = Math.ceil(lo / 7) * 7; d <= hi; d += 7) ticks.push(d);
  const first = planned[0];

  const lines = (label: boolean) => `
    <div class="plan__line" style="left:${pct(0)}">${label ? '<span>Today</span>' : ''}</div>
    <div class="plan__line plan__line--due" style="left:${pct(due)}">${label ? `<span>Closes ${dayLabel(due)}</span>` : ''}</div>`;
  const step = innerWidth < 700 ? 14 : 7;
  for (let i = ticks.length - 1; i >= 0; i--) {
    const at = (ticks[i] - lo) / (hi - lo);
    if (at > 0.94 || at < 0.03 || ((ticks[i] - ticks[0]) % step) !== 0) ticks.splice(i, 1);
  }

  const rows = planned.map((p, i) => {
    const t = tasks.find((x) => x.id === p.id)!;
    const end = p.es + p.duration;
    const over = Math.max(0, end - Math.max(p.es, due));
    const ghost = p.ls != null ? `<div class="plan__ghost" style="${span(p.ls, p.ls + p.duration)}" title="Latest start: ${dayLabel(p.ls)}"></div>` : '';
    const gap = i === 0 && p.ls != null && p.ls < p.es
      ? `<div class="plan__gap" style="${span(p.ls, p.es)}"><span>${short} days short</span></div>` : '';
    return `<div class="plan__row" data-task="${p.id}" data-doc="${t.doc}">
      <div class="plan__name">${esc(t.short)}<small>${p.duration} ${p.duration === 1 ? 'day' : 'days'} · ${dayLabel(p.es)}–${dayLabel(end)}</small></div>
      <div class="plan__track${gap ? ' plan__track--gap' : ''}"><div class="plan__tlines" aria-hidden="true">${lines(false)}</div>${ghost}<div class="plan__bar" style="${span(p.es, end)}">${over ? `<span class="over" style="width:${((over / p.duration) * 100).toFixed(2)}%"></span>` : ''}</div>${gap}</div>
    </div>`;
  }).join('');

  return `
    <div class="plan__axis"><span class="plan__axis-label">Nov 29, as BeagleDocs sees it</span><div class="plan__ticks">${ticks.map((d) => `<span style="left:${pct(d)}">${dayLabel(d)}</span>`).join('')}</div></div>
    <div class="plan__rows">
      <div class="plan__overlay" aria-hidden="true"><div></div><div class="plan__overlay-track">${lines(true)}</div></div>
      ${rows}
    </div>
    <div class="plan__legend"><span><i class="k-today"></i>Today, ${dayLabel(0)}</span><span><i class="k-due"></i>Applications close ${dayLabel(due)}</span><span><i class="k-bar"></i>Earliest it can happen</span><span><i class="k-ghost"></i>When it needed to start (${dayLabel(first.ls ?? 0)} for the CV)</span><span><i class="k-over"></i>After applications close</span></div>`;
}
