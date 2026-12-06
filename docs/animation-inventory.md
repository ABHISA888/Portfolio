# Portfolio 2.0 — Animation & Interaction Inventory (Gate 0 / Issue #6)

This document inventories every animation, scroll-linked effect, WebGL scene, and audio trigger currently present in the codebase, along with conflict and performance observations.

---

## 1. Animation Libraries Installed

| Package | Version (`package.json`) | Usage Status | Notes |
| :--- | :--- | :--- | :--- |
| `framer-motion` | `^12.29.2` | **Active (Primary)** | Used in `app/page.js` and 12 components |
| `motion` | `^12.26.1` | **Unused duplicate** | Zero imports; redundant with `framer-motion` |
| `gsap` / `@gsap/react` | `^3.14.2` / `^2.1.2` | **Active (Intro only)** | Used only in `PortalIntro.jsx` |
| `lenis` | `^1.3.17` | **Active (Root)** | Instantiated in `app/page.js`, unsynced with GSAP |
| `@react-three/fiber` | `^9.5.0` | **Active** | Used in `PortalIntro.jsx`, `Skills.jsx`, `Lanyard.jsx` |
| `@react-three/drei` | `^10.7.7` | **Active** | `useProgress`, `Environment`, `ContactShadows`, `PerspectiveCamera`, `useGLTF`, `Html`, `Float`, `OrbitControls`, `Stars`, `useTexture`, `Lightformer` |
| `@react-three/rapier` | `^2.2.0` | **Active** | Physics simulation in `Lanyard.jsx` (WASM) |
| `meshline` | `^3.3.1` | **Active** | Lanyard strap mesh in `Lanyard.jsx` |
| `@react-three/postprocessing` / `postprocessing` | `^3.0.4` / `^6.38.2` | **Unused** | Zero imports |
| `canvas-confetti` | `^1.9.4` | **Active** | Used in `AboutPage.jsx` Game Mode |
| `react-scroll` | `^1.9.3` | **Active** | Used in `app/page.js`, `Navbar.jsx`, `ModernSidebar.jsx` |
| `vanta` | `^0.5.24` | **Unused** | Only in commented-out `VantaClouds.jsx` |

---

## 2. Per-Component Animation Inventory

| Component | Engine / API | Trigger / Behavior | Duration / Scroll Span | Issues & Conflicts |
| :--- | :--- | :--- | :--- | :--- |
| `app/page.js` | `Lenis` + `framer-motion` (`AnimatePresence`, `motion.div`) | Smooth wheel scroll (`lerp: 0.05`, `wheelMultiplier: 0.6`); `opacity` mount fade | Continuous RAF loop | Uncancelled `requestAnimationFrame`; Lenis never calls `ScrollTrigger.update()`; conflicts with `react-scroll` `scroller.scrollTo` (`800ms` timeout) |
| `LoadingScreen.jsx` | `framer-motion` + `@react-three/drei` `useProgress` | 20ms `setInterval` progress bar; fullscreen `exit` blur (`20px`) + `scale: 1.1` | Blocks until user clicks `"Enter System"` + `1000ms` exit | Mandatory interaction gate; depends on `PCDesk` GLTF load |
| `PortalIntro.jsx` | `GSAP` `timeline` + `ScrollTrigger` + `R3F` `useFrame` | `pin: true`, `scrub: 1`, zooms camera & spotlight into 3D monitor | `h-[400vh]` (`end: "+=400%"`) | Locks user in 4-screen scroll sequence before site loads; calls `camera.updateProjectionMatrix()` every frame; no reduced-motion bypass |
| `PageTransition.jsx` | `framer-motion` `AnimatePresence mode="wait"` | Route key (`location.pathname`) | `800ms` exit + `800ms` enter (`1.6s`) | Animates `filter: blur(50px)` -> `0px` -> `blur(20px)`, very GPU-heavy |
| `Navbar.jsx` | `framer-motion` (`useScroll`, `useSpring`, `useTransform`) | Expands `width` `70% -> 100%`, `top` `20px -> 0px`, `borderRadius` `40px -> 0px`, `backdropFilter` `blur(20px -> 10px)` | `0px` to `200px` scroll | Expands to full width instead of shrinking to compact dock; animates layout `width` & `padding` every frame; hardcoded dark colors |
| `ModernSidebar.jsx` | `framer-motion` | Pulsing status dot (`repeat: Infinity`), hover scale & blur slide-out labels | Continuous + hover | Hidden below `lg`; invisible `text-white/20` in light mode |
| `ThemeToggle.jsx` | `framer-motion` (`layout` spring, `AnimatePresence`) + CSS `animate-spin-slow` | Click toggle | `300ms` icon swap + infinite sun spin | Infinite spin ignores reduced motion |
| `Hero.jsx` | `framer-motion` (`useScroll`, `useTransform`, infinite blob keyframes) | Two infinite blurred blobs (`20s`, `25s` linear); `textY` `0% -> 50%`, `imageY` `0% -> 15%`, `imageScale` `1 -> 1.1` | `100vh` | Continuous GPU blur blob animation; no entrance choreography or CTA interactions |
| `Marquee.jsx` | `framer-motion` | Infinite `x: ["0%", "-50%"]` (`30s` linear) | Continuous (x3 instances on `/`) | Duplicates DOM; no reduced-motion pause |
| `ParallaxHero.jsx` | `framer-motion` (`useScroll`, `useSpring`, `useMotionValueEvent`) + Canvas 2D | Scrubs 95 JPEG frames (`frames2/`) across `600vh` sticky container + `whileInView` text | `h-[600vh]` | **No `onerror` handler** on frame preload; `requestAnimationFrame` per `smoothProgress` tick; `600vh` scroll trap |
| `Skills.jsx` | `R3F` `<Canvas>` + `<OrbitControls autoRotate>` + `<Stars count={5000}>` + 17 `<Float>` + `<Html>` | Continuous 3D rotation & floating CSS-projected HTML pills | Continuous | 5000 star vertices + 17 DOM `<Html>` projections updated every frame; blocks keyboard/screen-reader discovery of skills |
| `Projects.jsx` | `framer-motion` (`whileInView`, hover `-translate-y-2`) | Scroll entrance per card (`delay: index * 0.1`) | Viewport entry | Featured project cards commented out; GitHub cards animate cleanly |
| `Experience.jsx` | `framer-motion` (`useScroll`, `useTransform`, `rotateY` 3D book flip) + `Stack` + `Lanyard` | Desktop: flips 7 cards (`0 -> -110deg` `rotateY`) over `500vh`; Mobile: `whileInView` cards | `h-[500vh]` (desktop) | Traps desktop users for 5 viewports; mounts `Lanyard` WebGL + Rapier physics inside `Card_College`; fires audio on scroll progress |
| `Lanyard.jsx` | `R3F` + `@react-three/rapier` + `meshline` + `useFrame` | 3D physics rope + draggable ID card | Continuous physics step (`1/60`) | Heavy WASM physics engine; forces `document.body.style.cursor`; does not pause when off-screen |
| `Stack.jsx` | `framer-motion` (`drag`, `useMotionValue`, `useTransform`) | Drag or click top card to cycle; infinite shimmer sweep (`2s`) | Continuous shimmer | Drag-only / click-only, no keyboard controls; infinite shimmer |
| `DeepDive.jsx` | `framer-motion` (`useScroll`, `useSpring`, `useMotionValueEvent`) + Canvas 2D | Scrubs 50 JPEG frames (`frames/`) across `800vh` sticky container | `h-[800vh]` | **8 viewports of scroll** for a single `"LET'S BUILD"` heading; `animate-pulse`; no `onerror` on frame preload |
| `Contact.jsx` | `framer-motion` (`useScroll`, `useTransform`, `whileInView`, button arrow loop) | Background glow blobs `y1/y2` (`±200px`); infinite paper-plane wobble | Scroll + continuous | Large blurred blobs (`blur-[120px]`) |
| `AboutPage.jsx` | `framer-motion` + `canvas-confetti` | Clip-path image wipe, Game Mode scanning line (`3s` infinite), 48-cell pulsing grid, confetti bursts | Continuous in Game Mode | Heavy visual noise in Game Mode (`48` infinite motion divs + scanline + bounce); no reduced-motion guard |
| `About.jsx`, `CardStack.jsx`, `Lightning.jsx`, `MarqueeStrips.jsx`, `VantaClouds.jsx` | Various | **Orphaned / Unused** | N/A | Candidate for removal after audit confirmation |

---

## 3. Audio Trigger Inventory

| Trigger Location | File Played | Volume | Auto / Gesture / Consent | Problem |
| :--- | :--- | :--- | :--- | :--- |
| `SoundContext.jsx` (global listener) | `/assets/bg_music.m4a` | `0.4` (loop) | **Auto on any `mousemove`, `scroll`, `click`, `touchstart`, `keydown`** | `isMuted` defaults to `false`; plays uninvited music without opt-in; no `visibilitychange` pause |
| `PortalIntro.jsx` (scroll > 99%) | `/assets/mixkit-movie-trailer-epic-impact-2908.wav` | `0.9` | Scroll completion | Very loud (`0.9`) impact SFX |
| `PageTransition.jsx` (`useEffect`) | `/assets/mixkit-big-paper-page-turn-1105.wav` | `0.4` | Route change | Plays automatically on navigation |
| `Experience.jsx` (`useMotionValueEvent`) | `/assets/mixkit-big-paper-page-turn-1105.wav` | `0.2` | Scroll threshold | Fires rapidly during book-flip scroll |
| `Navbar.jsx`, `ThemeToggle.jsx`, `ModernSidebar.jsx` | `/assets/mixkit-retro-game-notification-212.wav` | `0.1–0.3` | Click & **hover** (`ModernSidebar`) | Hover triggers sound; spawns unthrottled `new Audio()` |
| `AboutPage.jsx` | `mixkit-sci-fi-score-464.mp3` (loop), `magic-transition-sweep-presentation.wav`, `game-level-completed.wav`, `mixkit-retro-game-notification-212.wav` | `0.3–0.5` | Toggle, **hover**, achievement unlock | Unguarded `new Audio()` on 3-achievement unlock ignores `isMuted`; hover triggers audio |

---

## 4. Scroll Budget Summary (Current Home `/`)

| Section | Current Height | Notes |
| :--- | :--- | :--- |
| `PortalIntro` (pre-site) | `400vh` | Mandatory scroll-to-enter |
| `Hero` | `100vh` | First content |
| `ParallaxHero` | `600vh` | 95-frame canvas scroll |
| `Skills` | `~700px` | 3D canvas |
| `Projects` | `~700px` | GitHub repo grid |
| `Experience` (desktop) | `500vh` | 7-card book flip |
| `DeepDive` | `800vh` | 50-frame canvas scroll |
| `Contact` | `~900px` | Contact form |
| **Total Pinned/Scroll-Scrubbed Overhead** | **`2300vh` (`23` full viewports)** | Severe scroll fatigue; targeted for reduction in Issues #8, #15, #16 |

---

## 5. Target Motion Architecture (Preview for Issues #16 & #17)

- **GSAP + ScrollTrigger:** Bounded narrative entrances and at most 1–2 concise, skippable/accessible scroll moments (no `500vh`–`800vh` traps).
- **Motion (`framer-motion`):** UI state (floating navbar dock morph, mobile drawer, project card expansion, tabs, theme toggle).
- **React Bits (Issue #17):** Curate 5–8 verified components maximum (e.g., `SplitText` or `BlurText` for hero headline, `SpotlightCard` for project cards, `Stack` refined for About photos, plus at most one lightweight ambient backdrop), adapted to dual-theme CSS variables and `prefers-reduced-motion`.
- **Reduced Motion:** `useReducedMotion()` / `gsap.matchMedia()` disabling parallax, auto-rotation, infinite marquees, and Lenis smoothing when `(prefers-reduced-motion: reduce)` matches.
