// Reading card state: which stops the visitor has tried, and the made-up claims caught.
// Kept in localStorage; "Clear" resets it. No points, levels or badges.

const KEY = 'xm-reading-card';
type State = { stars: string[]; rejected: number };
const STOPS = ['beagledocs', 'petalpal', 'reviewlens', 'cassandra-log-lab', 'me'];

let state: State = load();
const subs = new Set<(s: State, change?: { star?: string; rejected?: boolean }) => void>();

function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '');
    if (Array.isArray(s.stars) && typeof s.rejected === 'number') return s;
  } catch {}
  return { stars: [], rejected: 0 };
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}
function emit(change?: { star?: string; rejected?: boolean }) {
  save();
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
export function onCard(fn: (s: State, change?: { star?: string; rejected?: boolean }) => void) {
  subs.add(fn);
  fn(state);
}

export function initCard() {
  const card = document.querySelector<HTMLElement>('[data-card]');
  if (!card) return { show: () => {} };
  const toggle = card.querySelector<HTMLButtonElement>('[data-card-toggle]')!;
  const panel = card.querySelector<HTMLElement>('#card-panel')!;
  const sr = card.querySelector<HTMLElement>('[data-card-sr]')!;

  const show = () => {
    if (card.dataset.state === 'shown') return;
    card.dataset.state = 'shown';
  };
  if (state.stars.length || state.rejected) show();

  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    panel.classList.toggle('open', open);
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
        if (change?.star === id) {
          el.classList.remove('just');
          void (el as HTMLElement).getBoundingClientRect();
          el.classList.add('just');
        }
      });
    });
    card.querySelectorAll('[data-count]').forEach((el) => (el.textContent = String(s.rejected)));
    sr.textContent = `Reading card: ${s.stars.length} of ${STOPS.length} stops visited, ${s.rejected} made-up claims caught`;
    if (change) {
      show();
      card.classList.remove('is-tucked');
      card.classList.remove('nudge');
      void card.offsetWidth;
      card.classList.add('nudge');
    }
  });

  // Tuck the card while the visitor reads downwards; bring it back on scroll up.
  let lastY = window.scrollY;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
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
      const a = links.find((l) => l.dataset.cardLink === (en.target as HTMLElement).id);
      if (a) a.setAttribute('aria-current', String(en.isIntersecting));
    });
  }, { rootMargin: '-40% 0px -40% 0px' });
  links.forEach((l) => { const t = document.getElementById(l.dataset.cardLink!); if (t) io.observe(t); });

  return { show };
}
