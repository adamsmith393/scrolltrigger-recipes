import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const grid = document.querySelector<HTMLElement>('.grid')!;
const HIDDEN = { opacity: 0, y: 40 };

// Cards per row, read from the live grid so a batch is one row at any width.
const columns = () => getComputedStyle(grid).gridTemplateColumns.split(' ').length;

const mm = gsap.matchMedia();

mm.add(
  {
    motion: '(prefers-reduced-motion: no-preference)',
    reduce: '(prefers-reduced-motion: reduce)',
  },
  (ctx) => {
    // Reduced motion: every card stays visible, nothing is hidden or bound to scroll.
    if (ctx.conditions?.reduce) return;

    // Hide from JS, not CSS: without JS (or in the reduce branch) the cards are simply visible.
    gsap.set('.card', HIDDEN);

    ScrollTrigger.batch('.card', {
      start: 'top 90%',
      interval: 0.1, // collect everything that enters within 0.1s into one batch
      batchMax: columns, // at most one row per batch; function re-evaluated on refresh
      // Already in view on load: onEnter fires on the first update, so those cards reveal at once.
      onEnter: (batch) =>
        gsap.fromTo(batch, HIDDEN, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1, overwrite: true }),
      // Scrolling back up past a card: reset it so the reveal replays on the way down.
      onLeaveBack: (batch) => gsap.set(batch, { ...HIDDEN, overwrite: true }),
    });
  },
);
