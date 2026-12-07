---
name: Portfolio Task
about: Scoped feature, performance, or reliability task for Portfolio 2.0
title: "[P2] "
labels: []
---

## Objective
Describe the problem to solve and desired user outcome.

## Acceptance Criteria
- [ ] Criterion 1
- [ ] Criterion 2
- [ ] Local tests (`node --test tests/intro.test.mjs`, `node --test tests/audio.test.mjs`), `npm run lint`, and `npm run build` executed cleanly.

## Implementation Guardrails
- Keep changes scoped to this issue and preserve unrelated local work.
- Respect default-muted audio consent, `prefers-reduced-motion`, keyboard access, and mobile performance budgets.
- Do not commit secrets or unoptimized large binary source files.

## Branch & PR Workflow
- Branch from updated `main` using a descriptive name (`feat/...`, `fix/...`, `perf/...`, `ci/...`).
- Open a Draft PR referencing `Closes #<issue-number>` and await human review before merging.
