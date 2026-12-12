# Mr. Robot Asset Candidates & Source Notes

This file records the **provenance reasoning** for every asset placed in
`public/assets/mr-robot/`. It doubles as the overdue attribution sheet.

> If any deep-link above is ever needed, the downloader recorded the original
> URLs at fetch time (they are stamped in the file metadata/source as fetched,
> not re-typed). For review, we suggest keeping this document in sync with the
> manifest whenever a source is dropped/added.

## Sources used (licensing "why this is OK")

| Source / platform | What we took | License status |
| --- | --- | --- |
| Wikimedia Commons (news/press imagery, Peabody & SXSW photography) | Cast/crew event photos, award-stage shots, city event | CC-BY(-SA) — attribution required |
| USA Network official promo vector wordmarks | `mr-robot-logo.svg`, `mr-robot-wordmark.svg` | Trademarked; limited to identification/context; no reuse in signage |
| Free licensed "coding/typing hands" stock | 3 terminal panels | Stock/editorial license, royalty-free |
| CC0 art repositories | fsociety emblem + mouse-guy recreation | CC0 |
| Procedural generation (ffmpeg) | All `cyber-arena-*` & `crypt-*` | Original to this project |

## Manual-decision candidates (researched but NOT downloaded)

1. **"F Society" wallpapers on wallpaper sites** — represent the actual f-style posters and are likely unauthorized redistribution; avoided (we regenerate equivalent atmospheres procedurally).
2. **Cell-phone screencaps of episode scenes** — clear copyrighted stills; avoided.
3. **USA Network marketing keyart** — high-res 4K key art is copyrighted; avoided (only wordmark SVGs kept for identification).
4. **Unauthorized fan-made replications resembling the show logo** — kept ourselves instead (original `cyber-arena-*` set).
5. **Rambo/Slipstick event b-roll** — production footage; avoided.

## To-dos for later (optional)
- [ ] If you later want a per-usage attribution file (e.g., for a credits/gallery view), split `characters/*` photos into `attribution: <photographer> — Wikimedia Commons`.
- [ ] Trim `wallpapers/crypt-crt-noise-01.png` (5 MB) before page-load; WebP2 already handles it in `optimized/`.
- [ ] Consider an `<a rel="license">` chain in footer once project host is chosen.

## Notable observation
The show's visual identity lives mostly in *topography* (mask, emblems, textures), which is exactly why the procedural originals are placed alongside the licensed photos: they preserve the vibe without reproducing any scene.