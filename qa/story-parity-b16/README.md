# Story Magic B16: Web-first parity

Scope: Smile and Wizard now have three unscored confirm-gated steps before their existing 11-question banks. Halloween keeps its existing four place-and-confirm pairs before the 12-question bank and restores the original scene whenever a pairing is confirmed. The 34 scored rounds and recordings remain pinned as before. No other story, course, data, or authorization flow changes.

Four browser modules are compacted to keep deployment inside the existing uncompressed Pages limit. Read and modify `source/` copies here, then regenerate matching deployed modules with esbuild 0.25.12:

```sh
esbuild qa/story-parity-b16/source/panel.mjs --format=esm --minify --charset=utf8 --legal-comments=inline --outfile=modules/story-magic/panel.mjs
esbuild qa/story-parity-b16/source/play.mjs --format=esm --minify --charset=utf8 --legal-comments=inline --outfile=modules/story-magic/quest/play.mjs
esbuild qa/story-parity-b16/source/story-practice-b16.mjs --format=esm --minify --charset=utf8 --legal-comments=inline --outfile=modules/story-magic/quest/story-practice-b16.mjs
esbuild qa/story-parity-b16/source/chapter-art.mjs --format=esm --minify --charset=utf8 --legal-comments=inline --outfile=modules/story-magic/quest/chapter-art.mjs
```

As deployed, check real browser interaction through the Magic Book shelf: three card openings; selection alone and wrong confirmation do not advance; confirmed correct advances while retaining the original questions. In Halloween the four pairings may be made in any order and scene 17 is the completion scene. The warmups are separate from K3 and do not modify any assessment data. Original WebPs are pinned to immutable Web media commit `2f4a39de2fc1e812d7bcff876feabafce1858145`.
