// Station 3, ReviewLens AI: the lens moves to the lines a finding cites, and a port of
// AiFindingValidator (lib/review.ts) keeps it, pinned to its line, or drops it into the tray.
import { MASK, validateFinding, type Verdict } from '../../lib/review';
import { review } from '../../data/stations';
import { earn } from './card';
import { carry, ensureVisible, esc, reduced, replay, wait } from './util';

type Node = Record<string, unknown>;
const LINES = review.chunk.sourceCode.split('\n');

export function why(v: Exclude<Verdict, { ok: true }>, n: Node) {
  const c = review.chunk;
  const file = String(n.filePath), s = n.startLine, e = n.endLine, ev = String(n.evidence ?? '');
  switch (v.rule) {
    case 'grounding': {
      if (file !== c.filePath) return `No chunk with the exact path “${esc(file)}” was sent to the model. Paths are compared exactly.`;
      if (Number(s) < c.startLine || Number(e) > c.endLine) return `Lines ${s}–${e} reach past what the model was shown (lines ${c.startLine}–${c.endLine}).`;
      const at = LINES.findIndex((l) => l.includes(ev));
      return at >= 0
        ? `“${esc(ev)}” is real, but it’s on line ${at + 1}, not on the line${s === e ? '' : 's'} it cites (${s === e ? s : `${s}–${e}`}).`
        : `“${esc(ev)}” isn’t in ${esc(file)} at all.`;
    }
    case 'confidence': return `Confidence ${esc(String(n.confidence))} is outside 0.8 to 1.`;
    case 'info': return 'INFO findings are never kept.';
    case 'severity': return `“${esc(String(n.severity))}” isn’t a severity. Names are case-sensitive: LOW, MEDIUM, HIGH, CRITICAL.`;
    case 'evidence': return ev.includes(MASK) ? 'Evidence can’t quote redacted text.' : `“${esc(ev)}” has fewer than six letters or digits, too little to point at anything.`;
    case 'lines': return 'Line numbers must be whole numbers, starting at 1, with the end at or after the start.';
    case 'text': return `The ${esc(v.field ?? '')} field is blank, too long, or looks like a secret.`;
    case 'category': return 'That isn’t one of the five categories.';
    case 'source': return 'Only findings marked as AI go through this check.';
    default: return 'The finding doesn’t have exactly the eleven expected fields.';
  }
}

export function initReview() {
  const root = document.querySelector<HTMLElement>('[data-station="reviewlens"]');
  if (!root) return;
  const listing = root.querySelector<HTMLElement>('[data-listing]')!;
  const lens = root.querySelector<HTMLElement>('[data-lens]')!;
  const pins = root.querySelector<HTMLElement>('[data-pins]')!;
  const tray = root.querySelector<HTMLElement>('[data-tray]')!;
  const counter = root.querySelector<HTMLElement>('[data-discarded]')!;
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-rl-reset]')!;
  const form = root.querySelector<HTMLFormElement>('[data-rl-form]')!;
  const lineEls = [...listing.querySelectorAll<HTMLElement>('[data-line]')];
  let discarded = 0;
  let busy = false;

  function aim(start: number, end: number) {
    lineEls.forEach((l) => l.classList.toggle('cited', Number(l.dataset.line) >= start && Number(l.dataset.line) <= end));
    const first = lineEls.find((l) => Number(l.dataset.line) === start) ?? (start > LINES.length ? lineEls[lineEls.length - 1] : lineEls[0]);
    const below = start > LINES.length || end > LINES.length ? 46 : 0;
    const y = first.offsetTop + first.offsetHeight / 2 + below;
    // The glass sits in the lens drawing's top-left; the detective holding it hangs below and to the right.
    lens.style.transform = `translate(${Math.min(listing.clientWidth - lens.offsetWidth - 10, 240)}px, ${y - lens.offsetWidth * 0.29}px)`;
    listing.classList.toggle('beyond', below > 0);
  }

  async function check(node: Node, tokens: { startLine?: string; endLine?: string } = {}, btn?: HTMLButtonElement) {
    if (busy) return;
    busy = true;
    await ensureVisible(listing);
    const s = typeof node.startLine === 'number' ? node.startLine : 1;
    const e = typeof node.endLine === 'number' ? node.endLine : s;
    aim(s, e);
    replay(listing, 'scan');
    await wait(650);
    const v = validateFinding(node, [review.chunk], tokens);
    if (v.ok) {
      const at = lineEls.find((l) => Number(l.dataset.line) === s)!;
      const code = at.querySelector('code')!;
      const ev = String(node.evidence);
      const i = code.textContent!.indexOf(ev);
      if (i >= 0) code.innerHTML = `${esc(code.textContent!.slice(0, i))}<mark>${esc(ev)}</mark>${esc(code.textContent!.slice(i + ev.length))}`;
      at.classList.add("kept");
      const pin = document.createElement('p');
      pin.className = 'keptpin';
      pin.innerHTML = `<b>Kept</b> · ${esc(String(node.category))} ${esc(String(node.severity))} · ${esc(String(node.filePath))}:${s}${e !== s ? `–${e}` : ''}<span>${esc(String(node.title))}</span>`;
      pins.prepend(pin);
      replay(pin, 'stick');
      btn?.classList.add('is-kept');
    } else {
      discarded++;
      counter.textContent = String(discarded);
      const slip = document.createElement('p');
      slip.className = 'slip-out';
      slip.innerHTML = `<b>${btn ? `#${Number(btn.dataset.variant) + 1}` : "Yours"}</b> ${why(v, node)}`;
      tray.prepend(slip);
      replay(slip, 'land');
      btn?.classList.add('is-dropped');
      if (btn) replay(btn, 'shake');
    }
    resetBtn.hidden = false;
    earn('reviewlens');
    busy = false;
  }

  // The card file. Pulling a card sends it under the lens; the rest of the file closes up.
  const deck = root.querySelector<HTMLElement>('[data-deck]')!;
  const cards = [...deck.querySelectorAll<HTMLLIElement>(':scope > li')];
  const restack = () => {
    const live = cards.filter((li) => !li.classList.contains('is-done'));
    live.forEach((li, j) => li.style.setProperty('--k', String(j)));
    deck.style.setProperty('--n', String(live.length));
    deck.classList.toggle('is-empty', live.length === 0);
  };
  // from: where a carried card was let go, relative to its place in the file.
  async function pull(li: HTMLLIElement, from = { x: 0, y: 0 }) {
    if (reduced()) { li.classList.add('is-done'); restack(); return; }
    const a = li.getBoundingClientRect(), t = (lens.querySelector('[data-glass]') ?? lens).getBoundingClientRect();
    const dx = t.left + t.width / 2 - (a.left + a.width / 2), dy = t.top + t.height / 2 - (a.top + a.height / 2);
    const carried = from.x !== 0 || from.y !== 0;
    await li.animate(
      carried
        ? [{ transform: `translate(${from.x}px, ${from.y}px)` }, { transform: `translate(${dx}px, ${dy}px) rotate(-4deg) scale(.25)`, opacity: 0 }]
        : [{ transform: 'none' }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 40}px) rotate(-8deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) rotate(-4deg) scale(.25)`, opacity: 0 }],
      { duration: carried ? 320 : 560, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' },
    ).finished;
    li.classList.add('is-done');
    li.getAnimations().forEach((x) => x.cancel());
    restack();
  }
  const cardBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-variant]')];
  // With a mouse, a card can be carried onto the code.
  carry(cardBtns, listing, (b, dx, dy) => take(b as HTMLButtonElement, { x: dx, y: dy }));
  cardBtns.forEach((b) => b.addEventListener('click', () => take(b)));
  async function take(b: HTMLButtonElement, from?: { x: number; y: number }) {
    {
      if (busy) return;
      const v = review.variants[Number(b.dataset.variant)];
      const node: Node = { ...review.base };
      if (v.field) node[v.field] = v.value;
      busy = true;
      if (!from) await ensureVisible(listing);
      await pull(b.closest('li')!, from);
      busy = false;
      const hadFocus = document.activeElement === b || document.activeElement === document.body;
      await check(node, {}, b);
      // The card has gone; keep keyboard focus in the file.
      const next = cards.find((li) => !li.classList.contains('is-done'));
      if (hadFocus) (next?.querySelector('button') ?? resetBtn).focus({ preventScroll: true });
    }
  }

  // Make one up: numbers are passed as JSON would carry them, so "2.0" is not a whole line number.
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const num = (raw: string) => (/^-?\d+(\.\d+)?$/.test(raw.trim()) ? Number(raw) : raw);
    const sRaw = String(f.get('startLine')), eRaw = String(f.get('endLine'));
    const node: Node = {
      ...review.base,
      filePath: String(f.get('filePath')),
      startLine: num(sRaw),
      endLine: num(eRaw),
      confidence: num(String(f.get('confidence'))),
      severity: String(f.get('severity')),
      evidence: String(f.get('evidence')),
    };
    check(node, { startLine: sRaw.trim(), endLine: eRaw.trim() });
  });

  resetBtn.addEventListener('click', () => {
    pins.innerHTML = '';
    tray.innerHTML = '';
    discarded = 0;
    counter.textContent = '0';
    lineEls.forEach((l, i) => { l.classList.remove('cited', "kept"); l.querySelector('code')!.textContent = LINES[i]; });
    lens.style.transform = '';
    listing.classList.remove('beyond');
    root.querySelectorAll('.finding').forEach((b) => b.classList.remove('is-kept', 'is-dropped'));
    cards.forEach((li) => li.classList.remove('is-done'));
    restack();
    resetBtn.hidden = true;
  });
}
