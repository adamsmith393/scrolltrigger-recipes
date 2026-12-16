# scrolltrigger-recipes

<a href="https://adamsmith393.github.io/scrolltrigger-recipes/"><img src="docs/clip.gif" alt="Five of the recipes scrolling: image sequence, horizontal scroll, parallax layers, batch reveal and text wipe" width="480"></a>

ScrollTrigger patterns agencies actually ship. Each recipe is a small, self-contained page you can read in 30 seconds, with a reduced-motion fallback and a measured frame budget.

**[Live demo →](https://adamsmith393.github.io/scrolltrigger-recipes/)** · [Try horizontal scroll on CodePen](https://codepen.io/adamsmith393/pen/vEmwPJJ)

Stack: Vite (multi-page), TypeScript strict, `gsap` (ScrollTrigger). No UI framework.

## Run it

```sh
npm i
npm run dev      # http://localhost:5191
npm run check    # tsc + build + README heading check
```

## Recipes

| # | Recipe | What it shows | Frame budget |
|---|--------|---------------|---|
| 01 | [pinned-story](recipes/01-pinned-story) | Section pins while text steps scrub through, then unpins | 0% dropped |
| 02 | [clip-reveal](recipes/02-clip-reveal) | Blocks revealed by clip-path inset on enter (toggleActions) | 0.3% dropped |
| 03 | [text-wipe](recipes/03-text-wipe) | Multi-line heading wipes muted to full colour on scroll | 0% dropped |
| 04 | [horizontal-scroll](recipes/04-horizontal-scroll) | Pinned section scrolls panels sideways, with containerAnimation triggers inside | 0% dropped |
| 05 | [image-sequence](recipes/05-image-sequence) | Pinned canvas scrubs a frame sequence (product turn) | 0% dropped |
| 06 | [parallax-layers](recipes/06-parallax-layers) | Five transform-only depth layers at different scrub speeds | 0% dropped |
| 07 | [batch-reveal](recipes/07-batch-reveal) | Card grid revealed in staggered batches (interval, batchMax, replay) | 0% dropped |
| 08 | [line-draw](recipes/08-line-draw) | SVG path draws itself on scroll (stroke-dasharray + stroke-dashoffset, scrubbed), no paid plugins | 0% dropped |

Every recipe runs inside `gsap.matchMedia()`, is revert-safe, and has a `prefers-reduced-motion` branch.

Frame budgets are measured in headless Chrome at 4× CPU throttle (roughly a mid-range phone), one scripted scroll pass, median of 3 runs. Dropped = a frame interval over 25 ms. Re-run with `npm run measure` (needs Chrome; the script checks the usual macOS, Linux and Windows install locations, or set `CHROME_PATH` to point at it).

## Contributing

New recipes, fixes and better measurements are welcome. See [CONTRIBUTING](https://github.com/adamsmith393/.github/blob/main/CONTRIBUTING.md), or start with a [good first issue](https://github.com/adamsmith393/scrolltrigger-recipes/issues?q=is%3Aopen+label%3A%22good+first+issue%22).

## License

MIT © Adam Smith. See [LICENSE](LICENSE). Use the recipes in client work freely.

GSAP is a dependency, installed from npm under [its own license](https://gsap.com/standard-license/) (free, including ScrollTrigger). It isn't covered by this repo's MIT license.
