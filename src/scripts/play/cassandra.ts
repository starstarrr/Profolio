// Station 4, Cassandra log lab: replays the run recorded on 2026-11-10 (data/stations.ts), one real
// command at a time, with the real log lines appearing when the sped-up clock reaches them.
import { cassandra, type Step } from '../../data/stations';
import { earn } from './card';
import { esc, reduced, replay } from './util';

const SPEED = 10;
const clockText = (sec: number) => {
  const whole = Math.floor(sec);
  const m = 25 + Math.floor(whole / 60);
  const s = whole % 60;
  const ms = Math.floor((sec - whole) * 1000);
  return `19:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
};

export function initCassandra() {
  const root = document.querySelector<HTMLElement>('[data-station="cassandra-log-lab"]');
  if (!root) return;
  const steps = cassandra.steps;
  const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-step]')];
  const lis = [...root.querySelectorAll<HTMLElement>('[data-step-li]')];
  const tape = root.querySelector<HTMLElement>('[data-tape]')!;
  const empty = root.querySelector<HTMLElement>('[data-tape-empty]')!;
  const warnOnly = root.querySelector<HTMLInputElement>('[data-warn-only]')!;
  const clock = root.querySelector<HTMLElement>('[data-clock]')!;
  const since = root.querySelector<HTMLElement>('[data-since]')!;
  const note = root.querySelector<HTMLElement>('[data-cs-note]')!;
  const readout = root.querySelector<HTMLElement>('[data-readout]')!;
  const hints = root.querySelector<HTMLElement>('[data-hints]')!;
  const hintBytes = root.querySelector<HTMLElement>('[data-hint-bytes]')!;
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-cs-reset]')!;
  const node = (n: number) => root.querySelector<HTMLElement>(`[data-cnode="${n}"]`)!;
  const link = (a: number, b: number) => root.querySelector<SVGLineElement>(`[data-edge="${Math.min(a, b)}-${Math.max(a, b)}"]`)!;
  let next = 0;
  let running = false;
  let timers: number[] = [];

  const say = (n: number, html: string) => { const el = node(n).querySelector<HTMLElement>('[data-say]')!; el.innerHTML = html; replay(el, 'on'); };

  function effect(code: string) {
    const [what, a, b] = code.split(':');
    if (what === 'down') {
      node(+a).classList.add('is-down');
      node(+a).querySelector<HTMLElement>('[data-say]')!.classList.remove('on');
      [1, 2, 3].filter((x) => x !== +a).forEach((x) => link(+a, x).classList.add('quiet'));
    } else if (what === 'sees') {
      say(+a, `node${b} is <b>DOWN</b>`);
      link(+a, +b).classList.add('broken');
    } else if (what === 'read') {
      readout.className = `readout on ${a === 'ok' ? 'ok' : 'fail'}`;
      readout.innerHTML = a === 'ok' ? '<b>QUORUM read OK</b>2 of 3 replicas · 112 ms' : '<b>Unavailable</b>needs 2 replicas, 1 alive';
    } else if (what === 'hints') {
      hints.hidden = false;
      hintBytes.textContent = `${Number(a).toLocaleString('en-US')} B for node3`;
      replay(hints, 'pop');
    } else if (what === 'boot') {
      node(+a).classList.remove('is-down');
      node(+a).classList.add('is-booting');
    } else if (what === 'up') {
      node(+a).classList.remove('is-booting');
      say(1, `node${a} is <b class="up">UP</b>`);
      [1, 2, 3].filter((x) => x !== +a).forEach((x) => link(+a, x).classList.remove('quiet', 'broken'));
    } else if (what === 'handoff') {
      hints.classList.add('flying');
      setTimeout(() => { hints.hidden = true; hints.classList.remove('flying'); say(3, 'got the <b>hints</b>'); }, reduced() ? 0 : 700);
    } else if (what === 'count') {
      readout.className = 'readout on ok';
      readout.innerHTML = '<b>count(*) at ONE on node3: 300</b>every read step ran on node3';
    }
  }

  function print(l: Step['lines'][number]) {
    const li = document.createElement('li');
    li.className = `tl tl--${l.level.toLowerCase()}`;
    li.dataset.level = l.level;
    li.innerHTML = `<span class="tl__who">${l.node ? `node${l.node}` : l.level === 'CMD' ? '$' : '→'}</span><span class="tl__txt">${esc(l.text)}</span>`;
    tape.append(li);
    empty.hidden = true;
    applyFilter();
    tape.scrollTop = tape.scrollHeight;
  }

  function applyFilter() {
    const only = warnOnly.checked;
    tape.querySelectorAll<HTMLElement>('.tl').forEach((li) => { li.hidden = only && ['DEBUG', 'INFO'].includes(li.dataset.level!); });
    const server = [...tape.querySelectorAll<HTMLElement>('.tl')].filter((li) => li.dataset.level !== 'CMD' && li.dataset.level !== 'OUT');
    let msg = tape.querySelector<HTMLElement>('.tl--none');
    if (only && server.length && server.every((li) => li.hidden)) {
      if (!msg) { msg = document.createElement('li'); msg.className = 'tl tl--none'; tape.append(msg); }
      msg.textContent = `${server.length} server lines hidden, including the failed read. Nothing in this run was logged at WARN or above.`;
    } else msg?.remove();
  }
  warnOnly.addEventListener('change', applyFilter);

  function run(i: number) {
    if (running || i !== next) return;
    running = true;
    const s = steps[i];
    btns[i].disabled = true;
    lis[i].classList.add('is-now');
    note.textContent = `${s.label}, ${s.at} UTC…`;
    const end = Math.max(...s.lines.map((l) => l.t), ...s.effects.map((e) => e.t));
    const k = reduced() ? 0 : 1000 / SPEED;
    s.lines.forEach((l) => timers.push(window.setTimeout(() => print(l), l.t * k)));
    s.effects.forEach((e) => timers.push(window.setTimeout(() => effect(e.do), e.t * k)));
    const t0 = performance.now();
    const tick = () => {
      const t = Math.min(end, ((performance.now() - t0) / 1000) * SPEED);
      clock.textContent = clockText(s.clock + (reduced() ? end : t));
      since.textContent = `+${(reduced() ? end : t).toFixed(1)} s since: ${s.label.toLowerCase()}`;
      if (!reduced() && t < end) requestAnimationFrame(tick);
    };
    tick();
    timers.push(window.setTimeout(() => {
      running = false;
      lis[i].classList.remove('is-now');
      lis[i].classList.add('is-done');
      note.innerHTML = `${esc(s.note)} <a class="ulink" href="${s.src}" rel="noopener">See the run</a>`;
      next = i + 1;
      if (btns[next]) btns[next].disabled = false;
      else resetBtn.hidden = false;
      earn('cassandra-log-lab');
    }, end * k + 120));
  }

  btns.forEach((b, i) => b.addEventListener('click', () => run(i)));
  // The nodes are buttons too, for the two knocks.
  [[3, 'kill3'], [2, 'kill2']].forEach(([n, id]) => {
    const el = node(n as number);
    el.addEventListener('click', () => { const i = steps.findIndex((s) => s.id === id); if (i === next) run(i); });
  });

  resetBtn.addEventListener('click', () => {
    timers.forEach(clearTimeout);
    timers = [];
    running = false;
    next = 0;
    tape.innerHTML = '';
    empty.hidden = false;
    readout.className = 'readout';
    readout.innerHTML = '';
    hints.hidden = true;
    [1, 2, 3].forEach((n) => { node(n).classList.remove('is-down', 'is-booting'); node(n).querySelector('[data-say]')!.classList.remove('on'); });
    root.querySelectorAll('.ring__links line').forEach((l) => l.classList.remove('quiet', 'broken'));
    btns.forEach((b, i) => (b.disabled = i > 0));
    lis.forEach((l) => l.classList.remove('is-done', 'is-now'));
    clock.textContent = '19:25:00.000';
    since.textContent = '';
    note.textContent = 'The real run started with node3. Knock it over.';
    resetBtn.hidden = true;
    btns[0].focus();
  });
}
