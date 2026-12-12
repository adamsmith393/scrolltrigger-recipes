# 04 Horizontal scroll

## What it is
A section pins to the viewport and vertical scroll drives a row of 5 panels sideways. Elements inside the panels have their own ScrollTriggers tied to that horizontal movement.

## Use it for
Case-study galleries, timelines, feature tours, any sequence that reads better left to right than top to bottom.

## The code
```ts
const distance = () => track.scrollWidth - window.innerWidth;

const scrollTween = gsap.to(track, {
  x: () => -distance(),
  ease: 'none',
  scrollTrigger: {
    trigger: section, start: 'top top', end: () => '+=' + distance(),
    pin: true, scrub: 0.6, invalidateOnRefresh: true,
  },
});

// A trigger inside a panel, driven by the horizontal movement:
gsap.fromTo(title, { yPercent: 40, opacity: 0 }, {
  yPercent: 0, opacity: 1,
  scrollTrigger: {
    trigger: panel, containerAnimation: scrollTween,
    start: 'left 75%', toggleActions: 'play none none reverse',
  },
});
```

## Reduced motion
The `reduce` branch returns early: no pin, no horizontal travel. The panels render as a normal vertical stack, all readable.

## Frame budget
Measured: **0% dropped frames**, p95 frame 16.7 ms, longest frame 16.8 ms.

_Headless Chrome on an Apple M2, 4× CPU throttle, one scripted scroll pass, median of 3 runs. Dropped = a frame interval over 25 ms (a missed 60 Hz refresh). Method: `npm run measure`._

## Gotchas

- **Inner animations need `containerAnimation`.** Panels move sideways, but the page scrolls vertically. A plain ScrollTrigger on an element inside the track measures its position against vertical scroll, so it fires at the wrong time, or never. Pass the horizontal tween as `containerAnimation` and `start`/`end` are measured along that tween, so `'left 75%'` means "left edge at 75% across the viewport".
- **The container tween must use `ease: 'none'`.** The mapping from scroll to horizontal position has to be linear, otherwise inner triggers drift out of sync with what is on screen.
- **Don't pin inside a `containerAnimation` trigger.** Only the outer trigger pins. Inner ones can toggle, scrub or call back, nothing more.
- **Compute distance from real widths, as a function.** `track.scrollWidth - innerWidth` is wrong the moment the window resizes or a font loads. Use function-based `x` and `end`, and set `invalidateOnRefresh: true` so ScrollTrigger re-reads them on every refresh.
- The track width comes from the panels (`width: max-content`, panels `80vw`), so adding a panel changes the scroll length automatically.
- The row layout is applied by a class added inside the matchMedia branch, so reverting restores the plain stack.
- Scroll length equals travel distance, so one pixel of scroll is one pixel of sideways movement. That feels natural; stretch `end` if you want it slower.
