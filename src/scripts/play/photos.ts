// "Source: me": every photo (the polaroid and the taped snapshots) opens large in one lightbox.
// Arrow keys and the buttons step through all of them; Esc, the close button or the backdrop closes it.
import { earn } from './card';
import { replay } from './util';

export function initPhotos() {
  const dlg = document.querySelector<HTMLDialogElement>('[data-lb]');
  const photos = [...document.querySelectorAll<HTMLButtonElement>('[data-photo]')];
  if (!dlg || !photos.length) return;
  const img = dlg.querySelector<HTMLImageElement>('[data-lb-img]')!;
  const title = dlg.querySelector<HTMLElement>('[data-lb-title]')!;
  const alt = dlg.querySelector<HTMLElement>('[data-lb-alt]')!;
  const count = dlg.querySelector<HTMLElement>('[data-lb-count]')!;
  let at = 0;

  const show = (n: number) => {
    at = (n + photos.length) % photos.length;
    const d = photos[at].dataset;
    img.width = Number(d.w);
    img.height = Number(d.h);
    img.src = d.full!;
    img.alt = d.alt!;
    title.textContent = d.title!;
    alt.textContent = d.alt!;
    count.textContent = `${at + 1} / ${photos.length}`;
    replay(img, 'swap');
  };

  photos.forEach((b, n) => b.addEventListener('click', () => {
    show(n);
    dlg.showModal();
    earn('me');
  }));
  dlg.querySelector('[data-lb-prev]')!.addEventListener('click', () => show(at - 1));
  dlg.querySelector('[data-lb-next]')!.addEventListener('click', () => show(at + 1));
  dlg.querySelector('[data-lb-close]')!.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); }
  });
}
