# 06 Parallax layers

## What it is
A scene of five depth layers (sun, far ridge, heading, mid hills, near hills) that move vertically at different rates while the scene crosses the viewport. Transform only, scrubbed.

## Use it for
Hero sections and storytelling intros where a flat page should feel like it has depth.

## The code
```ts
const tl = gsap.timeline({
  defaults: { ease: 'none' },
  scrollTrigger: {
    trigger: scene, start: 'top bottom', end: 'bottom top', scrub: true,
    onToggle: (self) => gsap.set(layers, { willChange: self.isActive ? 'transform' : 'auto' }),
  },
});

layers.forEach((layer) => {
  const depth = Number(layer.dataset.depth);   // 0.05 (sun) .. 1 (near)
  tl.fromTo(layer, { yPercent: -22 * depth }, { yPercent: 22 * depth }, 0);
});
```

## Reduced motion
The `reduce` branch returns early. The layers sit at rest in a composed still scene, with the heading fully readable.

## Frame budget
Measured: **0% dropped frames**, p95 frame 16.7 ms, longest frame 16.8 ms.

_Headless Chrome on an Apple M2, 4× CPU throttle, one scripted scroll pass, median of 3 runs. Dropped = a frame interval over 25 ms (a missed 60 Hz refresh). Method: `npm run measure`._

## Gotchas

- **Don't use `background-attachment: fixed`.** It looks like the cheap way to get parallax, but the browser has to repaint the background on every scroll step, it is ignored or broken on iOS Safari, and you can't give each layer its own speed. Real elements moved with `transform` are composited on the GPU and never repaint.
- **Animate `transform` only.** `yPercent` is a transform. Animating `top` or `margin` triggers layout on every frame. Big full-width layers make a repaint expensive, so keep them as simple shapes or pre-rendered images.
- **Overscan the layers.** Each layer is 180% of the scene height (`inset: -40% 0`), and each hill has a solid fill underneath so it never lifts off its base. Without that, moving a layer slides its edge into view and shows a gap. If you raise `TRAVEL`, raise the overscan with it.
- **`will-change` only while active.** Leaving `will-change: transform` on permanently keeps every layer in GPU memory for the life of the page. `onToggle` sets it when the scene enters and clears it when it leaves.
- **Speeds come from data, not code.** Each layer carries `data-depth`; one loop builds the timeline. Adding a layer means adding an element.
- **One trigger, one timeline.** Five separate ScrollTriggers would each compute their own start and end; one shared trigger keeps the layers locked together.
- Keep travel modest. Large depth differences are what make parallax feel nauseating; it should read as depth, not as movement.
