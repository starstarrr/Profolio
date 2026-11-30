// The signature: the source pane follows the claim being read. One driver per reader: the active
// claim (from scroll, or from hover and focus on a claim). Swapping sources replays "locate and
// mark": the lines rise into place, then the highlighter sweeps the matched span.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, ease, isMobile, prefersReducedMotion } from '../engine';

gsap.registerPlugin(ScrollTrigger);

/** Sweep the highlighter across the marked lines of one figure. */
export function sweep(fig: Element, delay = 0) {
  const hls = fig.querySelectorAll<HTMLElement>('.ln__hl');
  if (!hls.length || prefersReducedMotion()) return gsap.timeline();
  return gsap.timeline({ delay })
    .fromTo(hls, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: ease.mark, stagger: 0.12 });
}

function locate(fig: Element) {
  const lines = fig.querySelectorAll<HTMLElement>('.src__code .ln');
  const tl = gsap.timeline();
  tl.fromTo(lines, { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: ease.soft, stagger: 0.018 });
  tl.add(sweep(fig), '-=0.15');
  return tl;
}

export function startSources() {
  onPage(({ intro }) => {
    const off: (() => void)[] = [];

    // Standalone figures (hero, 404): the sweep is part of the page intro.
    document.querySelectorAll('[data-sweep-intro] .src').forEach((fig) => {
      if (prefersReducedMotion()) return;
      gsap.set(fig.querySelectorAll('.ln__hl'), { clipPath: 'inset(0 100% 0 0)' });
      intro.add(sweep(fig), 0.55);
    });

    // Phone disclosures: sweep when opened.
    document.querySelectorAll<HTMLDetailsElement>('.claim details').forEach((d) => {
      const fn = () => { if (d.open) sweep(d); };
      d.addEventListener('toggle', fn);
      off.push(() => d.removeEventListener('toggle', fn));
    });

    document.querySelectorAll<HTMLElement>('[data-reader]').forEach((reader) => {
      const figs = new Map<string, HTMLElement>();
      reader.querySelectorAll<HTMLElement>('.pane .src').forEach((f) => figs.set(f.dataset.src!, f));
      const claims = [...reader.querySelectorAll<HTMLElement>('[data-claim]')];
      let current = claims[0]?.dataset.source ?? '';
      let currentClaim = claims[0] ?? null;
      let running: gsap.core.Timeline | null = null;

      // Marks are revealed by the sweep; the first pane figure sweeps when the reader enters.
      if (!prefersReducedMotion()) figs.forEach((f) => gsap.set(f.querySelectorAll('.ln__hl'), { clipPath: 'inset(0 100% 0 0)' }));

      const activate = (claim: HTMLElement) => {
        if (claim !== currentClaim) {
          currentClaim?.classList.remove('is-current');
          claim.classList.add('is-current');
          currentClaim = claim;
        }
        const id = claim.dataset.source!;
        if (id === current) return;
        const prev = figs.get(current);
        const next = figs.get(id);
        current = id;
        if (!next) return;
        running?.progress(1);
        prev?.classList.remove('is-active');
        next.classList.add('is-active');
        if (prefersReducedMotion()) return;
        if (prev) gsap.set(prev.querySelectorAll('.ln__hl'), { clipPath: 'inset(0 100% 0 0)' });
        running = locate(next);
      };

      if (!isMobile()) {
        const first = figs.get(current);
        if (first && !prefersReducedMotion()) {
          const st = ScrollTrigger.create({ trigger: reader, start: 'top 70%', once: true, onEnter: () => { sweep(first); } });
          off.push(() => st.kill());
        }
        claims.forEach((claim) => {
          const st = ScrollTrigger.create({
            trigger: claim,
            start: 'top 58%',
            end: 'bottom 58%',
            onToggle: (self) => { if (self.isActive) activate(claim); },
          });
          const enter = () => activate(claim);
          claim.addEventListener('pointerenter', enter);
          claim.addEventListener('focusin', enter);
          off.push(() => {
            st.kill();
            claim.removeEventListener('pointerenter', enter);
            claim.removeEventListener('focusin', enter);
          });
        });
      }
    });

    return () => off.forEach((f) => f());
  });
}
