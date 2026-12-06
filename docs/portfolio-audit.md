# Portfolio 2.0 — Read-Only Technical Audit (Gate 0 / Issue #6)

**Repository:** `https://github.com/ABHISA888/Portfolio`  
**Audit Base Commit:** `origin/main` @ `f29e6b9` (`Merge pull request #5 from ABHISA888/projectcard`)  
**Audit Branch:** `audit/6-portfolio-baseline`  
**Audit Date:** 2026-12-06  
**Environment Observed:** Node.js `v22.22.1`, npm `9.2.0`, Next.js `16.1.6` (Turbopack)

> Note on Working Tree State: At audit time, the local repository was checked out on `projectcard` (`23aacb5`) with uncommitted edits in `components/DeepDive.jsx` (replacing three staggered scroll-opacity/y text sections with a single persistent `"LET'S BUILD"` heading, adding vignette/z-index layers, and adjusting responsive typography). No production code or assets were modified during Gate 0.

---

## 1. Executive Summary

The current portfolio is a Next.js 16 App Router application that mounts a single `'use client'` entry point (`app/page.js`) wrapping an embedded `react-router-dom` `BrowserRouter`. While visually ambitious, the architecture currently suffers from six high-severity production issues:

1. **Blocked First-Load Experience:** `app/page.js` gates SSR HTML behind `if (!mounted)` (`<div className="min-h-screen bg-black" />`), then blocks the viewport with a mandatory `LoadingScreen` (`"Enter System"` button) followed by a `400vh` scroll-locked 3D `PortalIntro` (`24 MB` GLB). Primary content (`Hero`, `Navbar`, `Projects`) is not even mounted until both complete.
2. **Broken Direct URL Routing & Refresh:** `/about` only exists inside `react-router-dom` `<Routes>` inside `app/page.js`. Navigating directly to `/about` or refreshing on `/about` hits Next.js `404` (`/_not-found`).
3. **Auto-Playing Audio by Default:** `context/SoundContext.jsx` initializes `isMuted = false` and starts looping `/assets/bg_music.m4a` on the first `mousemove`, `scroll`, `click`, `touchstart`, or `keydown` event. Additional unguarded audio triggers fire on scroll (`Experience.jsx`), hover (`AboutPage.jsx`, `ModernSidebar.jsx`), and route mount (`PageTransition.jsx`).
4. **Simulated Contact Form & Unverified/Mismatched Content:** `components/Contact.jsx` uses `setTimeout(..., 2000)` to display `"Message Sent!"` without delivering any message. Email differs between `Contact.jsx` (`abhisa8888@gmail.com`) and `ModernSidebar.jsx` (`abhiniveshs8888@gmail.com`). `Projects.jsx` has its placeholder `projects` array commented out and shows a typo (`"Latest form GitHub"`) with no error UI on API failure.
5. **Severe Asset Bloat (`218 MB` in `public/`):** Includes an unreferenced `84 MB` `public/assets/pc_desk/` folder alongside the `24 MB` `pc_desk_intro.glb`, an unreferenced `25 MB` `.mp4`, `12 MB` `me1.png`, `12 MB` `GDG hackathon.png`, `13 MB` across 145 JPEG frames (`frames/` + `frames2/`), and `images: { unoptimized: true }` with zero `next/image` usage.
6. **Broken Lint & CI Tooling:** `npm run lint` runs `next lint` (removed in Next.js 16), `npx eslint .` crashes because `eslint.config.js` imports `eslint-plugin-react-refresh` (missing from `package.json` and `node_modules`), `.eslintrc.json` is an orphaned legacy config, `README.md` is still the Vite template, and no `.github/workflows` exist.

---

## 2. Current Route Map

| Route / Hash | Defined In | Router Mechanism | Actual Behavior | Issues Found |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `app/page.js` | Next.js App Router + `BrowserRouter` `<Route path="/">` | Renders black screen until `mounted`, then `LoadingScreen` -> `PortalIntro` -> `MainHome` | SSR content missing (`!mounted` guard); 2 blocking onboarding gates; `2300vh` total pinned/scroll sections |
| `/about` | `app/page.js` line 108 | `react-router-dom` `<Route path="/about" element={<AboutPage />} />` | Works **only** via client-side click from `Navbar` or `Experience` (`HeaderCard`) | **404 on direct visit or browser refresh** because `app/about/page.js` does not exist; no Next.js metadata/SEO |
| `/?scroll=<id>` | `app/page.js` lines 29–42 | Query param read by `useLocation()` + `react-scroll` `scroller.scrollTo` | `setTimeout(..., 800)` scrolls after navigating back from `/about` | Hardcoded `800ms` delay races with `PageTransition` (`800ms` exit + `800ms` enter = `1600ms`) and Lenis |
| `#home`, `#skills`, `#projects`, `#experience`, `#contact` | `app/page.js` lines 50–78 | `react-scroll` `<Element name="...">` + `Contact.jsx` `id="contact"` | Scrolled via `react-scroll` `ScrollLink` / `scroller` or `window.scrollTo` | Competes with Lenis smooth scrolling; `Navbar` uses non-focusable `<span>` for Skills/Projects/Experience |
| `/_not-found` | Next.js built-in | Next.js App Router | Serves 404 | Triggered on direct `/about` load |

---

## 3. Component & Context Inventory

### 3.1 Active Components (`app/page.js` tree)

| File | Role | Libraries Used | Key Findings & Defects |
| :--- | :--- | :--- | :--- |
| `app/layout.js` | Root HTML shell, `Outfit` Google font, metadata | `next/font/google` | No early theme init script (risk of FOUC if `!mounted` guard is removed); `Outfit` fetch fails under Turbopack without `NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS=1` |
| `app/globals.css` | Tailwind v4 `@import "tailwindcss"`, `@variant dark`, marquee & stack/lanyard CSS | Tailwind CSS v4 | Only basic `body` dark/light classes; no semantic design tokens; no `@media (prefers-reduced-motion: reduce)` fallbacks |
| `app/page.js` | Root orchestrator (`ThemeProvider`, `SoundProvider`, `Router`, `Lenis`, `LoadingScreen`, `PortalIntro`) | `react-router-dom`, `lenis`, `framer-motion`, `react-scroll` | Single `'use client'` root bundles entire site into monolithic client chunks (`4.4 MB` total chunks); `requestAnimationFrame(raf)` loop has no `cancelAnimationFrame` cleanup (line 145); `mounted` state blocks SSR |
| `context/ThemeContext.jsx` | Dark/light state + `.dark` class toggle | React Context | Defaults to `'light'` instead of OS `prefers-color-scheme`; reads `localStorage` inside `useState` initializer; has `eslint-disable-next-line react-refresh/only-export-components` |
| `context/SoundContext.jsx` | Global audio state & background music | HTML5 `Audio` | `isMuted` defaults to `false`; attaches global `['click', 'scroll', 'touchstart', 'keydown', 'mousemove']` listeners; `playSound` spawns uncapped overlapping `new Audio(src)` instances; no `visibilitychange` pause |
| `components/LoadingScreen.jsx` | Fullscreen preloader (`z-[10000]`) | `@react-three/drei` `useProgress`, `framer-motion` | Mandatory `"Enter System"` button blocks site access; `1000ms` exit timeout; tracks `PCDesk`'s `24 MB` GLB preload |
| `components/PortalIntro.jsx` | 3D desk scroll-zoom intro (`h-[400vh]`, `z-[9999]`) | `@react-three/fiber`, `@react-three/drei`, `gsap`, `ScrollTrigger`, `useGSAP` | Mandatory `400vh` scroll before `onComplete()` mounts main site; no skip button; calls `camera.updateProjectionMatrix()` every `useFrame`; fires `volume: 0.9` epic impact WAV on complete |
| `components/PCDesk.jsx` | 3D GLTF mesh + `<Html>` monitor overlay | `@react-three/drei` (`useGLTF`, `Html`) | Module-level `useGLTF.preload('/assets/pc_desk_intro.glb')` forces `24 MB` download immediately on module load; CC-BY-4.0 attribution (`public/assets/pc_desk/license.txt`) is not surfaced on the site |
| `components/Navbar.jsx` | Floating top navigation (`z-[1000]`) | `framer-motion`, `react-scroll`, `react-router-dom`, `react-icons` | Expands `70% -> 100%` width on scroll (opposite of compact shrink behavior); hardcoded dark background (`rgba(10,10,10,0.6)` / `rgba(0,0,0,0.8)`) & white text even in light theme; `<div onClick>` / `<span onClick>` nav items inaccessible via keyboard; mobile drawer lacks Escape handler & focus trap |
| `components/ModernSidebar.jsx` | Left vertical dot-rail navigation (`lg:flex`) | `framer-motion`, `react-scroll`, `react-router-dom` | Hardcoded `text-white/20` invisible in light mode and low-contrast in dark mode; plays sound on hover; `<div onClick>` non-accessible on `/about`; links to `abhiniveshs8888@gmail.com` (inconsistent with `Contact.jsx`) |
| `components/ThemeToggle.jsx` | Pill sun/moon theme switch | `framer-motion`, `react-icons` | Works functionally; triggers sound effect on toggle; has minor unused `group-hover` opacity div without parent `group` |
| `components/PageTransition.jsx` | Route transition wrapper | `framer-motion`, `react-router-dom` | Animates `filter: blur(50px)` + `scale: 1.1` over `800ms` exit + `800ms` enter (`1.6s` total block); plays page-turn WAV on mount |
| `components/Hero.jsx` | Initial home viewport | `framer-motion`, `react-icons` | No primary/secondary CTA buttons; imports unused `FaGithub, FaLinkedin, FaEnvelope`; raw `<img>` for `/assets/me.png` (`671 KB`); infinite CSS/Motion blobs without reduced-motion guard; no `<h1>` semantic hierarchy alignment across sections |
| `components/Marquee.jsx` | Horizontal skill banner | `framer-motion` | Infinite `x: ["0%", "-50%"]` without reduced-motion check; rendered 3 times on Home |
| `components/ParallaxHero.jsx` | `600vh` canvas scroll-frame showcase (`"ABHI PRIME"`) | `framer-motion`, `framesList2.js` | Preloads 95 JPEGs (`8.8 MB`) via `new Image()`; **no `onerror` handler** (a single failed frame leaves `"Syncing Reality..."` stuck forever); `h-[600vh]` pins/traps scroll |
| `components/Skills.jsx` | 3D spherical tag cloud (`Canvas`) | `@react-three/fiber`, `@react-three/drei` (`Float`, `OrbitControls`, `Stars`, `Html`) | Always renders WebGL `<Canvas>` + 5000 `<Stars>` + 17 `<Html>` DOM nodes; no keyboard navigation or project-evidence links; unused `Word` function left in file |
| `components/Projects.jsx` | GitHub repo grid | `framer-motion`, `react-icons` | Featured `projects` array (Unsplash/Devicon placeholders) is commented out; live GitHub fetch (`api.github.com/users/ABHISA888/repos`) has **no error state** and heading typo `"Latest form GitHub"`; `ProjectCard` uses clickable `<div>` with `window.open` |
| `components/Experience.jsx` | Desktop `500vh` 3D book flip + Mobile stack | `framer-motion`, `Lanyard`, `Stack`, `react-router-dom` | Desktop `h-[500vh]` scroll trap; fires page-turn audio on scroll; `HeaderCard` CTA says `"View Full Resume"` but routes to `/about`; `Card_Startup` (`OnetoZtechnologies`) has `"currently"` and `"Details dropping soon."`; unoptimized images in `Stack` |
| `components/Lanyard.jsx` | 3D physics ID badge inside `Card_College` | `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier`, `meshline`, `three` | Pulls heavy Rapier WASM physics into main bundle; uses `/assets/id front.jpg` (`1.1 MB`) & `/assets/id back.jpg` (`643 KB`); `CanvasTexture` created in `useEffect` without disposal |
| `components/Stack.jsx` | Draggable photo card stack | `framer-motion` | Uses `Math.random()` in initial `useState` for keys; infinite shimmer animation on every card; drag-only interaction lacks keyboard next/prev control |
| `components/DeepDive.jsx` | `800vh` canvas scroll-frame section (`"LET'S BUILD"`) | `framer-motion`, `framesList.js` | Preloads 50 JPEGs (`4.2 MB`) with no `onerror`; `h-[800vh]` excessive scroll height; `resizeCanvas` sets DPR-scaled dimensions without clamping high-DPR memory |
| `components/Contact.jsx` | Contact info + form | `framer-motion`, `react-icons` | **Simulated `setTimeout` form submission**; exposes personal phone (`+91 63807 88243`); email `abhisa8888@gmail.com` mismatches `ModernSidebar.jsx`; `"Available for freelance"` claim needs verification; social icon links lack `aria-label` |
| `components/AboutPage.jsx` | `/about` view with optional "Game Mode" | `framer-motion`, `canvas-confetti`, `react-icons` | Imports unused `downpose.png`; Game Mode plays looping sci-fi MP3, hover sounds, and confetti; `Math.random()` rendered during render inside `SCAN_SEQ_00{...}`; `onMouseEnter` QR hover has no keyboard/click toggle |

### 3.2 Unused / Orphaned Components

| File | Status | Observation |
| :--- | :--- | :--- |
| `components/About.jsx` | Unused | Never imported; has simulated QR placeholder (`"SCAN TO CONNECT"`) and non-functional buttons |
| `components/CardStack.jsx` | Unused | Never imported; contains **fictional placeholder certificates** (`"HackMIT Winner"`, `"Full Stack Cert / Meta"`, `"AI Hackathon / Mistral"`) — must be removed/never published |
| `components/Lightning.jsx` | Unused | Never imported; raw WebGL shader loop with no reduced-motion guard |
| `components/MarqueeStrips.jsx` | Unused | Never imported; superseded by `components/Marquee.jsx` |
| `components/SoundToggle.jsx` | Imported in `app/page.js` (line 21), **never rendered** | Dead import; audio control currently lives inside `Navbar.jsx` and `AboutPage.jsx` |
| `components/VantaClouds.jsx` | Entirely commented out | References `vanta/dist/vanta.clouds.min` |

---

## 4. Dependency & Tooling Audit

### 4.1 Reproducible Command Verification (2026-12-06)

| Check | Command | Outcome | Exact Finding |
| :--- | :--- | :--- | :--- |
| Lint (package script) | `npm run lint` (`next lint`) | **FAILED (exit 1)** | `Invalid project directory provided, no such directory: .../Portfolio/lint` (`next lint` was removed in Next.js 16) |
| ESLint CLI | `npx eslint . --max-warnings=0` | **FAILED (exit 2)** | `Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'eslint-plugin-react-refresh' imported from .../eslint.config.js` |
| Production Build (default) | `npm run build` (`next build`) | **FAILED** | Turbopack failed to fetch Google Font `Outfit` (`https://fonts.googleapis.com/css2?family=Outfit...`) due to TLS certificate verification error |
| Production Build (system TLS) | `NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS=1 npm run build` | **PASSED (exit 0)** | Compiled in `10.1s`; static generation `762.5ms`; routes: `/` (`Static`) and `/_not-found` (`Static`) |
| Dependency tree check | `npm ls --all --depth=0` | **5 extraneous packages** | `@emnapi/core`, `@emnapi/runtime`, `@emnapi/wasi-threads`, `@napi-rs/wasm-runtime`, `@tybys/wasm-util` reported extraneous; `eslint-plugin-react-refresh` absent from lockfile |

### 4.2 Unused / Conflicting Dependencies in `package.json`

- **Unused runtime packages:** `firebase` (`^12.8.0`), `motion` (`^12.26.1` — unused alongside `framer-motion`), `@react-three/postprocessing` (`^3.0.4`), `postprocessing` (`^6.38.2`), `classnames` (`^2.5.1`), `vanta` (`^0.5.24` — only in commented `VantaClouds.jsx`).
- **To retire via App Router migration:** `react-router-dom` (`^7.9.6` / installed `7.12.0`), `react-scroll` (`^1.9.3`).
- **Config conflicts:** `eslint.config.js` (Vite template) vs `.eslintrc.json` (Next legacy config) vs `README.md` (Vite template). `tailwind.config.mjs` exists alongside Tailwind v4 `@import "tailwindcss"` in `app/globals.css`.

---

## 5. Content Integrity, Privacy & Asset Findings

### 5.1 Content Claims Requiring Owner Verification (Linked to #7, #11, #13, #14, #15)
- **Contact Form (`Contact.jsx`):** Simulated `setTimeout` must be replaced with real verified delivery (e.g., Next.js Route Handler + Resend/SMTP or verified endpoint, or transparent `mailto:` fallback if unconfigured).
- **Email Discrepancy:** `abhisa8888@gmail.com` (`Contact.jsx`) vs `abhiniveshs8888@gmail.com` (`ModernSidebar.jsx`).
- **Personal Phone & Freelance Badge:** `+91 63807 88243` and `"Available for freelance"` require owner confirmation before publishing.
- **Projects (`Projects.jsx`):** Commented-out projects (`Elegant E-Commerce`, `Word Hunt`, `Indiehub`, `AI enthusiast's Hub`, `OpenHub AI`, `GitGenei`) use Unsplash/Devicon placeholders; Master Prompt also lists candidate projects (`ENDURA`, `GitGenei`, `Contribase`, `SiteShield AI`, `AgentGate`, `RepoCodeNavi`) to verify against GitHub repos.
- **Experience (`Experience.jsx`):** Verify `OnetoZtechnologies` role/dates (`"currently"`, `"Details dropping soon."`), `Kalvium x UoM` dates (`"Present"`), High School (`"2022 - 2024"`), and hackathon titles/projects (`Azure`, `GDG Hackathon`, `Hack the Horizon`, `Pinnacle`).
- **Resumes:** Two PDFs exist in `public/assets/`: `Abhinivesh S resume.pdf` (`132 KB`, modified Jun 2 2026) and `Abhinivesh S resume1.pdf` (`103 KB`, Feb 5 2026).

### 5.2 Assets Inventory Summary (`public/` = `218 MB`)
- **3D Model & Unreferenced Raw Source:** `pc_desk_intro.glb` (`24 MB`) + unreferenced `public/assets/pc_desk/` (`84 MB`: `scene.gltf`, `scene.bin`, `81 MB` textures, `license.txt` CC-BY-4.0).
- **Unreferenced Large Media:** `College Festivals/20250412_121340.mp4` (`25 MB`), `me1.png` (`12 MB`, `2304x4096`), `downpose.png` (`1.4 MB`), `Gemini_Generated_Image_*.png` (`1.8 MB` + `585 KB`), `desktop_fix_landing_page.png` (`682 KB`), `demo intro pic .jpeg` (`265 KB`), `16-fractal-glass-hero-gradients.jpg` (`699 KB`), `17-fractal-glass-texture-light-gradients.jpg` (`785 KB`), `Abhi-nav icon.png` (`1.7 MB`).
- **Zero-byte files:** `public/assets/lanyard.png` (`0 B`), `public/favicon.ico` (`0 B`).
- **Oversized Used Images:** `hackathon certificates/GDG hackathon.png` (`12 MB`, `4096x2304`), `gamigied about img.png` (`3.7 MB`), `blazer out.png` (`1.7 MB`), `Tech events/` (`12 MB` across 21 files), `College Festivals/` photos (`~7 MB` excluding MP4), `id front.jpg` (`1.1 MB`) & `id back.jpg` (`643 KB` — personal ID photos in public folder!).
- **Frame Sequences:** `frames/` (50 JPEGs, `4.2 MB`) + `frames2/` (95 JPEGs, `8.8 MB`).
- **Audio (`~6.8 MB` across 8 files):** `storm_transition.wav` (`3.2 MB`), `mixkit-sci-fi-score-464.mp3` (`3.0 MB`), `magic-transition-sweep-presentation.wav` (`1.0 MB`), `bg_music.m4a` (`964 KB`), `mixkit-movie-trailer-epic-impact-2908.wav` (`839 KB`), `game-level-completed.wav` (`611 KB`), `big-thunder-recorded-in-stereo-with-rain-fall-and-lightning-67697.mp3` (`357 KB`), `mixkit-retro-game-notification-212.wav` (`254 KB`), `mixkit-big-paper-page-turn-1105.wav` (`144 KB`).

---

## 6. Prioritized Backlog Mapping & Risk Register

### 6.1 Prioritized Implementation Sequence (Mapped to Existing Issues #6–#23)

1. **Issue #6 (P0 — Current):** Gate 0 read-only audit & architecture baseline docs.
2. **Issue #7 (P0):** Fix contact form delivery + verify all portfolio facts/links/content.
3. **Issue #8 (P0):** Remove blocking `LoadingScreen` / `400vh` `PortalIntro` gate (make optional/skippable) + make audio muted by default & opt-in.
4. **Issue #21 (P0):** Image delivery audit & verified baseline metrics (coordinate with #11).
5. **Issue #19 (P1 — Recommend early or alongside #9):** Repair `npm run lint` (ESLint 9 + Next 16), add CI workflow & PR template.
6. **Issue #9 (P1):** Dual-theme (dark + light) design system & semantic tokens (overrides #6's outdated dark-only note per Master Prompt Gate 1).
7. **Issue #10 (P1):** Responsive shrinking/expanding floating navbar + accessible mobile drawer + App Router `/about` migration.
8. **Issue #11 (P1):** Collect/optimize authentic user-owned assets; remove unused `84 MB` `pc_desk/`, `.mp4`, zero-byte files, and personal ID exposures.
9. **Issue #12 (P1):** Cinematic home hero with verified portrait, CTAs, and selective typography reveal.
10. **Issue #13 (P1):** Verified featured project gallery & case-study components (3–4 strongest projects).
11. **Issue #14 (P1):** Redesign About page as authentic personal story (restrained alternative to Game Mode).
12. **Issue #15 (P1):** Evidence-driven Skills & Experience timeline (replace decorative 3D/500vh pinning).
13. **Issue #16 (P1):** Unified Motion Engine (GSAP ScrollTrigger + Motion + optional centralized Lenis + App Router transitions).
14. **Issue #17 (P2):** Selective React Bits integration (5–8 components max, verified docs & licenses).
15. **Issue #18 (P2):** Refined optional Web Audio / sound design & license verification.
16. **Issue #22 & #23 (P1):** Cloudinary CDN integration (if warranted by #21) & CDN rollout QA.
17. **Issue #20 (P1):** Final responsive, WCAG AA, Lighthouse & release QA.

### 6.2 Risk Register

| ID | Risk | Severity | Evidence | Mitigation Issue |
| :--- | :--- | :--- | :--- | :--- |
| R1 | Mandatory loader + 400vh 3D intro prevents visitors/recruiters from seeing Hero immediately | Critical | `app/page.js`, `LoadingScreen.jsx`, `PortalIntro.jsx` | #8 |
| R2 | Direct `/about` URL or page refresh returns 404 | High | `BrowserRouter` in `app/page.js`, no `app/about/page.js` | #10 / #16 |
| R3 | Auto-playing music & scroll/hover SFX violate browser UX and accessibility | High | `SoundContext.jsx`, `AboutPage.jsx`, `Experience.jsx` | #8 / #18 |
| R4 | Contact form falsely reports `"Message Sent!"` via `setTimeout` | Critical | `Contact.jsx` lines 29–39 | #7 |
| R5 | `218 MB` `public/` assets & `4.4 MB` monolithic JS chunks hurt mobile loading | High | `du -sh public`, `.next/static/chunks/` | #21, #11, #16 |
| R6 | `npm run lint` & `eslint` fail out of the box; no CI gate | High | `package.json`, `eslint.config.js` | #19 |
| R7 | Uncommitted `DeepDive.jsx` local WIP edit vs `origin/main` | Low | `git status` on `projectcard` | Confirm with owner before #15/#16 |
| R8 | Contradiction between Issue #6 ("dark-only") and Master Prompt / Issue #9 ("dual-theme") | Medium | Issue #6 body vs Issue #9 & Gate 1 | Resolved: follow dual-theme (#9) |
