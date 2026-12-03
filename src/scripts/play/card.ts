// Reading card state: which stops the visitor has tried, and the made-up claims caught.
// Kept in localStorage; "Clear" resets it. No points, levels or badges.

const KEY = 'xm-reading-card';
type State = { stars: string[]; rejected: number };
type Change = { star?: string; rejected?: boolean };
export const STOPS = ['beagledocs', 'petalpal', 'reviewlens', 'cassandra-log-lab', 'me'];

let state: State = load();
const subs = new Set<(s: State, change?: Change) => void>();

function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '');
    if (Array.isArray(s.stars) && typeof s.rejected === 'number') return { stars: s.stars.filter((x: string) => STOPS.includes(x)), rejected: s.rejected };
  } catch {}
  return { stars: [], rejected: 0 };
}
function emit(change?: Change) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  subs.forEach((fn) => fn(state, change));
}

export const cardState = () => state;
export function earn(stop: string) {
  if (!STOPS.includes(stop) || state.stars.includes(stop)) return;
  state = { ...state, stars: [...state.stars, stop] };
  emit({ star: stop });
}
export function reject() {
  state = { ...state, rejected: state.rejected + 1 };
  emit({ rejected: true });
  return state.rejected;
}
export function clearCard() {
  state = { stars: [], rejected: 0 };
  emit();
}
export function onCard(fn: (s: State, change?: Change) => void) {
  subs.add(fn);
  fn(state);
}

export function initCard() {
  const card = document.querySelector<HTMLElement>('[data-card]');
  if (!card) return { show: () => {} };
  const toggle = card.querySelector<HTMLButtonElement>('[data-card-toggle]')!;
  const panel = card.querySelector<HTMLElement>('#card-panel')!;
  const sr = card.querySelector<HTMLElement>('[data-card-sr]')!;

  const show = () => { card.dataset.state = 'shown'; };
  if (state.stars.length || state.rejected) show();

  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open) card.classList.remove('is-tucked');
  };
  toggle.addEventListener('click', () => setOpen(panel.hidden !== false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) { setOpen(false); toggle.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (!panel.hidden && !card.contains(e.target as Node)) setOpen(false);
  });
  panel.querySelectorAll('a[data-card-link]').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  card.querySelector('[data-card-clear]')!.addEventListener('click', () => clearCard());

  onCard((s, change) => {
    STOPS.forEach((id) => {
      card.querySelectorAll(`[data-star="${id}"]`).forEach((el) => {
        el.classList.toggle('is-earned', s.stars.includes(id));
        if (change?.star === id) { el.classList.remove('just'); void (el as HTMLElement).getBoundingClientRect(); el.classList.add('just'); }
      });
      document.querySelector(`[data-toy="${id}"]`)?.classList.toggle('is-earned', s.stars.includes(id));
    });
    card.querySelectorAll('[data-count]').forEach((el) => (el.textContent = String(s.rejected)));
    sr.textContent = `Reading card: ${s.stars.length} of ${STOPS.length} stops visited, ${s.rejected} made-up claims caught`;
    if (change) {
      show();
      card.classList.remove('is-tucked', 'nudge');
      void card.offsetWidth;
      card.classList.add('nudge');
    }
  });

  // Tuck the card while the visitor reads downwards; it comes back on scroll up, focus or a new star.
  let lastY = scrollY;
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      if (panel.hidden && Math.abs(y - lastY) > 24) {
        card.classList.toggle('is-tucked', y > lastY && y > 200);
        lastY = y;
      }
      ticking = false;
    });
  }, { passive: true });

  // Where am I: mark the stop in view.
  const links = [...card.querySelectorAll<HTMLAnchorElement>('a[data-card-link]')];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      links.filter((l) => l.dataset.cardLink === (en.target as HTMLElement).id).forEach((a) => a.setAttribute('aria-current', String(en.isIntersecting)));
    });
  }, { rootMargin: '-40% 0px -40% 0px' });
  new Set(links.map((l) => l.dataset.cardLink!)).forEach((id) => { const t = document.getElementById(id); if (t) io.observe(t); });

  return { show };
}
