// Arrival: hand the stamp a claim about Xingran. Claims are checked with BeagleDocs' own evidence rule
// (lib/evidence.ts) against the site's source lines.
// Found: the stamp inks a star on the slip, a receipt feeds out with the sources, and threads run from the
// receipt to the projects on the shelf that the sources belong to.
// Not found or too short: the stamp inks REJECTED, the slip is screwed up and thrown in the jar, and
// rejected_evidence goes up.
import { EvidenceIndex } from '../../lib/evidence';
import type { SourceLine } from '../../data/lab';
import { earn, onCard, reject } from './card';
import { esc, finePointer, marked, reduced, replay, say, wait } from './util';

const RULE_URL = 'https://github.com/starstarrr/PaperTrail/blob/main/services/api/papertrail/extraction/evidence.py#L44-L53';
const MAX_BALLS = 8;
const BALL = '<svg viewBox="0 0 40 40"><use href="#paperball" /></svg>';

// Which shelf object a source belongs to, from the start of its label.
const TOY_OF: [RegExp, string][] = [
  [/^(BeagleDocs|PaperTrail)\b/, 'beagledocs'],
  [/^(PetalPal|Jastrevia\/Petalpal)\b/i, 'petalpal'],
  [/^ReviewLens\b/, 'reviewlens'],
  [/^cassandra-log-viewer\b/, 'cassandra-log-lab'],
];
const toyOf = (s: SourceLine, label: string) => (s.kind === 'me' ? 'me' : TOY_OF.find(([re]) => re.test(label))?.[1]);

export function initArrival(data: { sources: SourceLine[]; jokes: string[] }) {
  const found = document.querySelector<HTMLElement>('.hero');
  if (!found) return;
  const hero: HTMLElement = found;
  const scene = hero.querySelector<HTMLElement>('[data-scene]')!;
  const stage = hero.querySelector<HTMLElement>('[data-stage]')!;
  const pad = hero.querySelector<HTMLElement>('[data-pad]')!;
  const stamp = hero.querySelector<SVGElement>('[data-stamp]')!;
  const receipt = hero.querySelector<HTMLElement>('[data-receipt]')!;
  const bubble = hero.querySelector<HTMLElement>('[data-bubble]')!;
  const beagle = hero.querySelector<SVGElement>('.beagle--hero')!;
  const jar = hero.querySelector<HTMLElement>('[data-jar]')!;
  const balls = hero.querySelector<HTMLElement>('[data-balls]')!;
  const jarCount = hero.querySelector<HTMLElement>('[data-jar-count]')!;
  const threads = hero.querySelector<SVGSVGElement>('[data-threads]')!;
  const form = hero.querySelector<HTMLFormElement>('[data-make]')!;
  const input = form.querySelector('input')!;
  const tickets = [...hero.querySelectorAll<HTMLButtonElement>('[data-claim]')];
  const lines = data.sources.filter((s) => !s.placeholder).map((s) => ({ s, ev: new EvidenceIndex(s.text) }));
  const zoom = () => parseFloat(getComputedStyle(scene).zoom) || 1;

  // One made-up claim per visit, rotating.
  const joke = hero.querySelector<HTMLButtonElement>('[data-joke]');
  try {
    const n = Number(localStorage.getItem('xm-visits') || 0);
    localStorage.setItem('xm-visits', String(n + 1));
    if (joke) {
      const j = data.jokes[n % data.jokes.length];
      joke.dataset.claim = j;
      joke.querySelector('.ticket__text')!.textContent = j;
    }
  } catch {}

  // The jar shows what the reading card remembers.
  let shownBalls = 0;
  const addBall = () => {
    const b = document.createElement('i');
    b.className = 'ball';
    b.innerHTML = BALL;
    b.style.rotate = `${(shownBalls * 67) % 360}deg`;
    b.style.translate = `0 ${(shownBalls * 5) % 7 - 3}px`;
    balls.append(b);
    shownBalls++;
    return b;
  };
  onCard((s, change) => {
    jarCount.textContent = String(s.rejected);
    if (!change) { balls.innerHTML = ''; shownBalls = 0; for (let i = 0; i < Math.min(s.rejected, MAX_BALLS); i++) addBall(); }
  });

  type Result = { ok: true; s: SourceLine; start: number; end: number } | { ok: false; short: boolean };
  function check(claim: string): Result {
    for (const { s, ev } of lines) {
      const hit = ev.locate(claim);
      if (hit.ok) return { ok: true, s, start: hit.start, end: hit.end };
    }
    const first = lines[0].ev.locate(claim);
    return { ok: false, short: !first.ok && first.reason === 'short' };
  }

  // Positions inside the stage, in stage pixels (the scene may be zoomed).
  const inStage = (el: Element) => {
    const z = zoom(), s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: (r.left - s.left) / z, y: (r.top - s.top) / z, w: r.width / z, h: r.height / z };
  };

  const queue: [string, HTMLButtonElement | undefined][] = [];
  let busy = false;

  async function run(raw: string, btn?: HTMLButtonElement) {
    if (busy) { queue.push([raw, btn]); return; }
    busy = true;
    // "Xingran builds…" / "She builds…": the prefix is the subject, the claim is the rest.
    const claim = raw.trim().replace(/^(xingran( ma)?|she)\s+/i, '');
    const shown = `Xingran ${claim}`;
    await bringIntoView();

    receipt.classList.remove('on');
    bubble.classList.remove('on');
    beagle.classList.remove('tilt', 'wag');
    clearCited();
    pad.innerHTML = `<div class="slip drop"><small>Xingran</small>${esc(claim)}<div class="mark" aria-hidden="true"></div></div>`;
    const slip = pad.querySelector<HTMLElement>('.slip')!;
    const mark = slip.querySelector<HTMLElement>('.mark')!;
    const res = check(claim);

    // The beagle sniffs the slip while it settles.
    replay(beagle, 'sniff');
    await wait(520);
    await press(mark, res.ok);

    if (res.ok) {
      btn?.classList.add('used');
      const from = res.s.from.map((f) => ({ ...f, toy: toyOf(res.s, f.label) }));
      printReceipt(`
        <p class="receipt__row"><span class="receipt__k">Found in</span><span>${marked(res.s.text, [{ start: res.start, end: res.end }])}</span></p>
        <div class="receipt__row"><span class="receipt__k">${res.s.kind === 'me' ? 'Source: me' : 'Sources'}</span><ul>${from
          .map((f) => `<li${f.toy ? ` data-to="${f.toy}"` : ''}>${f.href ? `<a href="${esc(f.href)}" rel="noopener">${esc(f.label)}</a>` : esc(f.label)}</li>`)
          .join('')}</ul></div>`, 'ok');
      await wait(120);
      receipt.classList.add('on');
      replay(beagle, 'wag');
      say(bubble, 'Found it. I sniffed the source myself.');
      await wait(reduced() ? 0 : 900);
      cite([...new Set(from.map((f) => f.toy).filter(Boolean) as string[])]);
    } else {
      beagle.classList.add('tilt');
      say(bubble, res.short ? 'Too short to find in anything.' : 'That isn’t in any source. Into the jar.');
      await wait(700);
      await toss(slip);
      const total = reject();
      replay(jar, 'bump');
      printReceipt(`
        <p class="receipt__row"><span class="receipt__k">Checked</span><span>“${esc(shown)}”</span></p>
        <p class="receipt__row"><span class="receipt__k">Result</span><span class="receipt__no">${res.short ? 'Too short to count' : 'No source found'} · not stored</span></p>
        <p class="receipt__row"><span class="receipt__k">Counter</span><span>rejected_evidence += 1 → ${total}</span></p>
        <p class="receipt__row"><span class="receipt__k">Rule</span><span>${res.short ? 'Under 12 characters is too short to be evidence.' : 'A claim is stored only if its words are in a source.'} Same check as <a href="${RULE_URL}" rel="noopener">BeagleDocs’ locate()</a>.</span></p>`, 'no');
      pad.innerHTML = `<p class="pad__hint">rejected_evidence: ${total}<br />the counter BeagleDocs keeps<br />for quotes it can’t find</p>`;
      receipt.classList.add('on');
    }
    busy = false;
    const next = queue.shift();
    if (next) run(...next);
  }

  // The stamp travels to where its mark will be, presses, and lifts. The ink appears at the moment of contact.
  async function press(mark: HTMLElement, ok: boolean) {
    mark.classList.add(ok ? 'mark--ok' : 'mark--no');
    mark.innerHTML = ok
      ? '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="none" stroke="#b07f00" stroke-width="5.5" /><use href="#star" x="34" y="20" width="52" height="52" fill="#ffd21f" stroke="#b07f00" stroke-width="1.4" /></svg><span>SOURCED</span>'
      : '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="#d8432c" stroke-width="6" stroke-dasharray="14 4" /><circle cx="60" cy="60" r="42" fill="none" stroke="#d8432c" stroke-width="2.5" /></svg><span>REJECTED</span>';
    const m = inStage(mark), st = inStage(stamp);
    // The rubber is the bottom 9% of the stamp drawing; its centre should meet the centre of the mark.
    const dx = m.x + m.w / 2 - (st.x + st.w / 2);
    const dy = m.y + m.h / 2 - (st.y + st.h * 0.82);
    stamp.style.setProperty('--dx', `${dx.toFixed(1)}px`);
    stamp.style.setProperty('--drop', `${dy.toFixed(1)}px`);
    stamp.classList.remove('up');
    stamp.classList.add('down');
    await wait(190);
    replay(stamp, 'hit');
    replay(pad, 'thump');
    mark.classList.add('on');
    await wait(160);
    stamp.classList.remove('down');
    stamp.classList.add('up');
  }

  function placeholder() {
    if (busy) return;
    receipt.classList.remove('on');
    beagle.classList.remove('tilt', 'wag');
    clearCited();
    pad.innerHTML = '<div class="slip slip--placeholder drop"><small>Xingran</small>a personal statement, in her words<span class="flag">placeholder</span></div>';
    printReceipt(`
      <p class="receipt__row"><span class="receipt__k">Waiting for</span><span>A statement in Xingran’s own words. Personal claims on this site are sourced “me”: her words, with a photo or an object she chooses.</span></p>`, 'ph');
    requestAnimationFrame(() => receipt.classList.add('on'));
    say(bubble, 'This one is for Xingran to write.');
    earn('me');
    cite(['me']);
  }

  function printReceipt(html: string, kind: string) {
    receipt.dataset.kind = kind;
    receipt.innerHTML = html;
  }

  // Screw the slip up, then throw it in a high arc into the jar, onto the pile.
  async function toss(slip: HTMLElement) {
    const land = shownBalls < MAX_BALLS ? addBall() : null;
    if (reduced()) { slip.style.opacity = '0'; return; }
    if (land) land.style.visibility = 'hidden';
    slip.classList.remove('drop');
    const crumple = slip.animate([
      { clipPath: 'polygon(0% 0%, 50% 0%, 100% 0%, 100% 50%, 100% 100%, 50% 100%, 0% 100%, 0% 50%)', transform: 'none' },
      { clipPath: 'polygon(8% 12%, 46% 2%, 90% 10%, 98% 52%, 88% 92%, 52% 98%, 10% 86%, 3% 46%)', transform: 'scale(.8, .7) rotate(-4deg)', offset: 0.45 },
      { clipPath: 'polygon(30% 26%, 50% 18%, 70% 24%, 78% 50%, 70% 76%, 50% 82%, 30% 74%, 22% 50%)', transform: 'scale(.3, .5) rotate(10deg)', opacity: 1 },
    ], { duration: 360, easing: 'cubic-bezier(.5,0,.7,1)', fill: 'forwards' });
    await crumple.finished;

    const a = inStage(slip);
    const size = land ? inStage(land).w : 24;
    const fly = document.createElement('i');
    fly.className = 'ball ball--fly';
    fly.innerHTML = BALL;
    fly.style.width = fly.style.height = `${size}px`;
    stage.append(fly);
    slip.style.opacity = '0';

    const x0 = a.x + a.w / 2 - size / 2, y0 = a.y + a.h / 2 - size / 2;
    const j = inStage(jar);
    const end = land ? inStage(land) : { x: j.x + j.w / 2 - size / 2, y: j.y + j.h * 0.6 };
    const x1 = end.x, y1 = end.y;
    // A thrown ball: x moves at a steady speed, y follows gravity. Its peak clears the jar's rim.
    const rim = j.y - 40;
    const peak = Math.min(y0, rim) - 60;
    const T = 1, N = 18;
    const vy = -2 * (y0 - peak) * (1 + Math.sqrt((y1 - peak) / (y0 - peak)));
    const g = 2 * (y1 - y0 - vy);
    const frames: Keyframe[] = [];
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * T;
      frames.push({ transform: `translate(${(x0 + (x1 - x0) * t).toFixed(1)}px, ${(y0 + vy * t + (g * t * t) / 2).toFixed(1)}px) rotate(${Math.round(t * 540)}deg)` });
    }
    await fly.animate(frames, { duration: 820, easing: 'linear', fill: 'forwards' }).finished;
    fly.remove();
    if (land) { land.style.visibility = ''; replay(land, 'plop'); }
  }

  // Threads from the receipt to the projects its sources come from. The objects lift and light up.
  function cite(ids: string[]) {
    clearCited();
    const toys = ids.map((id) => hero.querySelector<HTMLElement>(`[data-toy="${id}"]`)).filter(Boolean) as HTMLElement[];
    toys.forEach((t, i) => setTimeout(() => t.classList.add('is-cited'), reduced() ? 0 : 160 * i));
    // Threads only where the receipt sits right above the shelf (the desktop layout).
    if (getComputedStyle(threads).display === 'none') return;
    const h = hero.getBoundingClientRect();
    // The slot, not the receipt: the receipt may still be feeding out.
    const r = receipt.parentElement!.getBoundingClientRect();
    threads.setAttribute('viewBox', `0 0 ${h.width.toFixed(0)} ${h.height.toFixed(0)}`);
    const n = toys.length;
    threads.innerHTML = toys.map((t, i) => {
      const art = t.querySelector('.toy__art')!.getBoundingClientRect();
      const ex = art.left - h.left + art.width / 2, ey = art.top - h.top + 4;
      // One thread leaves the receipt as close to its object as it can; several share the edge evenly.
      const sx = n === 1
        ? Math.min(Math.max(ex, r.left - h.left + 28), r.right - h.left - 28)
        : r.left - h.left + (r.width * (i + 1)) / (n + 1);
      const sy = r.bottom - h.top - 22;
      const my = (sy + ey) / 2 + 12;
      const d = `M${sx.toFixed(0)} ${sy.toFixed(0)} C ${sx.toFixed(0)} ${my.toFixed(0)}, ${ex.toFixed(0)} ${(my - 24).toFixed(0)}, ${ex.toFixed(0)} ${ey.toFixed(0)}`;
      return `<g style="--i:${i}"><path class="thread" d="${d}" pathLength="1" /><circle class="knot" cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="4" /><circle class="knot knot--end" cx="${ex.toFixed(0)}" cy="${ey.toFixed(0)}" r="4" /></g>`;
    }).join('');
  }
  function clearCited() {
    threads.innerHTML = '';
    hero.querySelectorAll('.toy.is-cited').forEach((t) => t.classList.remove('is-cited'));
  }
  addEventListener('resize', clearCited);

  // Hovering a source on the receipt points at its object, and the other way round.
  receipt.addEventListener('pointerover', (e) => {
    const li = (e.target as Element).closest<HTMLElement>('li[data-to]');
    hero.querySelectorAll('.toy.is-pointed').forEach((t) => t.classList.remove('is-pointed'));
    if (li) hero.querySelector(`[data-toy="${li.dataset.to}"]`)?.classList.add('is-pointed');
  });
  receipt.addEventListener('pointerleave', () => hero.querySelectorAll('.toy.is-pointed').forEach((t) => t.classList.remove('is-pointed')));

  // On narrow screens the pad can be off screen when a ticket is tapped.
  async function bringIntoView() {
    const r = pad.getBoundingClientRect();
    if (r.top >= 64 && r.bottom <= innerHeight) return;
    pad.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
    await wait(420);
  }

  const use = (b: HTMLButtonElement) => (b.hasAttribute('data-placeholder') ? placeholder() : run(b.dataset.claim!, b));
  let dragged = false;
  tickets.forEach((b) => {
    b.addEventListener('click', () => {
      if (dragged) { dragged = false; return; }
      use(b);
    });
    // The beagle looks over at a ticket you're about to hand it.
    b.addEventListener('pointerenter', () => beagle.classList.add('look'));
    b.addEventListener('pointerleave', () => beagle.classList.remove('look'));
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) { input.focus(); return; }
    run(v);
  });

  // With a mouse, tickets can also be carried to the stamp pad. Clicking still works, and is the only way on touch.
  if (finePointer()) initDrag();
  function initDrag() {
    hero.classList.add('can-carry');
    tickets.forEach((b) => {
      let sx = 0, sy = 0, on = false, id = -1;
      const over = (e: PointerEvent) => { const r = pad.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top - 30 && e.clientY < r.bottom; };
      b.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; sx = e.clientX; sy = e.clientY; id = e.pointerId; on = false; });
      b.addEventListener('pointermove', (e) => {
        if (e.pointerId !== id) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (!on) {
          if (Math.hypot(dx, dy) < 8) return;
          on = true;
          b.setPointerCapture(id);
          b.classList.add('carried');
          hero.classList.add('carrying');
        }
        b.style.translate = `${dx}px ${dy}px`;
        b.style.rotate = `${Math.max(-8, Math.min(8, dx / 40))}deg`;
        pad.classList.toggle('ready', over(e));
      });
      const end = (e: PointerEvent) => {
        if (e.pointerId !== id) return;
        id = -1;
        if (!on) return;
        on = false;
        dragged = true;
        setTimeout(() => (dragged = false), 0);
        const hit = over(e);
        pad.classList.remove('ready');
        hero.classList.remove('carrying');
        b.classList.remove('carried');
        if (hit) {
          // Handed over: the ticket's place in the list refills, and the slip appears on the pad.
          b.style.transition = 'none';
          b.style.translate = b.style.rotate = '';
          b.animate([{ opacity: 0 }, { opacity: getComputedStyle(b).opacity }], { duration: 400, easing: 'ease-out' });
          requestAnimationFrame(() => (b.style.transition = ''));
          use(b);
        } else {
          b.style.translate = b.style.rotate = '';
        }
      };
      b.addEventListener('pointerup', end);
      b.addEventListener('pointercancel', end);
    });
  }
}
