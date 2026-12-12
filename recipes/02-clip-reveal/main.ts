import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Start (fully clipped) inset per direction. End is always inset(0 0 0 0).
const HIDDEN = {
  up: 'inset(100% 0% 0% 0%)', // top edge closes down to the bottom: reveals upward
  left: 'inset(0% 100% 0% 0%)', // right edge closes to the left: reveals rightward
} as const;

const mm = gsap.matchMedia();

mm.add(
  {
    motion: '(prefers-reduced-motion: no-preference)',
    reduce: '(prefers-reduced-motion: reduce)',
  },
  (ctx) => {
    // Reduced motion: blocks stay fully visible, nothing is bound to scroll.
    if (ctx.conditions?.reduce) return;

    gsap.utils.toArray<HTMLElement>('.block').forEach((block) => {
      const media = block.querySelector<HTMLElement>('.media')!;
      const dir = block.dataset.reveal === 'left' ? 'left' : 'up';

      gsap.fromTo(
        media,
        { clipPath: HIDDEN[dir] },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: block,
            start: 'top 80%',
            // play on enter, reverse on leaving back up; nothing on the way down past it
            toggleActions: 'play none none reverse',
          },
        },
      );
    });
  },
);
