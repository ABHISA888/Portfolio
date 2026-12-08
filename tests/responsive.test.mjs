import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), 'utf8');

test('Responsive design tokens and viewport configuration are cleanly defined', () => {
    const css = read('app/globals.css');
    assert.match(css, /--type-hero:\s*clamp\(/, 'globals.css must define fluid --type-hero clamp token');
    assert.match(css, /--type-section:\s*clamp\(/, 'globals.css must define fluid --type-section clamp token');
    assert.match(css, /prefers-reduced-motion:\s*reduce/, 'globals.css must disable looping animations under reduced motion');

    const layout = read('app/layout.js');
    assert.match(layout, /viewportFit:\s*['"]cover['"]/, 'layout.js must configure viewportFit cover for safe areas');
});

test('Hero and Navbar avoid mobile pill squeezing and duplicate H1 jumps', () => {
    const hero = read('components/Hero.jsx');
    const h1Count = (hero.match(/<h1\b/g) || []).length;
    assert.equal(h1Count, 1, 'Hero must render a single fluid H1 across breakpoints');
    assert.match(hero, /text-\[length:var\(--type-hero\)\]/, 'Hero H1 must use length-hinted fluid CSS token');

    const nav = read('components/Navbar.jsx');
    assert.match(nav, /calc\(100%\s*-\s*1rem\)/, 'Navbar must keep full compact pill width below lg breakpoint');
    assert.match(nav, /aria-expanded=\{mobileMenuOpen\}/, 'Mobile menu toggle must be an accessible button with aria-expanded');
    assert.match(nav, /aria-controls="mobile-nav-drawer"/, 'Mobile menu toggle must reference mobile drawer id');
    assert.match(nav, /e\.key\s*===\s*["']Escape["']/, 'Navbar mobile drawer must close on Escape');
});

test('Projects, Skills, Experience, ParallaxHero, DeepDive, and Contact prevent mobile overflow and duplicate mounts', () => {
    const projects = read('components/Projects.jsx');
    assert.match(projects, /grid-cols-1\s+sm:grid-cols-2\s+lg:grid-cols-3/, 'Projects must collapse cleanly to 1 column on narrow phones');

    const skills = read('components/Skills.jsx');
    assert.match(skills, /SkillGridFallback/, 'Skills must provide touch-safe CSS grid fallback below md or with reduced motion');

    const experience = read('components/Experience.jsx');
    assert.match(experience, /isDesktop\s*\?\s*<HorizontalScrollCarousel\s*\/>\s*:\s*<MobileTimeline\s*\/>/, 'Experience must only mount active viewport layout');
    assert.equal(experience.includes('w-[1000px]'), false, 'Experience carousel must not hardcode 1000px fixed width');

    const parallax = read('components/ParallaxHero.jsx');
    assert.equal(parallax.includes("width: '100vw'"), false, 'ParallaxHero canvas must not hardcode 100vw inline width');

    const deepDive = read('components/DeepDive.jsx');
    assert.equal(deepDive.includes("width: '100vw'"), false, 'DeepDive canvas must not hardcode 100vw inline width');

    const contact = read('components/Contact.jsx');
    assert.match(contact, /break-words/, 'ContactInfoCard must allow long email addresses to wrap cleanly on 320px viewports');
});
