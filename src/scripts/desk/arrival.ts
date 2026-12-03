// Arrival: "Tell me something about Xingran." Claims are checked with BeagleDocs' own evidence rule
// against the site's source lines. Found: the sentence is highlighted with its sources.
// Not found or too short: "Not stored", and the counter goes up.
import { EvidenceIndex } from '../../lib/evidence';
import type { SourceLine } from '../../data/lab';
import { reject } from './card';
import { esc, marked } from './util';

const RULE_URL = 'https://github.com/starstarrr/PaperTrail/blob/main/services/api/papertrail/extraction/evidence.py#L44-L53';

export function initArrival(data: { sources: SourceLine[]; jokes: string[] }, onFirst: () => void) {
  const form = document.querySelector<HTMLFormElement>('[data-claim-form]');
  const receipt = document.querySelector<HTMLElement>('[data-receipt]');
  if (!form || !receipt) return;
  const input = form.querySelector('input')!;
  const lines = data.sources.filter((s) => !s.placeholder).map((s) => ({ s, ev: new EvidenceIndex(s.text) }));

  // One made-up claim per visit, rotating.
  const joke = document.querySelector<HTMLButtonElement>('[data-slip-joke]');
  try {
    const n = Number(localStorage.getItem('xm-visits') || 0);
    localStorage.setItem('xm-visits', String(n + 1));
    if (joke) joke.querySelector('.slip__text')!.textContent = data.jokes[n % data.jokes.length];
  } catch {}

  let first = true;
  const done = () => { if (first) { first = false; onFirst(); } };

  function check(raw: string): 'found' | 'rejected' {
    // "Xingran builds…" / "She builds…": the prefix is the subject, the claim is the rest.
    const claim = raw.trim().replace(/^(xingran( ma)?|she)\s+/i, '');
    const shown = `Xingran ${claim}`;
    for (const { s, ev } of lines) {
      const hit = ev.locate(claim);
      if (hit.ok) {
        print(`
          <div class="receipt__row"><span class="receipt__k">Checked</span><span class="receipt__claim">“${esc(shown)}”</span></div>
          <div class="receipt__row"><span class="receipt__k">Found in</span><span class="receipt__src">${marked(s.text, [{ start: hit.start, end: hit.end, cls: 'sweep' }])}</span></div>
          <div class="receipt__row"><span class="receipt__k">${s.kind === 'me' ? 'Source: me' : 'Sources'}</span><ul class="receipt__refs">${s.from
            .map((f) => `<li>${f.href ? `<a href="${esc(f.href)}" rel="noopener">${esc(f.label)}</a>` : esc(f.label)}</li>`)
            .join('')}</ul></div>`);
        return 'found';
      }
    }
    const short = claim.replace(/\s+/g, ' ').replace(/^[ .;:,]+|[ .;:,]+$/g, '').length < 12;
    const total = reject();
    print(`
      <div class="receipt__row"><span class="receipt__k">Checked</span><span class="receipt__claim">“${esc(shown)}”</span></div>
      <div class="receipt__row"><span class="receipt__k">Result</span><span><span class="stamp thump">${short ? 'Too short to count' : 'No source found'} · not stored</span></span></div>
      <div class="receipt__row"><span class="receipt__k">Counter</span><span class="receipt__count">rejected_evidence += 1 → ${total}</span></div>
      <div class="receipt__row"><span class="receipt__k">Rule</span><span class="receipt__rule">${short ? 'Under 12 characters is too short to be evidence.' : 'A claim is stored only if its words are found in a source.'} Same check as <a href="${RULE_URL}" rel="noopener">BeagleDocs’ locate()</a>.</span></div>`);
    return 'rejected';
  }

  function print(html: string) {
    receipt!.innerHTML = `<div class="receipt__paper print">${html}</div>`;
  }

  function placeholder() {
    print(`
      <div class="receipt__row"><span class="receipt__k">Checked</span><span><span class="placeholder-flag">Placeholder</span></span></div>
      <div class="receipt__row"><span class="receipt__k">Waiting for</span><span class="receipt__src">A statement in Xingran’s own words. Personal claims on this site are sourced “me”: her words, with a photo or an object she chooses.</span></div>`);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!input.value.trim()) { input.focus(); return; }
    check(input.value);
    done();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-slip], [data-slip-joke]').forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.slip === 'placeholder') { placeholder(); done(); return; }
      const text = b.querySelector('.slip__text')!.textContent!;
      const result = check(text);
      b.classList.remove('is-found', 'is-rejected');
      void b.offsetWidth;
      b.classList.add(result === 'found' ? 'is-found' : 'is-rejected');
      done();
    });
  });
}
