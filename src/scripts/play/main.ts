import { earn, initCard } from './card';
import { initArrival } from './arrival';
import { initBeagle } from './beagle';
import { initPetal } from './petal';
import { initGarden } from './garden';
import { initReview } from './review';
import { initCassandra } from './cassandra';
import { initPhotos } from './photos';
import { finePointer, reduced, replay } from './util';

export function boot() {
  const data = JSON.parse(document.getElementById('lab-data')?.textContent || 'null');
  const card = initCard();
  initIndex();
  if (data) {
    initArrival(data);
    initBeagle(data);
  }
  initGarden();
  initPetal();
  initReview();
  initCassandra();
  initCases();
  initPhotos();
  if (finePointer() && !reduced()) initEyes();

  // The card comes out once the visitor leaves the arrival.
  const hero = document.getElementById('top');
  if (hero) new IntersectionObserver(([en]) => { if (!en.isIntersecting) card.show(); }, { threshold: 0.35 }).observe(hero);
  initEmblems();

  // In the arrival the jar keeps the count and the shelf shows the stars, so the card stays out of the way.
  const cardEl = document.querySelector('[data-card]');
  if (hero && cardEl) new IntersectionObserver(([en]) => cardEl.classList.toggle('over-shelf', en.isIntersecting), { rootMargin: '0px 0px -30% 0px' }).observe(hero);

  console.info(
    '%cFound the console. Every claim on this site has a source, including this one: https://github.com/starstarrr/Profolio',
    'font: 12px/1.5 monospace; color: #0d1f19; background: #ffdd4a; padding: 2px 6px;',
  );
}

function initIndex() {
  const dlg = document.querySelector<HTMLDialogElement>('[data-index]');
  const opener = document.querySelector<HTMLButtonElement>('[data-index-open]');
  if (!dlg || !opener) return;
  opener.addEventListener('click', () => { dlg.showModal(); opener.setAttribute('aria-expanded', 'true'); });
  dlg.addEventListener('close', () => opener.setAttribute('aria-expanded', 'false'));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.querySelectorAll('[data-index-close]').forEach((el) => el.addEventListener('click', () => dlg.close()));
}

// The fold-out case on each station after BeagleDocs (BeagleDocs handles its own).
function initCases() {
  document.querySelectorAll<HTMLElement>('[data-station]:not([data-station="beagledocs"])').forEach((st) => {
    const btn = st.querySelector<HTMLButtonElement>('[data-case-toggle]');
    const panel = btn && document.getElementById(btn.getAttribute('aria-controls')!);
    if (!btn || !panel) return;
    btn.addEventListener('click', () => {
      const open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.querySelector('[data-case-label]')!.textContent = open ? 'Close the case' : 'Open the case';
      btn.querySelector('[aria-hidden]')!.textContent = open ? '−' : '+';
      if (open) { earn(st.dataset.station!); replay(panel, 'unfold'); }
    });
  });
}

// Each station's object lands on its mat the first time the station comes into view, and again when
// the visitor picks that object on the shelf.
function initEmblems() {
  if (reduced()) return;
  const emblems = [...document.querySelectorAll<HTMLElement>('[data-station] .emblem')];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      replay(en.target, 'landed');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -25% 0px' });
  emblems.forEach((e) => io.observe(e));
  document.querySelectorAll<HTMLAnchorElement>('.shelf .toy').forEach((a) => {
    a.addEventListener('click', () => {
      const e = document.querySelector<HTMLElement>(`${a.getAttribute('href')} .emblem`);
      if (!e) return;
      io.unobserve(e);
      e.classList.remove('landed');
      e.style.opacity = '0';
      // Land once the scroll has (roughly) arrived.
      setTimeout(() => { e.style.opacity = ''; replay(e, 'landed'); }, 650);
    });
  });
}

// The beagles watch the pointer.
function initEyes() {
  const dogs = [...document.querySelectorAll<SVGElement>('[data-beagle]')];
  let px = 0, py = 0, queued = false;
  addEventListener('pointermove', (e) => {
    px = e.clientX; py = e.clientY;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      for (const d of dogs) {
        const r = d.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const cx = r.left + r.width / 2, cy = r.top + r.height * 0.3;
        const a = Math.atan2(py - cy, px - cx);
        const k = Math.min(1, Math.hypot(px - cx, py - cy) / 300);
        d.style.setProperty('--ex', `${(Math.cos(a) * 4 * k).toFixed(2)}px`);
        d.style.setProperty('--ey', `${(Math.sin(a) * 3.5 * k).toFixed(2)}px`);
      }
    });
  }, { passive: true });
}
