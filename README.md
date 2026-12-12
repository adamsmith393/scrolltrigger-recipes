# scrolltrigger-recipes

ScrollTrigger patterns agencies actually ship. Each recipe is a small, self-contained page you can read in 30 seconds, with a reduced-motion fallback and a measured frame budget.

Stack: Vite (multi-page), TypeScript strict, `gsap` (ScrollTrigger). No UI framework.

## Run it

```sh
npm i
npm run dev      # http://localhost:5191
npm run check    # tsc + build + README heading check
```

## Recipes

| # | Recipe | What it shows |
|---|--------|---------------|
| 01 | [pinned-story](recipes/01-pinned-story) | Section pins while text steps scrub through, then unpins |
| 02 | [clip-reveal](recipes/02-clip-reveal) | Blocks revealed by clip-path inset on enter (toggleActions) |
| 03 | [text-wipe](recipes/03-text-wipe) | Multi-line heading wipes muted to full colour on scroll |
| 04 | [horizontal-scroll](recipes/04-horizontal-scroll) | Pinned section scrolls panels sideways, with containerAnimation triggers inside |
| 05 | [image-sequence](recipes/05-image-sequence) | Pinned canvas scrubs a frame sequence (product turn) |
| 06 | [parallax-layers](recipes/06-parallax-layers) | Five transform-only depth layers at different scrub speeds |
| 07 | [batch-reveal](recipes/07-batch-reveal) | Card grid revealed in staggered batches (interval, batchMax, replay) |

Every recipe runs inside `gsap.matchMedia()`, is revert-safe, and has a `prefers-reduced-motion` branch.

## License

MIT © Adam Smith. See [LICENSE](LICENSE). Use the recipes in client work freely.

GSAP is a dependency, installed from npm under [its own license](https://gsap.com/standard-license/) (free, including ScrollTrigger). It isn't covered by this repo's MIT license.
