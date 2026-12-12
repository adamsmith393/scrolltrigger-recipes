import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const heading = document.querySelector<HTMLElement>('.wipe__heading')!;
const fills = gsap.utils.toArray<HTMLElement>('.fill', heading);

const mm = gsap.matchMedia();

mm.add(
  {
    motion: '(prefers-reduced-motion: no-preference)',
    reduce: '(prefers-reduced-motion: reduce)',
  },
  (ctx) => {
    // Reduced motion: the full-colour overlay stays uncovered, so the text is simply readable.
    if (ctx.conditions?.reduce) return;

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: heading,
        start: 'top 80%',
        end: 'bottom 40%',
        scrub: true,
      },
    });

    // Lines wipe one after another, each clipped from the right edge inwards.
    fills.forEach((fill) => {
      tl.fromTo(fill, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 });
    });
  },
);
