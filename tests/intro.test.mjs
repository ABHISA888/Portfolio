import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), 'utf8');

test('app/page.js detaches legacy PortalIntro and PCDesk from startup', () => {
    const pageSrc = read('app/page.js');
    assert.equal(pageSrc.includes('PortalIntro'), false, 'app/page.js must not import or render PortalIntro');
    assert.equal(pageSrc.includes('PCDesk'), false, 'app/page.js must not import or render PCDesk');
    assert.equal(pageSrc.includes('pc_desk_intro.glb'), false, 'app/page.js must not reference pc_desk_intro.glb');
    assert.match(pageSrc, /CenterStageIntro/, 'app/page.js should use CenterStageIntro');
    assert.match(pageSrc, /cancelAnimationFrame\(/, 'app/page.js should clean up Lenis requestAnimationFrame');
    assert.match(pageSrc, /id="main-content"/, 'app/page.js should expose main-content focus target');
    assert.match(pageSrc, /inert=\{Boolean\(showIntro\)\}/, 'app/page.js must pass boolean inert prop for React 19');
    assert.equal(pageSrc.includes("inert={showIntro ? ''"), false, 'app/page.js must not pass empty string to inert');
});

test('app/layout.js sets non-static positioning on root html scroll container', () => {
    const layoutSrc = read('app/layout.js');
    assert.match(layoutSrc, /<html[^>]*className="[^"]*\brelative\b[^"]*"/, 'html root scroll container must have position: relative for Motion useScroll');
});

test('PCDesk.jsx no longer eagerly preloads 24 MB GLB at module evaluation', () => {
    const pcDeskSrc = read('components/PCDesk.jsx');
    assert.equal(pcDeskSrc.includes('useGLTF.preload'), false, 'PCDesk.jsx must not call useGLTF.preload at top level');
});

test('LoadingScreen.jsx is lightweight without 3D progress hooks or fake Enter System gate', () => {
    const loaderSrc = read('components/LoadingScreen.jsx');
    assert.equal(loaderSrc.includes('@react-three/drei'), false, 'LoadingScreen must not import drei useProgress');
    assert.equal(loaderSrc.includes('Enter System'), false, 'LoadingScreen must not block behind Enter System');
    assert.match(loaderSrc, /role="progressbar"/, 'LoadingScreen should expose accessible progressbar');
});

test('CenterStageIntro.jsx uses real Center Stage video assets with fallbacks and no CSS toy laptop', () => {
    const introSrc = read('components/CenterStageIntro.jsx');
    assert.equal(introSrc.includes('intro-laptop-lid'), false, 'Must not recreate CSS laptop geometry');
    assert.equal(introSrc.includes('intro-laptop-base'), false, 'Must not recreate CSS laptop base');
    assert.match(introSrc, /<video/, 'CenterStageIntro must render HTML5 video element');
    assert.match(introSrc, /playsInline/, 'Video must include playsInline');
    assert.match(introSrc, /center-stage-desktop\.webm/, 'Must reference desktop optimized WebM');
    assert.match(introSrc, /center-stage-mobile\.webm/, 'Must reference mobile optimized WebM');
    assert.match(introSrc, /center-stage-fallback\.mp4/, 'Must reference H.264 MP4 fallback');
    assert.match(introSrc, /center-stage-poster\.webp/, 'Must reference WebP poster');
    assert.match(introSrc, /onError=\{handleMediaError\}/, 'Must handle media load error fallback');
    assert.match(introSrc, /Skip intro/, 'CenterStageIntro must expose visible Skip intro button');
    assert.match(introSrc, /e\.key === ['"]Escape['"]/, 'CenterStageIntro must support Escape to skip');
    assert.match(introSrc, /prefers-reduced-motion: reduce/, 'CenterStageIntro must respect prefers-reduced-motion');
    assert.match(introSrc, /saveData/, 'CenterStageIntro must respect navigator.connection.saveData');
    assert.match(introSrc, /portfolio_intro_seen/, 'CenterStageIntro must skip repeat visits via sessionStorage');
    assert.match(introSrc, /visibilitychange/, 'CenterStageIntro must handle background tab pause/resume');
    assert.match(introSrc, /playIntroCue/, 'CenterStageIntro should wire minimal Sound Lab cue hook');
    assert.match(introSrc, /cueFiredRef/, 'Audio cues must not fire repeatedly or retroactively');
});

test('Optimized intro video assets and source master exist on disk', () => {
    const required = [
        'public/assets/welcome-2560x1440 (1).webm',
        'public/assets/intro/center-stage-desktop.webm',
        'public/assets/intro/center-stage-mobile.webm',
        'public/assets/intro/center-stage-fallback.mp4',
        'public/assets/intro/center-stage-poster.webp',
    ];
    for (const rel of required) {
        const full = path.join(root, rel);
        assert.equal(fs.existsSync(full), true, `Expected asset to exist: ${rel}`);
        assert.ok(fs.statSync(full).size > 0, `Expected non-empty asset: ${rel}`);
    }
});

test('SoundContext.jsx defaults to muted with no autoplay mousemove/scroll hijacks', () => {
    const soundSrc = read('context/SoundContext.jsx');
    assert.match(soundSrc, /useState\(true\)/, 'SoundContext must default isMuted to true');
    assert.equal(soundSrc.includes("'mousemove'"), false, 'SoundContext must not bind mousemove autoplay');
    assert.equal(soundSrc.includes("'scroll'"), false, 'SoundContext must not bind scroll autoplay');
    assert.match(soundSrc, /visibilitychange/, 'SoundContext must pause audio when tab becomes hidden');
    assert.match(soundSrc, /playIntroCue/, 'SoundContext must expose playIntroCue hook for Issue #18');
});
