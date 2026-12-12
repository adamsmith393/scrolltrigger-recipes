# 07 Batch reveal

## What it is
A grid of 24 cards revealed with `ScrollTrigger.batch()`: cards that enter at about the same time are grouped, and each group animates in with a stagger. Scrolling back up resets them so the reveal replays.

## Use it for
Card grids, galleries, logo walls, feature lists. Anywhere one trigger per item would be wasteful and every item revealing alone would look jittery.

## The code
```ts
gsap.set('.card', { opacity: 0, y: 40 });

ScrollTrigger.batch('.card', {
  start: 'top 90%',
  interval: 0.1,
  batchMax: () => columns(),            // one row at a time
  onEnter: (batch) =>
    gsap.fromTo(batch, { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, overwrite: true }),
  onLeaveBack: (batch) => gsap.set(batch, { opacity: 0, y: 40, overwrite: true }),
});
```

## Reduced motion
The `reduce` branch returns early. Cards are only hidden inside the motion branch, so in reduced motion all 24 are visible and nothing is bound to scroll.

## Frame budget
Measured: **0% dropped frames**, p95 frame 16.8 ms, longest frame 16.8 ms.

_Headless Chrome on an Apple M2, 4× CPU throttle, one scripted scroll pass, median of 3 runs. Dropped = a frame interval over 25 ms (a missed 60 Hz refresh). Method: `npm run measure`._

## Gotchas

- **`interval` is how long a batch collects.** Every card that enters within 0.1 s of the first one lands in the same callback. Too small and each card fires alone; too large and the reveal feels laggy.
- **`batchMax` caps the group size.** Without it a fast scroll can send 20 cards into one batch and a 2-second stagger. Passing a function (one row's worth of columns) keeps batches row-shaped and is re-evaluated on refresh, so it follows the layout when the viewport changes.
- **Cards in view on load.** There is no special case. `onEnter` fires on the first update for any card already past `start`, so the first rows animate in straight away as one batch.
- **Reset on `onLeaveBack`.** Without it, a card that has played stays visible and the effect only works once. Use `gsap.set` with `overwrite: true` so a half-finished reveal doesn't fight the reset.
- **`overwrite: true` in `onEnter` too.** Scrolling up and down quickly would otherwise stack tweens on the same card.
- **Hide from JS, not CSS.** If the cards start hidden in the stylesheet, a failed script or the reduced-motion branch leaves them invisible. `gsap.set` inside the matchMedia branch is also reverted for you.
- `batch()` creates one ScrollTrigger per target under the hood, so 24 cards means 24 triggers. Fine here, but measure before using it on hundreds.
