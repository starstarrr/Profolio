// Global motion: runs once on the client, before the first page initializes.
// No loader: recruiters open this on phones, so the first frame is the real page.
import { gsap } from 'gsap';
import { setTransition, ease } from '../engine';
import { startSources } from './sources';

export function setupMotion() {
  // Page transition: a highlighter band sweeps across, left to right, then leaves to the right.
  setTransition({
    leave: (c) => gsap.timeline()
      .set(c, { autoAlpha: 1 })
      .fromTo(c.querySelector('.curtain__panel'), { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 0.6, ease: ease.mark }),
    enter: (c) => gsap.timeline()
      .set(c.querySelector('.curtain__panel'), { transformOrigin: 'right center' })
      .to(c.querySelector('.curtain__panel'), { scaleX: 0, duration: 0.7, ease: ease.mark })
      .set(c, { autoAlpha: 0 }),
  });

  startSources();
}
