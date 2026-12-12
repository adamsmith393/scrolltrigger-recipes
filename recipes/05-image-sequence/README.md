# 05 Image sequence

## What it is
A pinned `<canvas>` that scrubs through a sequence of 72 frames as you scroll, the "product turn" effect. The frames here are drawn procedurally at load as a stand-in for real image files.

## Use it for
Product turntables, exploded views, anything shot or rendered as a frame sequence that should be driven by scroll instead of played as video.

## The code
```ts
const playhead = { frame: 0 };
gsap.to(playhead, {
  frame: FRAME_COUNT - 1,
  snap: 'frame',
  ease: 'none',
  scrollTrigger: { trigger: section, start: 'top top', end: '+=300%', pin: true, scrub: 0.4 },
  onUpdate: () => draw(playhead.frame),
});

function draw(index: number) {
  if (index === drawn) return;            // only draw when the frame changed
  ctx.drawImage(frames[index], x, y, w, h);
  drawn = index;
}

// The one function to swap for real files:
async function loadFrame(i: number) {
  const img = new Image();
  img.src = `/frames/${String(i + 1).padStart(4, '0')}.webp`;
  await img.decode();
  return img;
}
```

## Reduced motion
The `reduce` branch skips the pin and the scrub and draws one static frame (frame 11). Nothing moves.

## Frame budget
Measured: **0% dropped frames**, p95 frame 16.8 ms, longest frame 16.8 ms.

_Headless Chrome on an Apple M2, 4× CPU throttle, one scripted scroll pass, median of 3 runs. Dropped = a frame interval over 25 ms (a missed 60 Hz refresh). Method: `npm run measure`._

## Gotchas

- **Declare everything the loader needs before `mm.add()`.** The matchMedia callback runs immediately, so the first frame is requested while the module is still evaluating. A `const` further down the file isn't initialised yet and throws, and inside an async loader that error is silent: a blank canvas and no message. Keep the frame data above the motion code, and never leave a loader's promise without a `.catch()`.

- **Preload in two stages.** Load and draw frame 0 first so the canvas is never empty, then fetch the rest. Until a frame arrives, `draw()` falls back to the nearest earlier frame that has loaded, so fast scrolling never shows a hole.
- **Call `img.decode()` before the first draw.** Without it the browser decodes the JPEG or WebP on the main thread the first time you draw it, which is a dropped frame per image. `decode()` does it ahead of time. For a large sequence, `createImageBitmap(blob)` does the same off the main thread.
- **Memory is the real limit.** Decoded frames cost width x height x 4 bytes each. 90 frames at 1600x900 is about 520 MB. Cap the frame size (around 1200 px on the long side is plenty), use fewer frames on small screens, and don't keep frames you can't reach.
- **Draw only when the index changes.** `snap: 'frame'` gives whole frame numbers, and the `index === drawn` guard skips the thousands of `onUpdate` calls where nothing changed.
- **Handle DPR and resize yourself.** Set `canvas.width` to CSS size x `devicePixelRatio` (capped at 2 here). Setting it clears the canvas, so the resize handler must redraw the current frame.
- **Scrub smoothing is cosmetic.** `scrub: 0.4` makes the playhead ease; the frames themselves are still discrete.
- The scroll length (`+=300%`) over the frame count sets how many pixels each frame lasts. 72 frames over 3 viewports is about 11 px per frame on a 900 px screen.
