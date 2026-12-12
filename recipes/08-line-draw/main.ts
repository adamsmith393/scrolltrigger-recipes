import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const path = document.querySelector<SVGPathElement>('.draw')!;

const mm = gsap.matchMedia();

mm.add(
  {
    motion: '(prefers-reduced-motion: no-preference)',
    reduce: '(prefers-reduced-motion: reduce)',
  },
  (ctx) => {
    // Reduced motion: the path renders fully drawn, nothing is bound to scroll.
    if (ctx.conditions?.reduce) return;

    // One dash the length of the whole stroke; scrubbing the offset pulls it on.
    const length = path.getTotalLength();

    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });

    gsap.to(path, {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: path,
        start: 'top 80%',
        end: 'bottom 60%',
        scrub: true,
      },
    });
  },
);
