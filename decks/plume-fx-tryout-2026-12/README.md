# plume-fx-tryout-2026-12

Two-slide reveal.js tryout: FODESEP `fp-*` frame + WebGL fluid plume overlay on a static aerial still.

## Local

```bash
ln -sfn ../../tools/reveal/node_modules/reveal.js reveal.js
ln -sfn ../../tools/reveal/theme theme
# open index.html in a browser (slide 2 runs the fluid sim)
./build.sh   # PDF export (needs decktape + chromium)
node review/capture-proof.mjs
```

Draft only — gated; no deploy without Gideon GO.