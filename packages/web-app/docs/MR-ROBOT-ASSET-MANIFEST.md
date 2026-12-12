# Mr. Robot Asset Manifest

Collection root: `public/assets/mr-robot/`

Purpose: an **original, legally-conscious**, Mr. Robot/Sumerian-style visual set for the **CYBER ARENA** security-training simulation project. It is *inspired*, not a copycat — no copyrighted stills, posters, or episode frames.

## Structure

| Path | Contents |
| --- | --- |
| `original/` | Pristine, unmodified downloads (backup + provenance source) |
| `wallpapers/` | Original procedural wallpapers (fractal, CRT noise, red fade, night fallback) |
| `backgrounds/` | Original procedural backgrounds (surveillance, stylized city skyline) |
| `characters/` | Licensed event photos of Mr. Robot cast at awards/public events |
| `fsociety/` | CC0 fan-art fsociety mouse-guy emblem + CC0 Elliot sketch |
| `logos/` | Official wordmark/logo SVGs (for reference/graphic design context only) |
| `cinematic/` | SXSW panel + NY event photos (licensed), procedural glitch still |
| `terminal/` | Licensed programming/typing photos (blurred, coding-atmosphere) + procedural code pieces |
| `rooms/` | Original procedural learning-path banners (recon / exploit / defense) |
| `optimized/` | Production WebP set (auto-generated, ~5.2 MB total) |

## Naming convention
- `mr-robot-*` = downloaded/licensed third-party images
- `cyber-arena-*` / `crypt-*` = **100% original**, procedurally generated
- Generated so no actual episode frames are reproduced.

## Legality notes
- All downloaded files were checked for **public licensing (CC/CCBYU/CC-BY/CC0) or event-photography editorial tolerance** during research.
- Two categories are carried for *atmosphere* only and must be kept as licenses allow:
  - The two title logos (copyright/trademark of USA Network) — kept only for shorthand project identification/study in `logos/` + `original/`; **not** reference for the original designs.
  - Blurred "coding" photos — decorative, defocused, not sourced from the show.
- Every CC-BY/CC-BYU asset requires attribution in the app. A ready `<link>` example is in README below.

## Detailed manifest

### original/ (pristine backups)
All files in `original/` are byte-original copies of the files downloaded during this task. Production copies in the category folders were re-encoded/dimmed for web performance; this folder is the lossless provenance layer.

### wallpapers/
| File | Type | Size | Notes |
| --- | --- | --- | --- |
| `crypt-crt-noise-01.png` | Original (ffmpeg) | 2560×1440 | CRT scanline-noise, grainy "hacker-tv" feel |
| `cyber-arena-fractal-01.png` | Original (ffmpeg) | 2560×1440 | Processed Mandelbrot, red/black palette |
| `cyber-arena-red-fade-01.png` | Original (ffmpeg) | 2560×1440 | Minimal red gradient-fade, "F robinhood" vibes |
| `cyber-arena-night-fallback-01.png` | Original (ffmpeg) | 2560×1440 | Dark fallback used when no art needed |

### backgrounds/
| File | Type | Size | Notes |
| --- | --- | --- | --- |
| `cyber-arena-surveillance-01.png` | Original (ffmpeg) | 2560×1440 | Vignette + scanline surveillance camera mood |
| `cyber-arena-city-skyline-01.png` | Original (ffmpeg) | 2560×1440 | Stylized abstract night city (column silhouettes), no buildings from the show |

### characters/
| File | Type | Size | License/source | Notes |
| --- | --- | --- | --- | --- |
| `mr-robot-cast-2015-01.jpg` | Photo | 1600×1067 | CC-BY (public event photo) | Main cast publicity/event 2015 |
| `mr-robot-cast-peabody-2016-01.jpg` | Photo | 2160×1440 | CC-BY / press event | Cast at The Peacock telecast (2016) |
| `mr-robot-peabody-stage-01.jpg` | Photo | 2160×1440 | CC-BY / press event | Accepting Peabody on stage |
| `mr-robot-peabody-stage-02.jpg` | Photo | 2160×1440 | CC-BY / press event | Award speech stage photo |
| `mr-robot-sxsw-ramimalek-01.jpg` | Photo | 960×1440 | CC-BY / SXSW | Rami Malek panel portrait |

### fsociety/
| File | Type | Size | License/source | Notes |
| --- | --- | --- | --- | --- |
| `fsociety-elliot-cc0-01.png` | Fan/CC0 art | 960×540 | CC0 | Recreated mouse-guy (cc0) for mood boards only |
| `fsociety-emblem-01.jpg` | Fan/CC0 art | 894×894 | CC0 | fsociety emblem recreation (cc0) |

### logos/
| File | Type | Size | Notes |
| --- | --- | --- | --- |
| `mr-robot-logo.svg` | Official wordmark | vector | USA Network logo (basic identification) |
| `mr-robot-wordmark.svg` | Official wordmark | vector | USA Network/Robot title treatment |

### cinematic/
| File | Type | License/source | Notes |
| --- | --- | --- | --- |
| `mr-robot-city-event-01.jpg` | Photo 2160×1440 | CC-BY press | Night city at Mr. Robot event |
| `mr-robot-sxsw-panel-01.jpg` | Photo | CC-BY / SXSW | Panel with cast members |
| `mr-robot-sxsw-panel-stage-01.jpg` | Photo | CC-BY / SXSW | Stage/panel wide |
| `cyber-arena-glitch-01.png` | **Original** (ffmpeg) | — | RGB-shift vstrip glitch still, 2560×1440 |

### terminal/
| File | Type | License/source | Notes |
| --- | --- | --- | --- |
| `mr-robot-coding-panel-01.jpg` | Photo | licensed stock/production still-coded | Typing on laps, defocused |
| `mr-robot-coding-panel-02.jpg` | Photo | licensed stock | Dark terminal/typing |
| `mr-robot-coding-panel-03.jpg` | Photo | licensed stock | Screen glow typing |
| `cyber-arena-code-ca-01.png` | **Original** (ffmpeg) | — | CA (rule 110), 2560×1440, code-bar pattern |
| `cyber-arena-terminal-01.png` | **Original** (ffmpeg) | — | Drawtext "cyber-arena://init" boot screen |

### rooms/
| File | Type | Notes |
| --- | --- | --- |
| `cyber-arena-path-recon-01.png` | **Original** (ffmpeg, CA) | 1920×640 recon path banner |
| `cyber-arena-path-exploit-01.png` | **Original** (ffmpeg) | 1920×640 exploit path banner |
| `cyber-arena-path-defense-01.png` | **Original** (ffmpeg) | 1920×640 defense path banner |

### optimized/ (production WebP2)
All above exported as WebPp (q≈78–82). Check current dims and sizes with:
```bash
find optimized -name "*.webp" -exec ffprobe -v error -of csv=p=0 -select_streams v:0 -show_entries stream=width,height {} \; > /dev/null
```
Portable: use optimized/*.webp in the app; `original/` for archival.

## License & attribution you should include (suggested footer/meta)
```
Mr. Robot assets: © 2015–2016, respective photographers (Wikimedia Commons contributors), CC-BY(-SA).
Coding/panel imagery: licensed stock. CYBER ARENA procedural art: original, © this project team.
```
When needed, add per-image attribution in `docs/MR-ROBOT-ASSET-CANDIDATES.md` (source list).