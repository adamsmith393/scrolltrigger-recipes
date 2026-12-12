# 08 Line draw

## What it is
An SVG path draws itself as you scroll. One dash the length of the stroke is offset by exactly that amount, then `stroke-dashoffset` scrubs to 0. No paid plugins: core GSAP + ScrollTrigger, plain `stroke-dasharray` / `stroke-dashoffset`.

## Use it for
Signature flourishes, route maps, process diagrams, hand-drawn section dividers, logo reveals. Anywhere a line should feel sketched rather than simply appearing.

## The code
```ts
const path = document.querySelector<SVGPathElement>('.draw')!;
const length = path.getTotalLength();

gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });

gsap.to(path, {
  strokeDashoffset: 0,
  ease: 'none',
  scrollTrigger: { trigger: path, start: 'top 80%', end: 'bottom 60%', scrub: true },
});
```

## Reduced motion
The `reduce` branch returns early. No `stroke-dasharray` / `stroke-dashoffset` is applied, so the path renders fully drawn and nothing is bound to scroll. (Without JS it renders fully drawn too.)

## Frame budget
Measured: **0% dropped frames**, p95 frame 16.7 ms, longest frame 16.8 ms.

_Headless Chrome, 4× CPU throttle, one scripted scroll pass, median of 3 runs. Dropped = a frame interval over 25 ms (a missed 60 Hz refresh). Method: `npm run measure`._

_Measured in a Linux sandbox with software rendering, not on the Apple M2 baseline used for the other recipes; re-run `npm run measure` for local numbers._

## Gotchas
- `getTotalLength()` returns the length in SVG user units, which is what `stroke-dasharray` / `stroke-dashoffset` use, so scaling the SVG responsively needs no re-measure.
- `scrub: true` ties drawing to scroll position, not time. `ease: 'none'` keeps progress linear along the path.
- Single continuous strokes draw cleanest. Multiple subpaths share one total length; the pen appears to jump between them.
- Simpler variant: set `pathLength="1"`, `stroke-dasharray: 1`, `stroke-dashoffset: 1`, animate offset to 0. No measuring, but length-independent dashing can't mix with patterned dashes.
- `stroke-linecap: round` can hide the last hair of stroke at offset = length; it clears as offset reaches 0.
- Everything GSAP writes is created inside `gsap.matchMedia()`, so `mm.revert()` (and switching `prefers-reduced-motion`) restores the fully drawn path.
