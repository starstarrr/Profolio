export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export type Range = { start: number; end: number; cls?: string };

/** Text with <mark> around non-overlapping ranges (later ranges win on overlap). */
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
