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
TBD (measured by Adam: Chrome DevTools Performance, 4× CPU throttle, one full scroll pass; % frames over 16.7 ms and longest frame).

## Gotchas
- This uses `toggleActions`, not `scrub`, on purpose. A reveal is an event ("this arrived"), not a position. Scrubbing ties the wipe to scroll speed, so a fast flick shows a half-open image, and a user who stops mid-wipe sees a broken one. Played tweens always finish cleanly with a designed ease.
- `reverse` on leave-back keeps the page consistent when scrolling up; use `none` there if you want reveal-once.
- Clip-path animates on the compositor-friendly paint path, but large clipped images can still repaint. Keep blocks reasonably sized.
- Before JS runs the blocks are fully visible, so a very brief flash is possible on slow loads. Hide them with a class set early if that matters for your page.
