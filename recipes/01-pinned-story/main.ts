import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const section = document.querySelector<HTMLElement>('.story')!;
const steps = gsap.utils.toArray<HTMLElement>('.step', section);
const bar = section.querySelector<HTMLElement>('.story__bar')!;

const mm = gsap.matchMedia();

mm.add(
  {
    motion: '(prefers-reduced-motion: no-preference)',
    reduce: '(prefers-reduced-motion: reduce)',
  },
  (ctx) => {
    // Reduced motion: leave the plain stacked list. No pin, no scrub.
    if (ctx.conditions?.reduce) return;

    section.classList.add('is-pinned'); // stacks the steps on top of each other

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: '+=300%', // scroll distance = 3x viewport height
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
      },
    });

    steps.forEach((step, i) => {
      if (i === 0) return; // first step is visible at rest
      const t = i * 1.5;
      // immediateRender: false. A fromTo in a timeline writes its start state at creation, so without
      // this the outgoing tween would set opacity:1 on every middle step before the user scrolls.
      tl.fromTo(steps[i - 1]!, { opacity: 1, y: 0 }, { opacity: 0, y: -40, duration: 0.5, immediateRender: false }, t)
        .fromTo(step, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5 }, t);
    });

    tl.to({}, { duration: 0.5 }); // hold the last step before unpinning
    tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: tl.duration() }, 0);

    // Runs on mm.revert(): the timeline and pin are reverted by matchMedia itself.
    return () => section.classList.remove('is-pinned');
  },
);
