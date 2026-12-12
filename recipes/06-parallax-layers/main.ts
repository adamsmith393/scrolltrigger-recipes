import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const scene = document.querySelector<HTMLElement>('.scene')!;
const layers = gsap.utils.toArray<HTMLElement>('.layer', scene);

// Max travel in % of the layer's own height, at depth 1. Layers overscan by 40% of the scene each side
// (see style.css) and are 1.8x the scene's height, so 22% x 1.8 = 39.6% of the scene: just inside.
const TRAVEL = 22;

const mm = gsap.matchMedia();

mm.add(
  {
    motion: '(prefers-reduced-motion: no-preference)',
    reduce: '(prefers-reduced-motion: reduce)',
  },
  (ctx) => {
    // Reduced motion: layers stay at rest, a still composed scene.
    if (ctx.conditions?.reduce) return;

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: scene,
        start: 'top bottom', // scene enters at the bottom...
        end: 'bottom top', // ...and is gone at the top
        scrub: true,
        // Promote layers to their own compositor layers only while the scene is on screen.
        onToggle: (self) => gsap.set(layers, { willChange: self.isActive ? 'transform' : 'auto' }),
      },
    });

    // One element per tween, all at time 0, so every layer runs the full length of the scrub.
    layers.forEach((layer) => {
      const depth = Number(layer.dataset.depth ?? 0);
      tl.fromTo(layer, { yPercent: -TRAVEL * depth }, { yPercent: TRAVEL * depth }, 0);
    });

    return () => gsap.set(layers, { clearProps: 'willChange' });
  },
);
