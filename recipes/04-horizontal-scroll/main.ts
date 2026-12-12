import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const section = document.querySelector<HTMLElement>('.hscroll')!;
const track = section.querySelector<HTMLElement>('.hscroll__track')!;
const panels = gsap.utils.toArray<HTMLElement>('.panel', section);

const mm = gsap.matchMedia();

mm.add(
  {
    motion: '(prefers-reduced-motion: no-preference)',
    reduce: '(prefers-reduced-motion: reduce)',
  },
  (ctx) => {
    // Reduced motion: panels stay a normal vertical stack. No pin, no horizontal travel.
    if (ctx.conditions?.reduce) return;

    section.classList.add('is-horizontal'); // lays the panels out in a row

    // Real distance, read from the DOM. A function so it is re-read on every refresh (resize, font load).
    const distance = () => track.scrollWidth - window.innerWidth;

    // The horizontal movement. ease 'none' is required: containerAnimation maps scroll to horizontal
    // position 1:1, and any easing would make the inner triggers fire at the wrong place.
    const scrollTween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => '+=' + distance(),
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true, // re-evaluates the function-based x and end above
        anticipatePin: 1,
      },
    });

    panels.forEach((panel) => {
      const title = panel.querySelector<HTMLElement>('.panel__title')!;
      const num = panel.querySelector<HTMLElement>('.panel__num')!;

      // Triggers inside the track use containerAnimation: start/end are measured along the horizontal
      // tween, so 'left 75%' means "when the panel's left edge reaches 75% across the viewport".
      gsap.fromTo(
        title,
        { yPercent: 40, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: panel,
            containerAnimation: scrollTween,
            start: 'left 75%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      // Scrubbed parallax: the numeral drifts against the track while its panel crosses the screen.
      gsap.fromTo(
        num,
        { xPercent: 25 },
        {
          xPercent: -25,
          ease: 'none',
          scrollTrigger: {
            trigger: panel,
            containerAnimation: scrollTween,
            start: 'left right',
            end: 'right left',
            scrub: true,
          },
        },
      );
    });

    // Runs on mm.revert(): tweens and the pin are reverted by matchMedia itself.
    return () => section.classList.remove('is-horizontal');
  },
);
