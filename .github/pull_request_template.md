## Linked Issue
Closes #NN

## Summary
- Describe what changed and why in 2-4 concise bullet points.

## Visual Evidence (Screenshots / Video)
- Attach before/after screenshots or a short recording for UI, layout, or motion changes across mobile and desktop viewports.

## Tests & Verification
- [ ] `node --test tests/intro.test.mjs`
- [ ] `node --test tests/audio.test.mjs`
- [ ] `npm run lint`
- [ ] `npm run build`

Describe actual test outputs and note any known failures or caveats.

## Review Checklist
- [ ] **Accessibility:** Keyboard navigation, focus indicators, semantic roles/labels, color contrast, and `prefers-reduced-motion` support verified.
- [ ] **Sound Consent:** Audio remains muted by default with zero unconsented network requests and clean autoplay-block fallback.
- [ ] **Performance:** No unexpected bundle, asset, or LCP regressions on initial page load.
- [ ] **Responsive / Regressions:** Checked mobile and desktop viewports without horizontal overflow or broken navigation.
- [ ] **Scope:** Changes stay focused on the linked issue; no unrelated formatting edits or secrets committed.
