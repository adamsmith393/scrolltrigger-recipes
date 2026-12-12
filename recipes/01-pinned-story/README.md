# 01 Pinned story

## What it is
A section pins to the viewport while 4 text steps hand over to each other on one scrubbed timeline, then unpins.

## Use it for
Process explainers, feature walkthroughs, "how it works" sections, anywhere a short sequence deserves the full screen.

## The code
```ts
const tl = gsap.timeline({
  defaults: { ease: 'none' },
  scrollTrigger: {
    trigger: section, start: 'top top', end: '+=300%',
    pin: true, scrub: 0.6, anticipatePin: 1,
  },
});

steps.forEach((step, i) => {
  if (i === 0) return;
  const t = i * 1.5;
  tl.fromTo(steps[i - 1], { opacity: 1, y: 0 }, { opacity: 0, y: -40, duration: 0.5 }, t)
    .fromTo(step, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5 }, t);
});
tl.to({}, { duration: 0.5 }); // hold the last step before unpinning
```

## Reduced motion
The `reduce` branch returns early: no pin, no scrub. The steps render as a normal stacked list, all readable.

## Frame budget
Measured: **0% dropped frames**, p95 frame 16.8 ms, longest frame 16.8 ms.

_Headless Chrome on an Apple M2, 4× CPU throttle, one scripted scroll pass, median of 3 runs. Dropped = a frame interval over 25 ms (a missed 60 Hz refresh). Method: `npm run measure`._

## Gotchas

- **Two `fromTo()`s on one element in a timeline.** Every middle step fades in, then out. `fromTo()` applies its start values the moment it's created (`immediateRender: true`), so the later fade-out would write `opacity: 1` onto steps that should be hidden at rest, and they'd overlap step 1. Set `immediateRender: false` on the second tween.
- One timeline owns the pin and every tween. Several ScrollTriggers fighting over one pinned element drift out of sync.
- The last step never fades out, and the timeline ends with a short hold, so the unpin lands on a finished state with no jump.
- Keep `pinSpacing` on (the default). Turning it off makes the next section slide under the pin.
- Pin distance (`+=300%`) sets the scroll speed per step. Tune it by feel, not by step count.
- The stacking CSS is applied by a class added inside the matchMedia branch, so reverting restores the plain list.
