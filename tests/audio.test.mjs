import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), 'utf8');

test('React Bits Sound Lab compressed audio assets exist and stay lightweight', () => {
    const assets = [
        'public/assets/sounds/intro/unfold.ogg',
        'public/assets/sounds/intro/unfold.mp3',
        'public/assets/sounds/intro/silk.ogg',
        'public/assets/sounds/intro/silk.mp3',
        'public/assets/sounds/intro/settle.ogg',
        'public/assets/sounds/intro/settle.mp3',
    ];
    let totalBytes = 0;
    for (const rel of assets) {
        const full = path.join(root, rel);
        assert.equal(fs.existsSync(full), true, `Missing Sound Lab asset: ${rel}`);
        const size = fs.statSync(full).size;
        assert.ok(size > 1024 && size < 25000, `Unexpected file size for ${rel}: ${size} bytes`);
        totalBytes += size;
    }
    assert.ok(totalBytes < 80000, `Total intro audio assets should stay under 80 KB (got ${totalBytes})`);
});

test('SoundContext.jsx enforces opt-in, no background music, non-overlap, and autoplay safety', () => {
    const src = read('context/SoundContext.jsx');
    assert.match(src, /useState\(true\)/, 'Must default isMuted to true');
    assert.match(src, /useState\(false\)/, 'Must default hasOptedIn to false');
    assert.match(src, /portfolio_sound_muted/, 'Must persist mute preference in localStorage');
    assert.match(src, /prefers-reduced-motion: reduce/, 'Must respect reduced-motion preference');
    assert.equal(src.includes('bg_music.m4a'), false, 'Must not auto-load or loop background music');
    assert.match(src, /hasGestureRef/, 'Must gate audio playback behind explicit user gesture');
    assert.match(src, /stopIntroCues/, 'Must expose stopIntroCues for skip and mute cancellation');
    assert.match(src, /activeIntroRef/, 'Must track active intro cue to prevent overlap');
    assert.match(src, /catch\(\(\) =>/, 'Must silently swallow browser autoplay promise rejections');
    assert.match(src, /visibilitychange/, 'Must stop audio when tab is hidden');
});

test('CenterStageIntro.jsx synchronizes Sound Lab cues without timeouts and cancels on skip', () => {
    const src = read('components/CenterStageIntro.jsx');
    assert.match(src, /stopIntroCues/, 'CenterStageIntro must call stopIntroCues when skipping');
    assert.match(src, /aria-pressed=\{!isMuted\}/, 'Intro sound toggle must declare aria-pressed');
    assert.match(src, /Enable intro sound effects/, 'Intro sound toggle must declare accessible label');
    assert.match(src, /min-h-\[44px\] min-w-\[44px\]/, 'Controls must meet 44px minimum touch target');
    assert.match(src, /top-4 left-4/, 'Intro sound toggle sits top-left away from top-right Skip intro');
    assert.match(src, /top-4 right-4/, 'Skip intro stays unobstructed at top-right');
    assert.equal(/setTimeout\([^)]*playIntroCue/.test(src), false, 'Intro cues must never use setTimeout heuristics');
});

test('Navbar.jsx and SoundToggle.jsx expose accessible mute controls without bouncy distractors', () => {
    const navSrc = read('components/Navbar.jsx');
    assert.match(navSrc, /aria-pressed=\{!isMuted\}/, 'Navbar sound toggle must expose aria-pressed');
    assert.match(navSrc, /Enable sound effects/, 'Navbar sound toggle must expose accessible label');
    assert.equal(navSrc.includes('animate-bounce'), false, 'Navbar must not use animate-bounce on sound button');

    const toggleSrc = read('components/SoundToggle.jsx');
    assert.match(toggleSrc, /aria-pressed=\{!isMuted\}/, 'SoundToggle must expose aria-pressed');
    assert.equal(toggleSrc.includes('Unmute Music'), false, 'SoundToggle must not label sound as background music');
});
