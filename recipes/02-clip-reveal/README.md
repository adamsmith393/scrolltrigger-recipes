# 02 Clip reveal

## What it is
Image blocks wipe in with an animated `clip-path: inset()` as they enter the viewport, alternating direction.

## Use it for
Case-study grids, gallery sections, editorial layouts where each image should arrive with some weight.

## The code
```ts
const HIDDEN = {
  up: 'inset(100% 0% 0% 0%)',
  left: 'inset(0% 100% 0% 0%)',
};

gsap.fromTo(media,
  { clipPath: HIDDEN[dir] },
  {
    clipPath: 'inset(0% 0% 0% 0%)',
    duration: 1.1, ease: 'power3.out',
    scrollTrigger: { trigger: block, start: 'top 80%', toggleActions: 'play none none reverse' },
  });
```

## Reduced motion
The `reduce` branch returns early. Blocks keep their default unclipped state and nothing is bound to scroll.

## Frame budget
Measured: **0.3% dropped frames**, p95 frame 16.8 ms, longest frame 116.6 ms. One long frame (~117 ms) showed up in 2 of 3 runs and not on a re-run: the first paint of a large clip-path layer as a reveal starts. Adding `will-change: clip-path` to `.media` is the usual fix if it shows on a real device.

_Headless Chrome on an Apple M2, 4× CPU throttle, one scripted scroll pass, median of 3 runs. Dropped = a frame interval over 25 ms (a missed 60 Hz refresh). Method: `npm run measure`._

## Gotchas
- This uses `toggleActions`, not `scrub`, on purpose. A reveal is an event ("this arrived"), not a position. Scrubbing ties the wipe to scroll speed, so a fast flick shows a half-open image, and a user who stops mid-wipe sees a broken one. Played tweens always finish cleanly with a designed ease.
- `reverse` on leave-back keeps the page consistent when scrolling up; use `none` there if you want reveal-once.
- Clip-path animates on the compositor-friendly paint path, but large clipped images can still repaint. Keep blocks reasonably sized.
- Before JS runs the blocks are fully visible, so a very brief flash is possible on slow loads. Hide them with a class set early if that matters for your page.
