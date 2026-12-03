// Port of BeagleDocs' evidence contract: starstarrr/PaperTrail,
// services/api/papertrail/extraction/evidence.py (normalize, EvidenceIndex.locate).
// Only the matching rule is ported: same character translation, whitespace folding, lowercasing,
// trailing-punctuation strip and the 12-character minimum. Offsets map back to the original text.

const TRANSLATE: Record<string, string> = {
  '\u2018': "'",
  '\u2019': "'",
  '\u201C': '"',
  '\u201D': '"',
  '\u2013': '-',
  '\u2014': '-',
  '\u00A0': ' ',
};

const isSpace = (ch: string) => /\s/u.test(ch);

function normalizeWithMap(text: string): [string, number[]] {
  const out: string[] = [];
  const map: number[] = [];
  let prevSpace = true;
  // Index by UTF-16 position so offsets slice the original string directly.
  for (let i = 0; i < text.length; i++) {
    const ch = TRANSLATE[text[i]] ?? text[i];
    if (isSpace(ch)) {
      if (prevSpace) continue;
      out.push(' ');
      map.push(i);
      prevSpace = true;
    } else {
      out.push(ch.toLowerCase());
      map.push(i);
      prevSpace = false;
    }
  }
  while (out.length && out[out.length - 1] === ' ') {
    out.pop();
    map.pop();
  }
  return [out.join(''), map];
}

export const normalize = (text: string) => normalizeWithMap(text)[0];

/** Python's str.strip(" .;:,") */
const stripPunct = (s: string) => s.replace(/^[ .;:,]+|[ .;:,]+$/g, '');

export const MIN_QUOTE = 12;

export type Located =
  | { ok: true; start: number; end: number }
  | { ok: false; reason: 'short' | 'missing' };

export class EvidenceIndex {
  readonly norm: string;
  readonly map: number[];
  constructor(readonly text: string) {
    [this.norm, this.map] = normalizeWithMap(text);
  }
  locate(quote: string): Located {
    const q = stripPunct(normalize(quote));
    if (q.length < MIN_QUOTE) return { ok: false, reason: 'short' }; // too short to be meaningful evidence
    const pos = this.norm.indexOf(q);
    if (pos < 0) return { ok: false, reason: 'missing' };
    return { ok: true, start: this.map[pos], end: this.map[pos + q.length - 1] + 1 };
  }
}
