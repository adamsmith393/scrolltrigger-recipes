# 03 Text wipe

## What it is
A big multi-line heading whose colour wipes left to right, line by line, from muted to full as you scroll.

## Use it for
Manifesto and statement sections, intro copy, any large text that should be "read" as the user scrolls.

## The code
```html
<span class="line">
  <span class="base">Scroll should</span>
  <span class="fill" aria-hidden="true">Scroll should</span>
</span>
```
```ts
const tl = gsap.timeline({
  defaults: { ease: 'none' },
  scrollTrigger: { trigger: heading, start: 'top 80%', end: 'bottom 40%', scrub: true },
});
fills.forEach((fill) => {
  tl.fromTo(fill, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 });
});
```

## Reduced motion
The `reduce` branch returns early. The full-colour overlay is never clipped, so the heading is just fully readable text.

## Frame budget
Measured: **0% dropped frames**, p95 frame 16.7 ms, longest frame 16.8 ms.

_Headless Chrome on an Apple M2, 4× CPU throttle, one scripted scroll pass, median of 3 runs. Dropped = a frame interval over 25 ms (a missed 60 Hz refresh). Method: `npm run measure`._

## Gotchas
- Technique chosen: a duplicated overlay clipped with `clip-path`, one per line. A single `background-clip: text` gradient on the whole heading wipes across the box width, so every wrapped line fills at the same moment instead of one after another. It also animates `background-position`, which repaints, while clip-path stays within the allowed property set.
- Each line is its own nowrap block sized in `vw`, so lines never re-wrap and the overlay always lines up with the base text. If you need fluid wrapping, split lines at runtime and re-split on resize.
- The overlay is `aria-hidden`; screen readers read the base text once.
- Overlay and base must share identical font, size and letter-spacing, or they drift apart.
