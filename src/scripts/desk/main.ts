import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initCard } from './card';
import { initArrival } from './arrival';
import { initBeagle } from './beagle';
import { reduced } from './util';

gsap.registerPlugin(ScrollTrigger);

export function boot() {
  const data = JSON.parse(document.getElementById('lab-data')?.textContent || 'null');
  const card = initCard();

  // Header hairline once the page moves.
  const head = document.querySelector('.dk-head');
  const onScroll = () => head?.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  initIndex();
  initNotes();

  if (data) {
    initArrival(data, card.show);
    initBeagle(data);
  }

  // The card comes onto the desk once the visitor leaves the arrival.
  const arrival = document.getElementById('top');
  if (arrival) {
    new IntersectionObserver(([en]) => { if (!en.isIntersecting) card.show(); }, { threshold: 0.35 }).observe(arrival);
  }

  if (!reduced()) choreograph();

  console.info(
    '%cFound the console. Every claim on this site has a source, including this one: https://github.com/starstarrr/Profolio',
    'font: 12px/1.5 monospace; color: #1b2320; background: #ffdd4a; padding: 2px 6px;',
  );
}

function choreograph() {
  // Arrival: the card and the question are laid on the desk once.
  gsap.from('[data-enter]', { y: 18, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.12, delay: 0.05 });
  gsap.from('.slip', { y: 10, autoAlpha: 0, duration: 0.6, ease: 'expo.out', stagger: 0.05, delay: 0.45 });

  // The folder slides onto the desk as you scroll to it, and the arrival steps back under it.
  const folder = document.querySelector('[data-folder]');
  if (folder) {
    gsap.fromTo(folder, { y: 80, rotation: 0.6 }, {
      y: 0, rotation: 0, ease: 'none',
      scrollTrigger: { trigger: folder, start: 'top bottom', end: 'top 35%', scrub: 0.6 },
    });
    gsap.to('.arrival__grid', {
      autoAlpha: 0.5, scale: 0.985, ease: 'none',
      scrollTrigger: { trigger: folder, start: 'top 85%', end: 'top 25%', scrub: 0.6 },
    });
    // The three documents are dealt onto the folder, once.
    gsap.from('[data-doc]', {
      y: 40, autoAlpha: 0, duration: 0.8, ease: 'expo.out', stagger: 0.12,
      scrollTrigger: { trigger: '[data-docs]', start: 'top 80%', once: true },
    });
  }
}

function initIndex() {
  const dlg = document.querySelector<HTMLDialogElement>('[data-index]');
  const opener = document.querySelector<HTMLButtonElement>('[data-index-open]');
  if (!dlg || !opener) return;
  opener.addEventListener('click', () => {
    dlg.showModal();
    opener.setAttribute('aria-expanded', 'true');
  });
  dlg.addEventListener('close', () => {
    opener.setAttribute('aria-expanded', 'false');
  });
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close(); // backdrop
  });
  dlg.querySelectorAll('[data-index-close]').forEach((el) => el.addEventListener('click', () => dlg.close()));
}

function initNotes() {
  document.querySelectorAll<HTMLButtonElement>('[data-note]').forEach((btn) => {
    const body = document.getElementById(btn.getAttribute('aria-controls')!)!;
    btn.addEventListener('click', () => {
      const open = body.hidden;
      body.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.querySelector('.note__more')!.lastChild!.textContent = open ? ' Fold the note' : ' Read the note';
      if (open && !reduced()) gsap.from(body, { autoAlpha: 0, y: -8, duration: 0.4, ease: 'expo.out' });
    });
  });
}
