export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export type Range = { start: number; end: number; cls?: string };

/** Text with <mark> around non-overlapping ranges (overlaps merge). */
export function marked(text: string, ranges: Range[]) {
  const rs = [...ranges].sort((a, b) => a.start - b.start);
  const clean: Range[] = [];
  for (const r of rs) {
    const prev = clean[clean.length - 1];
    if (prev && r.start < prev.end) { prev.end = Math.max(prev.end, r.end); prev.cls = r.cls ?? prev.cls; }
    else clean.push({ ...r });
  }
  let out = '';
  let i = 0;
  for (const r of clean) {
    out += esc(text.slice(i, r.start));
    out += `<mark class="${r.cls ?? ''}">${esc(text.slice(r.start, r.end))}</mark>`;
    i = r.end;
  }
  return out + esc(text.slice(i));
}

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, reduced() ? 0 : ms));

/** Restart a one-shot CSS animation class. */
export function replay(el: Element, cls: string) {
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
}

/** On narrow screens a result can be off screen when a control is tapped: bring it into view first. */
export async function ensureVisible(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  if (r.top >= 64 && r.bottom <= innerHeight) return;
  el.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
  await wait(420);
}

/**
 * Let things be picked up with a mouse and dropped on a target. Clicking still works (and is the only way
 * on touch or with a keyboard). `onDrop` gets the offset the item was carried by.
 */
export function carry(items: HTMLElement[], target: HTMLElement, onDrop: (el: HTMLElement, dx: number, dy: number) => void) {
  if (!finePointer()) return;
  const scope = target.closest<HTMLElement>('[data-station]') ?? document.body;
  scope.classList.add('can-carry');
  items.forEach((el) => {
    let sx = 0, sy = 0, id = -1, on = false;
    const over = (e: PointerEvent) => {
      const r = target.getBoundingClientRect();
      return e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 20 && e.clientY < r.bottom + 20;
    };
    el.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; sx = e.clientX; sy = e.clientY; id = e.pointerId; on = false; });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!on) {
        if (Math.hypot(dx, dy) < 8) return;
        on = true;
        el.setPointerCapture(id);
        el.classList.add('carried');
        scope.classList.add('carrying');
      }
      el.style.translate = `${dx}px ${dy}px`;
      el.style.rotate = `${Math.max(-7, Math.min(7, dx / 45))}deg`;
      target.classList.toggle('ready', over(e));
    });
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      if (!on) return;
      on = false;
      el.dataset.carried = '1';
      setTimeout(() => delete el.dataset.carried, 0);
      const hit = over(e);
      target.classList.remove('ready');
      scope.classList.remove('carrying');
      el.classList.remove('carried');
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (hit) {
        el.style.transition = 'none';
        el.style.translate = el.style.rotate = '';
        void el.offsetWidth;
        el.style.transition = '';
        onDrop(el, dx, dy);
      } else {
        el.style.translate = el.style.rotate = '';
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    // A drag ends with a click on the same element; that click isn't a second request.
    el.addEventListener('click', (e) => { if (el.dataset.carried) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  });
}

/** Show a speech bubble. */
export function say(el: HTMLElement | null, html: string) {
  if (!el) return;
  el.innerHTML = html;
  replay(el, 'on');
}
