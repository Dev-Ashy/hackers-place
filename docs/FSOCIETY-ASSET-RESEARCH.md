# FSOCIETY-ASSET-RESEARCH — Approved Asset Reference

> **Governing rule:** The F Society cinematic layer ships with **zero bundled
> assets**. The `public/media/fsociety/**` directories are committed empty
> (`.gitkeep`). The owner drops **approved, legally authorized** files into the
> folders below; the app auto-detects whichever asset is configured and falls
> back to a self-contained static visual when nothing is present.
>
> **Hard rules**
> - Do NOT download, hot-link, or integrate unapproved copyrighted material.
>   "F Society" belongs to *Mr. Robot* (Universal Cable Productions / USA
>   Network/BBC America). Anything bearing the exact logo, stills from the show,
>   or its soundtrack requires a license we do not assume.
> - The app must work with the folders empty. Everything under `public/media/fsociety`
>   is optional enhancement, never a dependency.
> - Visual hierarchy: **1. Cyber Arena → 2. cybersecurity platform → 3. F Society
>   atmosphere.** The layer is an introduction, not a replacement, and never looks
>   like a fan site.

## Configuration

All asset paths are configurable via env (`NEXT_PUBLIC_FSOCIETY_*`) and default
to the conventional `/media/fsociety/<kind>/…` locations served from `public/`.
Defaults in `packages/web-app/src/lib/onboarding/fsociety.ts`:

| Setting | Default path | Env override |
|---|---|---|
| Video | `/media/fsociety/video/fsociety-intro.mp4` | `NEXT_PUBLIC_FSOCIETY_VIDEO_PATH` |
| Poster | `/media/fsociety/posters/fsociety-poster.jpg` | `NEXT_PUBLIC_FSOCIETY_POSTER_PATH` |
| Still | `/media/fsociety/stills/fsociety-still.jpg` | `NEXT_PUBLIC_FSOCIETY_STILL_PATH` |
| Wallpaper | `/media/fsociety/wallpapers/fsociety-wallpaper.jpg` | `NEXT_PUBLIC_FSOCIETY_WALLPAPER_PATH` |
| Logo (optional future) | `/media/fsociety/logos/…` | — |
| Feature switch | enabled | `NEXT_PUBLIC_FSOCIETY_ENABLED=false` disables |

Set an override to an empty string to **disable just that asset** (e.g. no video).

## Asset table

Fill rows in as assets are approved. Columns:

- **Name** — file you drop in (`<folder>/<file>`).
- **Source** — where it came from / who created it.
- **URL** — origin page/license page (optional).
- **Resolution / size** — dimensions & rough bytes, so perf gating can be checked.
- **Asset type** — `video` / `wallpaper` / `still` / `poster` / `logo`.
- **Auth / license notes** — proof of ownership or license (mandatory before shipping).
- **Recommended use** — where the app consumes it.

| Name | Source | URL | Resolution | Type | Auth / license | Recommended use |
|------|--------|-----|------------|------|----------------|-----------------|
| *(empty until approved)* | — | — | — | — | — | — |

## Recommended spec

| Asset | Recommended | Why |
|-------|-------------|-----|
| **Video** | `fsociety-intro.mp4`, ≤ 6–10 s, muted-friendly (no critical audio), ≤ ~5 MB, MP4/H.264 | First-run web intro; must be tiny to keep first-load cost null when absent. |
| **Poster** | `fsociety-poster.jpg`, 16:9, ≤ 300 KB | `<poster>` frame for the video so nothing flashes black while loading. |
| **Still** | `fsociety-still.jpg`, 16:9, ~600–900px, ≤ 150 KB | Static fallback when video is missing or reduced-motion is on. |
| **Wallpaper** | dark, subtle, ~1600×900, ≤ 400 KB | Web-shell atmosphere backdrop (dashboard/background), visual-only, never the OS desktop. |
| **Logo** | **Do not use** unless licensed | The exact F Society mark is unlicensed; current design uses a text wordmark + red accent only. |

## Custom (proprietary) art policy

A **permitted** alternative to show assets is **original art drawn for this
project that evokes the aesthetic** (dark, distressed, red/black, collective-
signal mood) without reproducing the show's marks. Any such originals → note
*"Original artwork, (c) Cyber Arena, in-house"* in Auth/License.