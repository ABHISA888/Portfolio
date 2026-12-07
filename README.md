# Abhinivesh Portfolio 2.0

Personal developer portfolio built with **Next.js 16 (App Router / Turbopack)**, **React 19**, **Tailwind CSS 4**, **GSAP**, **Lenis**, **Motion / Framer Motion**, and **React Three Fiber / Three.js**.

## Local Development

Install dependencies strictly from the lockfile:

```bash
npm ci
```

Run the development server:

```bash
npm run dev
```

Run verification checks:

```bash
node --test tests/intro.test.mjs
node --test tests/audio.test.mjs
npm run lint
npm run build
```

> **Note for restricted TLS environments:** If `next/font/google` cannot fetch Google Fonts inside a sandboxed host environment during `npm run build`, run `NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS=1 npm run build`.

> **Pre-existing ESLint baseline note:** `npm run lint` runs ESLint 9 with `eslint-config-next/core-web-vitals`. Legacy components predating the Next 16 upgrade contain pre-existing violations (`react/no-unescaped-entities`, `react-hooks/set-state-in-effect`, `react-hooks/purity`, `react-hooks/immutability`, `react-hooks/use-memo`, and a stale `react-refresh/only-export-components` disable directive) that remain unhidden and are tracked for focused cleanup rather than mass-edited inside CI setup changes.

## Continuous Integration

Pull requests targeting `main` automatically run [`.github/workflows/ci.yml`](.github/workflows/ci.yml) on Ubuntu + Node.js 22:

1. **Unit Tests (`tests`):** Runs `node --test tests/intro.test.mjs` and `node --test tests/audio.test.mjs` against committed production assets (`timeout-minutes: 10`).
2. **ESLint (`lint`):** Runs `npm run lint` using `eslint.config.js` (`timeout-minutes: 10`).
3. **Production Build (`build`):** Runs `npm run build` with `NEXT_TELEMETRY_DISABLED=1` (`timeout-minutes: 15`).

Browser smoke/matrix suites are run intentionally with bounded local scripts rather than unbounded headless loops in CI.

## Engineering Workflow

1. **One Issue:** Confirm scope, acceptance criteria, and branch dependencies on the GitHub issue.
2. **Branch:** Branch from clean, fast-forwarded `main` (`git pull --ff-only origin main`).
3. **Atomic Commits:** Keep commits focused and conventional (`feat:`, `fix:`, `perf:`, `ci:`, `test:`, `docs:`).
4. **Pull Request:** Open a PR against `main` using [`.github/pull_request_template.md`](.github/pull_request_template.md) with `Closes #NN`, real test outputs, and screenshots/recordings.
5. **CI Verification:** Verify Unit Tests, ESLint, and Production Build status in GitHub Actions.
6. **Human Review:** Address review feedback without bypassing checks.
7. **Squash Merge:** Merge only after human review; never auto-merge or push unreviewed changes directly to `main`.
