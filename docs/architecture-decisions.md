# Portfolio 2.0 — Architecture Decisions (Gate 0 / Issue #6)

**Status:** Proposed Baseline Architecture (No production code altered in Gate 0)  
**Target Stack:** Next.js `16.1.6` (App Router), React `19.2.4`, Tailwind CSS `4.1.17`, GSAP `3.14.2`, Framer Motion `12.29.2`, Lenis `1.3.17` (conditional).

---

## ADR-001: Migrate from Embedded `react-router-dom` to Native Next.js App Router

### Context
Currently, `app/page.js` is a `'use client'` root that instantiates `BrowserRouter` from `react-router-dom` with `/` and `/about`, plus `react-scroll` for section scrolling (`/?scroll=skills`). Because Next.js App Router has no `app/about/page.js`, direct visits or browser refreshes on `/about` return HTTP 404. Furthermore, wrapping the entire site inside `if (!mounted)` eliminates SSR HTML rendering.

### Decision
Perform a controlled migration to **native Next.js App Router**:
- `/` -> `app/page.js` (Server Component shell composing client interactive sections)
- `/about` -> `app/about/page.js` (dedicated route with proper metadata and clean bundle split)
- Optional `/projects/[slug]` if case studies warrant deep links (#13).
- Replace `react-router-dom` with `next/link` and `next/navigation` (`usePathname`, `useRouter`).
- Replace `react-scroll` with native anchor IDs (`#skills`, `#projects`, `#experience`, `#contact`), `scrollIntoView` / Lenis `scrollTo`, and `IntersectionObserver` / ScrollTrigger for active-section detection.
- Wrap shared providers (`ThemeProvider`, `SoundProvider`, `MotionProvider`) and persistent `Navbar` in `app/layout.js` (via a lean client `AppShell`) so route transitions do not unmount navigation or reset audio/theme state.

### Consequences
- Fixes `/about` 404 on direct load/refresh and restores SSR/metadata/SEO.
- Removes `react-router-dom` and `react-scroll` from the bundle.
- Allows heavy components (`AboutPage`, optional 3D scenes) to be code-split per route rather than loaded on `/`.

---

## ADR-002: Dual-Theme Architecture (Resolving Issue #6 vs Issue #9)

### Context
Issue #6's original text mentions a "dark-only editorial portfolio", whereas Issue #9 and Master Prompt Gate 1 explicitly require cohesive **dark and light modes** (`#0B0D12` dark canvas / `#F7F6F2` light canvas with lavender, sage, and orange accents).

### Decision
Follow **Issue #9 and Master Prompt Gate 1 (Dual Theme)**:
- Respect OS `prefers-color-scheme` until explicit user override is saved in `localStorage`.
- Inject a minimal synchronous inline script in `app/layout.js` (`<head>`) to set `.dark` on `<html>` before first paint, eliminating theme flash and removing the need for the `if (!mounted)` render blocker in `app/page.js`.
- Centralize semantic CSS variables (`--bg`, `--surface`, `--text`, `--accent-orange`, `--accent-lavender`, `--accent-sage`, `--border`) in `app/globals.css` and verify WCAG AA contrast in both themes.

---

## ADR-003: Coordinate GSAP, Motion, and Lenis Without Conflicts

### Context
Currently:
- `PortalIntro.jsx` uses GSAP + ScrollTrigger (`pin: true`) with no Lenis sync.
- `app/page.js` runs an uncleaned `requestAnimationFrame` Lenis loop (`lerp: 0.05`, `wheelMultiplier: 0.6`).
- `Navbar`, `Hero`, `ParallaxHero`, `Experience`, `DeepDive`, `Contact`, `PageTransition` all create independent Framer Motion `useScroll` / `useSpring` instances.
- `PageTransition.jsx` applies `filter: blur(50px)` over `1.6s`.

### Decision
Assign **strict single-owner responsibilities** (implemented in Issue #16):
1. **GSAP + ScrollTrigger (`useGSAP`):** Owns major scroll choreography, staggered text/image reveals, and any bounded pinned chapter. Always wrapped in `gsap.context()` / `useGSAP()` with automatic cleanup and `ScrollTrigger.refresh()` on route/resize changes.
2. **Framer Motion (`framer-motion` — remove duplicate `motion` package):** Owns component UI state transitions (`Navbar` dock morphing, mobile drawer, interactive cards/tabs, modals, subtle hover/tap gestures).
3. **Rule of Non-Overlapping Transforms:** Never animate the same element's `transform` (`x`, `y`, `scale`, `rotate`) or `opacity` simultaneously with both GSAP and Framer Motion.
4. **Lenis (Centralized Singleton or Native Scroll):** If retained after testing in #16, manage one `Lenis` instance inside a `MotionProvider`, drive it via `gsap.ticker` (or clean `cancelAnimationFrame`), pipe `lenis.on('scroll', ScrollTrigger.update)`, and **disable Lenis** automatically when `prefers-reduced-motion: reduce` is active or on touch/low-power devices.
5. **CSS:** Owns inexpensive color, border, and hover transitions (`transition-colors`), plus `@media (prefers-reduced-motion: reduce)` fallbacks.

---

## ADR-004: Replace Mandatory Blocking Onboarding with Immediately Accessible Hero

### Context
First-time visitors currently face a `LoadingScreen` (`"Enter System"` click barrier) + `400vh` `PortalIntro` (`24 MB` GLB download) before seeing `Hero` or `Navbar`.

### Decision (Implemented in Issue #8)
- Render `Navbar` and `Hero` **immediately** at `/` without any fullscreen loader or mandatory 3D scroll lock.
- Move the `PCDesk` 3D experience to an **optional, explicitly launched** modal/drawer or dedicated preview trigger (`dynamic(..., { ssr: false })`) so it adds `0 KB` to initial `/` JS and `0 MB` to initial asset downloads unless requested, and includes a clear **Skip / Close (`Esc`)** control and CC-BY-4.0 attribution.

---

## ADR-005: Opt-In Silent-First Audio Policy

### Context
`SoundContext.jsx` currently sets `isMuted = false` and starts background music on any mousemove/scroll/click.

### Decision (Implemented in Issues #8 & #18)
- **Muted by default** (`isMuted = true`, `audioEnabled = false` until explicit user click on the audio control).
- Remove background music autoplay and hover-only audio triggers (`onMouseEnter` sounds).
- Pool/reuse audio buffers or Web Audio nodes, throttle rapid clicks, cap volume (`<= 0.3`), pause on `document.hidden` (`visibilitychange`), and document audio asset licenses before shipping.

---

## ADR-006: Contact Form Delivery & Security

### Context
`Contact.jsx` currently fakes submission with `setTimeout` and exposes unverified claims/inconsistent emails.

### Decision (Implemented in Issue #7)
- Implement a Next.js App Router API route (`app/api/contact/route.js`) backed by server-side validation, honeypot/rate-limit protection, and a verified email transport (e.g., Resend/SMTP via server-only environment variables — never `NEXT_PUBLIC_*`).
- When server delivery env vars are not configured in local/preview environments, return an explicit, honest fallback response offering a pre-filled `mailto:` action rather than faking `"Message Sent!"`.

---

## ADR-007: Tooling & Font Build Reliability

### Context
- `npm run lint` (`next lint`) fails on Next.js 16.
- `eslint.config.js` crashes due to missing `eslint-plugin-react-refresh` (Vite remnant).
- `next build` failed initially fetching `Outfit` from Google Fonts without system TLS certs (`NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS=1`).

### Decision (Implemented in Issue #19)
- Update `"lint"` script to `"eslint ."` using `eslint-config-next` flat config (`eslint.config.mjs`) compatible with ESLint 9 and Next.js 16, removing `eslint-plugin-react-refresh` and `.eslintrc.json`.
- Evaluate `experimental.turbopackUseSystemTlsCerts` or local/self-hosted font fallback if needed for deterministic CI builds.
- Add GitHub Actions CI (`ci.yml`) running `npm ci`, `npm run lint`, and `npm run build` on PRs.
