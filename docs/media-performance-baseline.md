# Portfolio 2.0 — Media Performance Audit & Delivery Plan (Issue #24)

**Repository:** `https://github.com/ABHISA888/Portfolio`  
**Production URL Audited:** `https://abhinivesh.vercel.app/`  
**Audit Branch:** `perf/24-media-baseline` (from `origin/main` @ `f29e6b9`)  
**Audit Date:** 2026-12-06  
**Related Issues:** `#6` (Gate 0), `#11` (Original Assets), `#20` (Release QA), `#21` (Image Audit), `#22`/`#25` (Cloudinary CDN Migration)

---

## 1. Executive Summary

Live browser testing against `https://abhinivesh.vercel.app/` proves that **portfolio images appear late on first visits for two compounding architectural reasons**, neither of which can be solved by switching image hosts alone:

1. **Pre-Image Gate & 3D/Audio Payload Blocking (`0` images loaded on initial visit):**
   - `LoadingScreen.jsx` + `PortalIntro.jsx` (`400vh` scroll lock) + `PCDesk.jsx` (`useGLTF.preload('/assets/pc_desk_intro.glb')`) block `MainHome` from even mounting in the DOM until the visitor downloads `23.29 MB` transferred (`24.84 MB` uncompressed) of GLB, `1.54 MB` of external HDRI (`raw.githubusercontent.com/pmndrs/drei-assets/.../potsdamer_platz_1k.hdr`), `988 KB` of `bg_music.m4a`, and `1.39 MB` transferred (`4.19 MB` parsed) of JS, clicks `"Enter System"`, and scrolls `400vh`.
   - On cold-cache unthrottled fiber (headless Chrome CDP), `"Enter System"` took **`16.37 s`** to appear. Under Slow 4G (`1.6 Mbps`, `150 ms` RTT), at **`20.41 s`** the screen was still stuck at **`SYSTEM INITIALIZING 15%`** with **`0` image requests**.
2. **Simultaneous Unoptimized Image Storm Post-Intro (`42.87 MB` across `168` requests):**
   - Once `PortalIntro` completes, `MainHome` mounts `Hero`, `ParallaxHero`, `Experience`, `Lanyard`, and `DeepDive` simultaneously, firing **`168` image requests** (`42,868,145 B` / `40.88 MiB` transferred) including `145` preloaded canvas JPEGs (`13.21 MB` transferred) and raw multi-megabyte PNG/JPEG photos (`GDG hackathon.png` alone is `12.23 MB` at `4096×2304` rendered inside a `256×156` px container).
   - `next.config.mjs` sets `images: { unoptimized: true }`, zero components use `next/image`, Vercel serves `public/assets/*` with `cache-control: public, max-age=0, must-revalidate` (forcing revalidation on repeat visits), and `Experience.jsx` renders all `19` timeline/certificate images **twice in the DOM** (hidden desktop + hidden mobile layouts).

---

## 2. Actual Baseline Measurements (No Invented Scores)

### 2.1 Lighthouse Production Audits (`https://abhinivesh.vercel.app/`)

Executed via `lighthouse@13.7.0` + headless Google Chrome on `2026-12-06`:

| Metric / Category | Mobile (Default Throttling) | Desktop (`--preset=desktop`) |
| :--- | :--- | :--- |
| **Performance** | **`42`** | **`60`** |
| **Accessibility** | `100` | `100` |
| **Best Practices** | `100` | `100` |
| **SEO** | `100` | `100` |
| **First Contentful Paint (FCP)** | `1.0 s` (`1,044 ms`) | `0.3 s` (`339 ms`) |
| **Largest Contentful Paint (LCP)** | `8.4 s` (`8,424 ms`) | `1.6 s` (`1,555 ms`) |
| **Total Blocking Time (TBT)** | **`143,190 ms`** (`143.2 s`) | **`31,340 ms`** (`31.3 s`) |
| **Cumulative Layout Shift (CLS)** | `0.006` | `0.001` |
| **Speed Index** | `5.0 s` (`4,979 ms`) | `2.2 s` (`2,230 ms`) |
| **Time to Interactive (TTI)** | `156.0 s` (`155,997 ms`) | `38.8 s` (`38,825 ms`) |
| **Root Server Response (TTFB)** | `60 ms` (`59 ms`) | `50 ms` (`52 ms`) |
| **Total Network Requests** | `64` | `64` |
| **Total Byte Weight (Transfer / Resource)** | `27,253,832 B` (`26,615 KiB`) / `31,690,279 B` | `27,253,791 B` (`26,615 KiB`) / `31,690,279 B` |
| **Image Requests / Transfer on Initial Load** | **`0` requests / `0 B`** | **`0` requests / `0 B`** |
| **Main Thread Tasks > 50 ms / > 100 ms** | `128` / `124` (Total task time `43,779 ms`) | — |

> **Why Lighthouse Accessibility/SEO show `100` on initial load:** Because `MainHome` (Navbar, Hero, Projects, Experience, Contact) is not even in the initial DOM — Lighthouse only audits the dark `LoadingScreen` + `PortalIntro` shell.

### 2.2 Vercel Delivery & Cache Header Verification (`curl -sI`)

| URL | Status | `content-type` | `content-length` | `cache-control` | `x-vercel-cache` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `https://abhinivesh.vercel.app/` | `200` | `text/html; charset=utf-8` | `6,420 B` | `public, max-age=0, must-revalidate` | `HIT` |
| `https://abhinivesh.vercel.app/assets/me.png` | `200` | `image/png` | `686,146 B` | `public, max-age=0, must-revalidate` | `HIT` |
| `https://abhinivesh.vercel.app/assets/pc_desk_intro.glb` | `200` | `model/gltf-binary` | `24,842,060 B` | `public, max-age=0, must-revalidate` | `HIT` |

Findings:
- Assets in `public/` **are** served directly from Vercel's edge (`x-vercel-cache: HIT`, region `bom1`), not locally.
- Every static asset under `/assets/*` uses `public, max-age=0, must-revalidate`, meaning repeat visitors still incur conditional revalidation round-trips unless versioned/immutable headers or a CDN are used.
- With `images: { unoptimized: true }` in `next.config.mjs`, Vercel serves the original full-resolution bytes verbatim (no WebP/AVIF negotiation, no responsive `w=` resizing).

### 2.3 Cold-Cache CDP Waterfall (Post-Intro Journey: `/` -> Enter System -> `400vh` Scroll -> `/about`)

Executed via Node + Chrome DevTools Protocol (`Network.setCacheDisabled: true`, `1280×720`):

- **Time until `"Enter System"` button appeared:** `16,374 ms` (`16.4 s`)
- **Total Journey Requests:** `238` requests | **Total Transferred:** `77,525,811 B` (`73.93 MiB`)
- **Total Image Requests:** `168` requests | **Total Image Bytes Transferred:** `42,868,145 B` (`40.88 MiB`)
  - `frames2/` (`ParallaxHero.jsx`): `95` requests, `8,995,543 B` (`8.58 MiB`)
  - `frames/` (`DeepDive.jsx`): `50` requests, `4,215,971 B` (`4.02 MiB`)
  - Other active images (`Hero`, `Experience`, `Lanyard`, `AboutPage`): `23` requests, `29,656,631 B` (`28.28 MiB`)
- **Home DOM `<img>` count after intro:** `39` `<img>` tags (`1` in `Hero` + `19` in desktop `Experience` + `19` duplicate `<img>` in hidden mobile `Experience`), `homeScrollHeight = 15,108 px`.

#### Slowest & Most Oversized Active Images Measured Over the Network

| Asset Path | Consumer Component | Natural Size | Rendered Size (`1280×720`) | Transfer Size | Observed Load Duration | Waste / Issue |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/assets/hackathon certificates/GDG hackathon.png` | `Experience.jsx` | `4096×2304` | `256×156` (and `0×0` dup) | **`12,227,595 B`** | **`10,788 ms`** (still `complete: false` at 8s) | **~236× pixel over-delivery**; unoptimized PNG |
| `/assets/College Festivals/us.jpg` | `Experience.jsx` | `4128×1860` | `296×216` (and `0×0` dup) | `2,223,648 B` | `7,859 ms` | ~167× pixel bloat; EXIF-heavy camera JPEG |
| `/assets/hackathon certificates/Recurzive V2.0.jpg` | `Experience.jsx` | `3511×2483` | `256×156` (and `0×0` dup) | `1,919,231 B` | `8,075 ms` | ~218× pixel bloat |
| `/assets/blazer out.png` | `AboutPage.jsx` | `3717×1978` | `681×909` (`aspect-[3/4]`) | `1,771,902 B` | `2,003 ms` | Landscape `1.88:1` cropped into portrait `3:4` (`object-cover`) |
| `/assets/hackathon certificates/Pinnacle hackthon certificate.png` | `Experience.jsx` | `1552×1079` | `256×156` (and `0×0` dup) | `1,747,637 B` | `6,792 ms` | Heavy PNG for small card |
| `/assets/hackathon certificates/Hack the Horizon 2.0 VIT.jpg` | `Experience.jsx` | `2000×1414` | `256×156` (and `0×0` dup) | `1,593,587 B` | `3,501 ms` | High-res scan in small stack |
| `/assets/Tech events/BIT coding camp.jpg` | `Experience.jsx` | `4000×1800` | `296×216` (and `0×0` dup) | `1,451,519 B` | `7,571 ms` | ~112× pixel bloat |
| `/assets/Tech events/DEVfest.jpg` | `Experience.jsx` | `1800×4000` | `296×216` (and `0×0` dup) | `1,157,835 B` | `1,002 ms` | Tall vertical `0.45:1` cropped to `1.37:1` |
| `/assets/id front.jpg` | `Lanyard.jsx` | `1712×2632` | WebGL texture | `1,115,422 B` | `7,810 ms` | Oversized texture + **personal ID photo** |
| `/assets/Tech events/VIT.png` | `Experience.jsx` | `620×975` | `296×216` (and `0×0` dup) | `1,008,454 B` | `8,170 ms` | Uncompressed PNG |
| `/assets/me.png` | `Hero.jsx` | `832×1248` | `277×415` | `686,705 B` | `615 ms` (after intro) | Above-the-fold Hero portrait: raw `<img>`, no `priority`, no WebP/AVIF |
| `/assets/id back.jpg` | `Lanyard.jsx` | `1712×2632` | WebGL texture | `658,032 B` | `7,128 ms` | Oversized texture + **personal ID photo** |
| `/assets/Tech events/GDG.jpeg` | `Experience.jsx` | `2048×1365` | `296×216` | `459,921 B` | `1,589 ms` | Oversized for thumbnail |
| `/assets/Tech events/FOSS event.jpeg` | `Experience.jsx` | `2048×1152` | `296×216` | `338,129 B` | `2,249 ms` | Oversized for thumbnail |
| `/assets/hackathon certificates/Abhinivesh S azure certificate_page-0001.jpg` | `Experience.jsx` | `1650×1275` | `256×156` | `285,413 B` | `1,169 ms` | Oversized for thumbnail |

*(Also observed in `AboutPage.jsx` when Game Mode is toggled: `/assets/gamigied about img.png` (`3.7 MB`, `2394×3142`) and `/assets/QR profile.svg` (`78 KB`) on hover.)*

### 2.4 Slow 4G Throttled Reproduction (`1.6 Mbps` down, `750 Kbps` up, `150 ms` RTT, cold cache)

- At **`20,405 ms` (`20.4 s`)**:
  - Displayed text: `SCROLL TO ENTER SYSTEM / SYSTEM INITIALIZING 15% / ASSETS_LOADED: FALSE`
  - `hasEnterBtn`: `false`
  - `imgCount`: `0` | `imageRequestsAt20s`: `0`
  - Transferred so far: `1,435,398 B` (`12` completed requests)
  - Still in-flight: `/assets/pc_desk_intro.glb`, `/assets/bg_music.m4a`, `potsdamer_platz_1k.hdr`

---

## 3. Complete `public/` Asset Inventory (`265` Files, `227,759,417 B` / `217.21 MiB`)

| Category | Count | Exact Size (Bytes / MiB) | Referenced? | Classification & Action (#11 / #25) |
| :--- | :--- | :--- | :--- | :--- |
| `public/assets/pc_desk/` (raw glTF + textures) | `52` | `87,010,734 B` (`82.98 MiB`) | **No** | Dead raw source files — remove from `public/` in `#11` (keep `license.txt` attribution) |
| `public/assets/College Festivals/` (1 MP4 + 7 photos) | `8` | `33,463,493 B` (`31.91 MiB`) | 5 photos in `Experience.jsx`; MP4 (`25 MB`) & `diwali.jpg`/`diwali1.jpg` (`4.8 MB`) **unused** | Remove unused MP4 & duplicate `diwali*.jpg` in `#11`; migrate approved photos to Cloudinary |
| `public/assets/pc_desk_intro.glb` | `1` | `24,842,060 B` (`23.69 MiB`) | `PCDesk.jsx` (`useGLTF.preload`) | Defer/make optional (`#8`), compress or replace (`#11`) — **never via image CDN** |
| `public/assets/hackathon certificates/` | `6` | `17,847,761 B` (`17.02 MiB`) | All 6 in `Experience.jsx` | Compress & migrate approved certs to Cloudinary (`#25`) after privacy/owner check |
| `public/assets/Tech events/` | `21` | `11,573,247 B` (`11.04 MiB`) | 5 in `Experience.jsx`; **16 unused** | Audit & select approved event photos; migrate to Cloudinary (`#25`) |
| `public/assets/` audio (`.wav`, `.mp3`, `.m4a`) | `9` | `10,761,365 B` (`10.26 MiB`) | 5 used, 4 unused | Audio only (`#8`, `#18`); prune unused & document licenses |
| `public/assets/frames2/` (`ParallaxHero`) | `95` | `8,971,123 B` (`8.56 MiB`) | All 95 preloaded via `new Image()` | Replace/remove `600vh` sequence in `#16`; **do NOT migrate 95 frames to Cloudinary** |
| `public/assets/frames/` (`DeepDive`) | `50` | `4,203,365 B` (`4.01 MiB`) | All 50 preloaded via `new Image()` | Replace/remove `800vh` sequence in `#16`; **do NOT migrate 50 frames to Cloudinary** |
| `public/assets/School/` | `3` | `140,211 B` (`0.13 MiB`) | All 3 in `Experience.jsx` | Small (`38–57 KB`); optimize locally or include in About/Timeline (`#25`) |
| `public/assets/Abhinivesh S resume*.pdf` | `2` | `239,753 B` (`0.23 MiB`) | `resume.pdf` used (`132 KB`); `resume1.pdf` unused | Keep verified resume local in `public/assets/` |
| Root/misc images (`public/*.jpg/png/ico` + `public/assets/*.png/jpg/svg`) | `18` | `28,706,305 B` (`27.38 MiB`) | Mixed (`me.png`, `blazer out.png`, `gamigied about img.png`, `id front/back.jpg`, `QR profile.svg` used; `me1.png` `12 MB`, `Gemini_Generated_*` `2.4 MB`, `Abhi-nav icon.png` `1.7 MB`, `downpose.png` `1.4 MB`, `desktop_fix_landing_page.png`, `demo intro pic .jpeg`, `16/17-fractal-glass*`, `me (Copy).png`, `0 B` `lanyard.png`, `0 B` `favicon.ico` unused) | Migrate approved portraits (`me.png`, `blazer out.png`, `me1.png` if approved) to Cloudinary (`#25`); keep `QR profile.svg` & `favicon.ico` local; **hold `id front/back.jpg` for privacy review**; delete AI images & `0 B` files (`#11`) |

---

## 4. Code-Level Image Rendering Bottlenecks

1. **Zero `next/image` Usage & Disabled Optimizer:** `next.config.mjs` sets `images: { unoptimized: true }`. Every consumer (`Hero.jsx`, `Experience.jsx`, `AboutPage.jsx`, unused `About.jsx`) uses raw `<img>` with no `sizes`, no `width`/`height` attributes, no `decoding="async"`, and no `fetchPriority="high"` on the hero portrait.
2. **Duplicate DOM Rendering (`Experience.jsx`):** `HorizontalScrollCarousel` (`hidden lg:block`) and `MobileTimeline` (`lg:hidden`) both mount simultaneously, creating `38` `<img>` tags for `19` unique URLs. Note: hidden `display: none` images do not prevent layout bloat and duplicate network/decode pressure when breakpoints change.
3. **Unbounded Frame Preloading (`ParallaxHero.jsx`, `DeepDive.jsx`):** Both components eagerly instantiate `145` `new Image()` objects on mount without `IntersectionObserver`, without `onerror` handling (one failed frame hangs `"Syncing Reality..."` indefinitely), and redraw onto DPR-multiplied canvases.
4. **Placeholder External Imagery (`Projects.jsx`):** Commented-out `projects` array references `images.unsplash.com` and `cdn.jsdelivr.net` Devicons; `#13` + `#25` require verified real project screenshots instead.

---

## 5. Cloudinary Free vs. Vercel-Only Delivery Comparison

| Dimension | Option A: Vercel-Only (`next/image` enabled) | Option B: Cloudinary Free + `next/image` Custom Loader (Recommended for `#25`) |
| :--- | :--- | :--- |
| **Repo Bloat** | Large source photos (`18+ MB`) stay in Git & Vercel deployment bundle | Originals can be archived outside Git once migrated; keeps deployment lean |
| **Free-Tier Limits** | Vercel Hobby Image Optimization includes **5,000 source images/month** (recently metered per transformations/cache writes); hard limits on repo/deployment size | **Cloudinary Free:** `25` monthly credits (`1` credit = `1 GB` storage OR `1 GB` bandwidth OR `1,000` transformations, up to `25 GB` bandwidth/storage mix); verify current plan terms at setup |
| **Format & Quality** | `AVIF`/`WebP` via `/_next/image` (`q=75`), origin still fetched from Vercel static | Edge `f_auto,q_auto` (AVIF/WebP/JXL auto-negotiation), smart crop (`c_fill,g_auto` / `g_face`), DPR-aware widths |
| **Double-Transformation Risk** | None | **Avoidable:** Use a custom `next/image` `loader` pointing directly to `res.cloudinary.com/<cloud_name>/image/upload/...` (or `unoptimized` on pre-transformed CDN URLs) so `/_next/image` does NOT re-proxy Cloudinary |
| **Cache Headers** | `/_next/image` caches transformed variants; raw `public/` assets default to `max-age=0, must-revalidate` | Immutable CDN edge caching (`Cache-Control: public, max-age=31536000`) with versioned public IDs |
| **Rollback & Fallback** | Instant local `public/` serving | Retain `lib/media.js` mapping with local fallback URL + feature flag (`NEXT_PUBLIC_MEDIA_PROVIDER=local|cloudinary`) |

### Decision for Issue `#25`
Use **Cloudinary Free via a single custom `next/image` loader (`lib/cloudinaryLoader.js`) + centralized `lib/media.js` manifest**, targeting **only** verified, owner-approved photographs and project screenshots — while **fixing the blocking `LoadingScreen`/`PortalIntro` (`#8`) and removing `145` canvas frames (`#16`)**, because an image CDN alone cannot fix `0` initial images or `24.8 MB` GLB blocking!

---

## 6. Classification List: What Moves to Cloudinary vs. Stays Local vs. Excluded

### A. Migrate to Cloudinary (`portfolio-v2/` folder convention in `#25`)
1. `portfolio-v2/hero/`:
   - `me.png` (`687 KB`, `832×1248`) — Hero portrait (**`priority`**, `fetchPriority="high"`, `sizes="(max-width: 768px) 75vw, 35vw"`).
   - High-res studio/natural portrait (`me1.png` `12 MB` or updated portrait from `#11`, **only after owner approval**).
2. `portfolio-v2/about/`:
   - `blazer out.png` (`1.77 MB`) — About portrait (adjust container aspect ratio or upload portrait-cropped original so faces/shoulders aren't clipped in `3:4`).
   - Approved candid / workspace photos collected in `#11`.
3. `portfolio-v2/projects/`:
   - Verified screenshots for selected flagship case studies (`#13`), replacing Unsplash/Devicon placeholders.
4. `portfolio-v2/timeline/`:
   - Approved `hackathon certificates/` (`6` files, notably `GDG hackathon.png` `12.2 MB` -> resized to max `1200px` wide WebP/AVIF `< 150 KB`!).
   - Approved `Tech events/` (`DEVfest.jpg`, `GDG.jpeg`, `FOSS event.jpeg`, `BIT coding camp.jpg`, `VIT.png`, etc.).
   - Approved `College Festivals/` photos (`Diwali.jpeg`, `fest.jpeg`, `pongal fest.jpeg`, `us.jpg`, `S76BLACK.jpeg`) & `School/` (`boygp.jpg`, `gp.jpg`, `teamgp.jpg`).

### B. Keep Local in `public/`
- `public/assets/QR profile.svg` (`78 KB` vector SVG)
- `public/favicon.ico` (replace `0 B` file with valid icon) & small UI icons/SVGs
- `public/assets/Abhinivesh S resume.pdf` (`132 KB` downloadable PDF)
- Small verified local fallback thumbnails if needed for offline/error resilience (`onError` fallback)

### C. Exclude from Cloudinary & Hold / Remove (`#11` / `#16`)
- **Privacy Hold (Do Not Migrate Without Explicit Consent):** `id front.jpg` (`1.12 MB`) & `id back.jpg` (`658 KB`) — contain personal college ID card details; replace with stylized card artwork or redacted graphic unless owner explicitly approves.
- **Do Not Migrate (Non-Image / Scroll Sequences):** `pc_desk_intro.glb` (`24 MB`), `pc_desk/` (`84 MB`), `frames/` (`50` JPEGs), `frames2/` (`95` JPEGs), `20250412_121340.mp4` (`25 MB`), audio files (`10.3 MB`).
- **Delete / Archive Outside Repo (`#11`):** `Gemini_Generated_Image_*.png` (AI images), `lanyard.png` (`0 B`), duplicate `me (Copy).png`, `Abhinivesh S resume1.pdf`, unused `diwali.jpg`/`diwali1.jpg`, `desktop_fix_landing_page.png`, `demo intro pic .jpeg`.

---

## 7. Security, Quota & Delivery Architecture for `#25`

- **Secrets Policy:**
  - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is public and safe for read-only delivery URLs (`https://res.cloudinary.com/<cloud_name>/image/upload/...`).
  - `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` are **strictly server/local CLI only** (`.env.local`, gitignored) for one-time upload scripts — **never** prefixed with `NEXT_PUBLIC_` and **never** committed or sent to the browser.
- **Next.js Config (`next.config.mjs`):**
  - Remove `images: { unoptimized: true }`.
  - Restrict `images.remotePatterns` strictly to `protocol: 'https'`, `hostname: 'res.cloudinary.com'`, `pathname: '/<cloud_name>/image/upload/**'`.
  - Configure a custom `loaderFile` (`./lib/cloudinaryLoader.js`) that constructs `f_auto,q_auto,c_limit,w_${width}` URLs cleanly (no double optimization).
- **Transform Discipline (Free-Tier Credit Protection):**
  - Restrict `deviceSizes` / `imageSizes` in `next.config.mjs` to a concise set (e.g. `[360, 640, 828, 1200, 1920]`) so Cloudinary does not generate 15 redundant derived widths per asset.
  - Set `priority` **only** on the above-the-fold Hero portrait; `loading="lazy"` on all below-the-fold cards/galleries; explicit `sizes` and aspect-ratio wrappers on every image to keep `CLS < 0.05`.
- **Measurable Before/After Targets for `#25` (Combined with `#8` & `#16`):**
  - Initial `/` image request count: from **`0` (blocked 16.4s)** -> **Hero portrait requested immediately (`< 1s` on desktop/4G)**.
  - Total page image transfer weight (full scroll): from **`40.88 MiB` (`168` requests)** -> **`< 2.5 MiB`** (`> 93%` reduction).
  - Largest single image (`GDG hackathon.png`): from **`12.23 MB`** -> **`< 150 KB`** (`~98.8%` reduction).
  - Lighthouse Mobile Performance: from **`42`** -> target **`>= 85`**; TBT from **`143,190 ms`** -> target **`< 300 ms`** (validated with real runs in `#25` and `#23`).
- **Rollback Plan:**
  - Every entry in `lib/media.js` retains its verified `localFallbackSrc`. Setting `NEXT_PUBLIC_MEDIA_SOURCE=local` (or triggering `onError` per `<PortfolioImage />`) immediately reverts to local/Vercel delivery without code changes.
