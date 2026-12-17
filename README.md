# MFE UX Lab — live demo

Try it: **https://uxbyissa.github.io/mfe-ux-lab/**

An in-browser replay of the experiment *UX consistency in Micro-Frontends under version skew* (Issa Barhoom, IUG, Advanced Web Computing).
Pick a sharing variant (A no sharing, B runtime tokens.css, C Angular library singleton, D Web Components singleton) and a release state,
then run the six navigation orders. A small script (`lab.js`) opens the real production builds of the shop, walks the pages in order,
reads the primary button's computed style (and `data-ds-version`), and compares the outcome with the published results.

The folders `A-base`, `A-r1`, `B-r1`, `C-r1`, `C-r1-loose`, `C-r2`, `D-r1`, `D-r1-loose` are unmodified Angular 22 + Module Federation
builds of the matching git tags, with only the `http://localhost:420x/` remote URLs rewritten to relative paths.
