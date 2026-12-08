# Responsive Design System & Audit (`Issue #28`)

## 1. Scope & Ownership Boundaries

- **Issue #28 (this document & PR):** Mobile-first responsive CSS foundation, fluid typography (`clamp()`), layout grids/flex wrapping, touch-target geometry, safe-area insets, overflow removal, mobile fallbacks for costly WebGL/canvas sections, and multi-viewport verification across `320px`–`2560px`.
- **Coordinated Issues (untouched architectural ownership):**
  - `#8` / `#18`: Real Center Stage WebM intro sequence & opt-in Sound Lab audio synchronization.
  - `#9`: Full dual-theme semantic color palette tokens.
  - `#10`: Shrinking/expanding Navbar scroll-behavior redesign (only mobile pill sizing, keyboard buttons, `Escape`, scroll lock, and touch targets are fixed here).
  - `#12`: Hero artistic/typography redesign.
  - `#16`: Global Lenis/GSAP/ScrollTrigger scroll-engine refactor.
  - `#25`: Cloudinary CDN & `next/image` asset migration.
  - `#20`: Final cross-device release certification & full Lighthouse QA.

---

## 2. Breakpoint & Fluid Design Tokens

Content-driven Tailwind breakpoints (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`, `2xl: 1536px`) paired with fluid CSS custom properties in `app/globals.css`:

| Token | Value | Purpose |
| :--- | :--- | :--- |
| `--type-hero` | `clamp(2.85rem, 14vw, 13.5rem)` | Fluid Hero backdrop display name across `320px`–`2560px` |
| `--type-display` | `clamp(2.5rem, 10vw, 10rem)` | Feature section headlines (`ParallaxHero`, `DeepDive`, `AboutPage`) |
| `--type-section` | `clamp(2rem, 5vw, 4.5rem)` | Major section headings (`Projects`, `Skills`, `Experience`, `Contact`) |
| `--space-section` | `clamp(3.5rem, 7vw, 7rem)` | Vertical rhythm padding without abrupt mobile jumps |
| Touch Minimum | `44px × 44px` (`min-w-[44px] min-h-[44px]`) | WCAG/Apple/Material tap targets across controls |
| Safe Areas | `env(safe-area-inset-*)` | Top/bottom/side inset padding on notched & landscape phones |

---

## 3. Component & Route Audit Matrix (Verified Findings)

| Area | File(s) | Bugs Discovered in Code | Fix Strategy in `#28` |
| :--- | :--- | :--- | :--- |
| **Root & CSS** | `app/globals.css`, `app/page.js` | No fluid `clamp()` tokens; `.animate-marquee` / `.animate-marquee2` did not stop under `prefers-reduced-motion: reduce`; Footer button `<44px` height cleanly sized with `py-1`. | Add CSS fluid variables, safe-area helpers, reduced-motion animation overrides; keep `overflow-x-clip` on `#main-content` so `position: sticky` works properly. |
| **Intro Stage** | `components/CenterStageIntro.jsx` | Uses `h-screen` instead of `h-[100dvh]`; short landscape screens (`375px` tall) & ultra-narrow `320px` top controls need tighter button spacing & stage padding. | Use `h-[100dvh] min-h-[100svh]`, responsive stage height headroom, and compact `px-3.5 sm:px-4` button sizing preserving `44px` target height & Sound Lab hooks. |
| **Hero** | `components/Hero.jsx` | Split `hidden md:block` / `md:hidden` `<h1>` headings snap harshly at `768px`; `18vw` at wide screens and `tracking-[0.3em]` + dual `w-12` bars crowd `320px` subtitles; `h-screen` + `right-[15%]` asymmetrically frame tablets & landscape mobile. | Single unified semantic `<h1>` with `var(--type-hero)`, flexible subtitle bar layout (`min-w-0`, fluid tracking), `min-h-[100svh] h-[100dvh]`, centered-to-right portrait containment (`max-h-[64dvh]`→`86dvh`). |
| **Navbar** | `components/Navbar.jsx` | On `< 768px`, Framer `widthTransform` (`["70%", "100%"]`) squeezes the floating bar to **`224px`** at `320px`! Hamburger `<div>` lacks `<button>`, `44px` touch target, `aria-expanded`, `Escape` handler, and scroll lock; desktop nav items use `<span onClick>` instead of keyboard-focusable `<button>`. | Clamp mobile top width (`calc(100% - 1rem)` at `<768px`) while keeping `#10`'s desktop shrink range intact; semantic `<button>` hamburger (`44×44`), `Escape` close, drawer overflow scroll + Resume CTA, and keyboard-focusable desktop `<button>` links. |
| **Sidebar** | `components/ModernSidebar.jsx` | `gap-16 py-20` + `h-20` spine clips/crowds on `1024×768` & `1280×800` laptops; clickable `<div onClick>` lacks keyboard semantics. | Tighten vertical rhythm (`gap-6 xl:gap-10 2xl:gap-14 py-8`) and convert non-home route node to `<button type="button">` with `aria-label`. |
| **Projects** | `components/Projects.jsx` | `grid-cols-2` on `320px–430px` yields `~128px`-wide cards, hiding descriptions (`hidden md:block`); repo link icon lacks `44px` target and uses `hover:text-white` invisible in light mode. | Switch to `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`, keep descriptions visible cleanly (`line-clamp-2`), enlarge external link target (`min-w-[44px] min-h-[44px]`), fix light hover contrast (`hover:text-orange-500`). |
| **Skills** | `components/Skills.jsx` | 3D `<Canvas>` with `5000` stars and floating spherical `<Html>` tags intercepts touch scrolling on phones and overflows `320px` frustum edges. | Render touch-friendly responsive chip grid (`grid-cols-2 sm:grid-cols-3`) below `md` (`768px`) and when `prefers-reduced-motion: reduce`; keep `<SkillCloud />` cleanly sized on `md:`+ with adjusted tablet camera distance. |
| **Experience & Stack** | `components/Experience.jsx`, `components/Stack.jsx` | (1) `hidden lg:block` + `lg:hidden` mounts BOTH desktop & mobile heavy image/WebGL trees simultaneously. (2) Desktop `w-[1000px] h-[700px]` / `CardBase w-[700px]` clips on `1024px`. (3) Fixed `w-[320px] h-[240px]` `Stack` decks exceed `208px` inner mobile card width at `320px`–`360px`! (4) Header `title` + `date` lacks `flex-wrap`. | Render only active viewport branch (`>= 1024px` vs `< 1024px` via hydration-safe `matchMedia`), constrain desktop carousel (`max-w-[min(92vw,940px)]`) & cards (`max-w-[min(86vw,700px)]`), scale `Stack` dimensions dynamically (`220×165` narrow mobile / `210×140` certs), wrap headers cleanly. |
| **Parallax / DeepDive** | `components/ParallaxHero.jsx`, `components/DeepDive.jsx` | `<canvas style={{ width: '100vw', height: '100vh' }}>` triggers scrollbar-width horizontal overflow; `text-7xl` + `px-8` overflows `320px`; `600vh` / `800vh` traps mobile scroll & ignores reduced-motion preference. | Replace inline `100vw`/`100vh` with `w-full h-full` inside `h-[100dvh]` sticky viewport, apply fluid `var(--type-display)` + padding, shorten mobile vertical scroll height responsibly (`h-[280vh] md:h-[600vh]`, `h-[320vh] md:h-[800vh]`), and honor `prefers-reduced-motion`. |
| **About & /about** | `components/About.jsx`, `components/AboutPage.jsx` | Long CTA (`px-12 py-6`), `fixed bottom-10 right-10` feedback toast on narrow screens, small gamified mute button (`<44px`), and tight horizontal padding at `320px`. | Fluid headline (`var(--type-display)`), responsive padding (`px-4 sm:px-6`), `44px` interactive controls, mobile-safe toast bounds (`inset-x-4 sm:inset-x-auto`), and accessible QR/profile scaling. |
| **Contact & Footer** | `components/Contact.jsx`, `app/page.js` | `ContactInfoCard` with `text-xl` + `gap-6` + `p-6` overflows `abhisa8888@gmail.com` at `320px`; social buttons lack `aria-label`; footer Replay button `<44px` height. | Use `min-w-0 flex-1` + `break-all text-base sm:text-xl`, compact `p-4 sm:p-6 gap-4 sm:gap-6` mobile spacing, fluid heading, `aria-label` + focus rings on social links, `min-h-[44px]` footer trigger. |

---

## 4. Verification Matrix & Results

Verified cleanly in headless Chrome against production `next start` (`npx next build` / `14/14` unit tests / `0` ESLint errors) across:

| Viewport | Overflow X (`scrollWidth > innerWidth`) | Intro Controls (`gapX` / Overlap) | Navbar & Hero Fit |
| :--- | :---: | :---: | :---: |
| `320×568` | `false` | `44px` / `false` | Pass |
| `360×800` | `false` | `84px` / `false` | Pass |
| `375×812` | `false` | `99px` / `false` | Pass |
| `390×844` | `false` | `114px` / `false` | Pass (`54.6px` H1, Drawer Escape, `/about`, Footer) |
| `414×896` | `false` | `138px` / `false` | Pass |
| `430×932` | `false` | `154px` / `false` | Pass |
| `600×960` | `false` | `324px` / `false` | Pass |
| `768×1024` | `false` | `449px` / `false` | Pass (`107.52px` H1, `752px` floating pill) |
| `820×1180` | `false` | `501px` / `false` | Pass |
| `1024×768` | `false` | `705px` / `false` | Pass |
| `1280×800` | `false` | `961px` / `false` | Pass |
| `1440×900` | `false` | `1121px` / `false` | Pass (`201.6px` H1, Light & Dark verified) |
| `1920×1080` | `false` | `1601px` / `false` | Pass |
| `2560×1440` | `false` | `2241px` / `false` | Pass |
| `844×390` (landscape) | `false` | `525px` / `false` | Pass |
| `720×450` (200% zoom) | `false` | `401px` / `false` | Pass |

Also verified: `0` horizontal overflow with `20px` root font size at `390×844`, `prefers-reduced-motion: reduce` intro bypass with `[]` media/audio requests, blocked video (`.webm`/`.mp4`) graceful fallback releasing `#main-content.inert`, and `0` console errors or uncaught page exceptions.

