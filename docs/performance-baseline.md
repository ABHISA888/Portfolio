# Portfolio 2.0 — Verified Performance & Build Baseline (Gate 0 / Issue #6)

**Audit Date:** 2026-12-06  
**Commit Audited:** `origin/main` @ `f29e6b9`  
**Methodology:** Direct filesystem, build-artifact, and CLI measurement only. **No Lighthouse, Core Web Vitals (LCP/CLS/INP), or network waterfall scores are invented or estimated here** — live browser/Lighthouse baseline measurements are tracked in Issue #21 (`docs/image-performance-baseline.md`) and Issue #20 (`docs/qa.md`).

---

## 1. Build & Static Output Baseline

### Commands Executed
1. `npm run lint` -> **Failed** (`next lint` removed in Next.js 16.1.6; treated `lint` as a directory).
2. `npx eslint . --max-warnings=0` -> **Failed** (`ERR_MODULE_NOT_FOUND: Cannot find package 'eslint-plugin-react-refresh'`).
3. `npm run build` -> **Failed** (Turbopack failed to fetch Google Font `Outfit` over HTTPS due to TLS certificate validation error).
4. `NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS=1 npm run build` -> **Succeeded**:
   - Compile time: `10.1s`
   - Static page generation (`3/3` workers): `762.5ms`
   - Route table:
     - `/` — Static (`○`)
     - `/_not-found` — Static (`○`)

### Measured Client Bundle & Static HTML Artifacts (`.next/`)

| Artifact | Measured Size | Observation |
| :--- | :--- | :--- |
| `.next/server/app/index.html` | `6,420 B` (`6.3 KB`) | Contains only `<div class="min-h-screen bg-black"></div>` because `app/page.js` blocks SSR behind `if (!mounted)` |
| `.next/static/chunks/` (total) | `4.4 MB` | Entire site (R3F, Three.js, Rapier WASM, GSAP, Framer Motion, React Router, React Scroll, Lenis, Confetti) bundled into single route |
| Largest chunk `8bd4b445d6a49ec1.js` | `2.2 MB` | Unsplit vendor/3D/physics/animation payload |
| Second largest `a86b3dfa5a0e6a85.js` | `1.5 MB` | Secondary vendor/UI payload |
| `045c83caa4d15373.js` | `198 KB` | App/runtime chunk |
| `2b88a212f25cfb8c.js` | `155 KB` | App/runtime chunk |
| `a6dad97d9634a72d.js` | `110 KB` | Polyfills |
| `0e531848cdfa245c.css` | `87 KB` | Compiled Tailwind CSS |

---

## 2. Public Asset Weight Breakdown (`public/` = `218 MB` total)

| Path | Measured Disk Size | Dimensions / Count | Referenced In Code? | Optimization / Action Target |
| :--- | :--- | :--- | :--- | :--- |
| `public/assets/pc_desk/` | **`84 MB`** (`81 MB` textures + `2.9 MB` `scene.bin`) | Raw glTF + PNG/JPEG textures | **No** (dead source files) | Remove from `public/` (#11) |
| `public/assets/College Festivals/20250412_121340.mp4` | **`25 MB`** | 1 MP4 video | **No** | Remove or archive outside `public/` (#11) |
| `public/assets/pc_desk_intro.glb` | **`24 MB`** | 1 GLB model | Yes (`PCDesk.jsx`, `useGLTF.preload`) | Defer/make optional (#8) & compress/replace (#11) |
| `public/assets/hackathon certificates/` | **`18 MB`** | 6 files (`GDG hackathon.png` alone is `12 MB`, `4096x2304`) | Yes (`Experience.jsx`) | Resize/WebP/AVIF for card display (#11, #21) |
| `public/assets/me1.png` | **`12 MB`** | `2304x4096` PNG | **No** | Remove/archive outside `public/` (#11) |
| `public/assets/Tech events/` | **`12 MB`** | 21 files (5 referenced in `Experience.jsx`, 16 unreferenced) | Partially (5 of 21) | Prune unreferenced, resize/optimize used (#11) |
| `public/assets/frames2/` | **`8.8 MB`** | 95 JPEGs | Yes (`ParallaxHero.jsx`) | Re-evaluate/replace `600vh` sequence (#16, #11) |
| `public/assets/frames/` | **`4.2 MB`** | 50 JPEGs | Yes (`DeepDive.jsx`) | Re-evaluate/replace `800vh` sequence (#16, #11) |
| `public/assets/` audio (9 files) | **`~10.3 MB` total** | WAV/MP3/M4A | Partially (5 files used, 4 unused) | Remove unused audio, compress/verify licenses (#8, #18) |
| `public/assets/College Festivals/` (photos) | **`~7.0 MB`** | 7 photos (5 referenced, 2 duplicate `diwali.jpg`/`diwali1.jpg` `2.4 MB` each) | Partially | Prune unused, optimize (#11) |
| `public/assets/gamigied about img.png` | **`3.7 MB`** | `2394x3142` PNG | Yes (`AboutPage.jsx` Game Mode) | Optimize/re-evaluate (#14, #11) |
| `public/assets/Gemini_Generated_Image_*.png` | **`2.4 MB`** (`1.8 MB` + `585 KB`) | `832x1248`, `720x1080` PNGs | **No** | Remove AI-generated images (#11) |
| `public/assets/blazer out.png` | **`1.7 MB`** | `3717x1978` PNG | Yes (`AboutPage.jsx`, `About.jsx`) | Resize + WebP/AVIF via `next/image` (#11, #21) |
| `public/Abhi-nav icon.png` | **`1.7 MB`** | `1536x2048` PNG | **No** | Remove or resize to icon dimensions (#11) |
| `public/16-fractal-glass-hero-gradients.jpg` + `17-fractal-glass...jpg` | **`1.48 MB`** | `3200x2000`, `4000x2400` JPEGs | Only `17-...` in unused `About.jsx` | Remove if unused (#11) |
| `public/assets/downpose.png` | **`1.4 MB`** | `2816x1536` PNG | Imported in `AboutPage.jsx` (unused var) | Audit usage / optimize (#11, #14) |
| `public/assets/id front.jpg` & `id back.jpg` | **`1.75 MB`** (`1.1 MB` + `643 KB`) | `1712x2632` JPEGs | Yes (`Lanyard.jsx`) | Privacy review + downscale/replace (#11) |
| `public/assets/me.png` & `me (Copy).png` | **`1.34 MB`** (`671 KB` each) | `832x1248` PNGs | `me.png` used in `Hero.jsx`; `(Copy)` unused | Remove duplicate, serve `me.png` via `next/image` (#11, #12) |
| `public/assets/desktop_fix_landing_page.png` & `demo intro pic .jpeg` | **`947 KB`** | 2 screenshots | **No** | Remove/move out of `public/` (#11) |
| `public/assets/Abhinivesh S resume*.pdf` | **`235 KB`** (`132 KB` + `103 KB`) | 2 PDFs | `Abhinivesh S resume.pdf` used | Remove duplicate `resume1.pdf` after owner check (#11) |
| `public/assets/School/` | **`144 KB`** | 3 JPEGs | Yes (`Experience.jsx`) | Optimize via `next/image` (#11) |
| `public/assets/QR profile.svg` | **`78 KB`** | 1 SVG | Yes (`AboutPage.jsx`) | Retain & verify target URL |
| `public/assets/lanyard.png` & `public/favicon.ico` | **`0 B`** | Empty files | No | Fix `favicon.ico` & delete empty `lanyard.png` (#11) |

---

## 3. Architectural Performance Bottlenecks Identified

1. **Zero SSR First Paint:** `if (!mounted)` in `app/page.js` forces blank black HTML until JS downloads, parses, and hydrates.
2. **Eager 24 MB GLB Preload:** `PCDesk.jsx` calls `useGLTF.preload('/assets/pc_desk_intro.glb')` at module top level, initiating a `24 MB` binary download immediately on page load.
3. **145 Unoptimized Canvas Frames (`13 MB`):** `ParallaxHero` (`95` frames) and `DeepDive` (`50` frames) preload every frame unconditionally on `/` mount with no lazy loading, no `onerror` fallback, and DPR-multiplied canvas redraws.
4. **Unoptimized Images:** `next.config.mjs` sets `images: { unoptimized: true }` and zero components use `next/image` (serving `4096x2304` and `3717x1978` raw PNGs).
5. **Multiple WebGL Contexts & Physics:** `PortalIntro` (`Canvas`), `Skills` (`Canvas` + 5000 stars + 17 `Html` overlays), and `Lanyard` (`Canvas` + Rapier WASM physics) all ship in the single `/` bundle.

---

## 4. Next Measurement Steps (Not Yet Executed)

Per Issue #21 and Issue #20, the following browser-level measurements must be captured in dedicated PRs using real Chrome DevTools / Lighthouse runs against a production server (`npm run build && npm run start`):
- Cold-cache and repeat-visit network waterfalls at `360px` (mobile) and `1440px` (desktop).
- Real Lighthouse scores (Performance, Accessibility, Best Practices, SEO) and Core Web Vitals (`LCP`, `CLS`, `INP`, `TBT`).
- Memory/FPS profiling of WebGL scenes and scroll chapters.
