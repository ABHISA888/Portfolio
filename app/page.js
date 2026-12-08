'use client';

import React, { useEffect, useState, useRef, useCallback, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Projects from '../components/Projects';
import Contact from '../components/Contact';
import { Element, scroller } from 'react-scroll';
import { ThemeProvider } from '../context/ThemeContext';
import { SoundProvider } from '../context/SoundContext';
import Marquee from '../components/Marquee';
import CenterStageIntro from '../components/CenterStageIntro';
import PageTransition from '../components/PageTransition';
import ModernSidebar from '../components/ModernSidebar';

// Defer heavy below-the-fold and secondary-route bundles so Hero & entry load immediately
const ParallaxHero = dynamic(() => import('../components/ParallaxHero'), { ssr: false });
const Skills = dynamic(() => import('../components/Skills'), { ssr: false });
const Experience = dynamic(() => import('../components/Experience'), { ssr: false });
const DeepDive = dynamic(() => import('../components/DeepDive'), { ssr: false });
const AboutPage = dynamic(() => import('../components/AboutPage'), { ssr: false });

const emptySubscribe = () => () => {};
const useIsHydrated = () => useSyncExternalStore(emptySubscribe, () => true, () => false);

/**
 * Mounts heavy WebGL / multi-frame children only when scrolled near the viewport
 * (or forced via section navigation), avoiding 145+ offscreen downloads during startup.
 */
const NearViewport = ({ children, minHeightClass = 'min-h-[500px]', forceMount = false, paused = false }) => {
    const hostRef = useRef(null);
    const [intersected, setIntersected] = useState(false);
    const shouldMount = forceMount || intersected;

    useEffect(() => {
        if (paused || shouldMount || !hostRef.current) return;

        if (typeof IntersectionObserver === 'undefined') {
            const rafId = requestAnimationFrame(() => setIntersected(true));
            return () => cancelAnimationFrame(rafId);
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setIntersected(true);
                    observer.disconnect();
                }
            },
            { rootMargin: '150px 0px' }
        );

        observer.observe(hostRef.current);
        return () => observer.disconnect();
    }, [paused, shouldMount]);

    return (
        <div ref={hostRef} className={shouldMount ? '' : minHeightClass}>
            {shouldMount ? children : null}
        </div>
    );
};

const MainHome = ({ forceHeavyMount = false, introActive = false }) => {
    const location = useLocation();
    const scrollTarget = new URLSearchParams(location.search).get('scroll');
    const scrollTargetActive = forceHeavyMount || Boolean(scrollTarget);

    useEffect(() => {
        if (scrollTarget) {
            const timer = setTimeout(() => {
                scroller.scrollTo(scrollTarget, {
                    delay: 0,
                    duration: 800,
                    smooth: 'easeInOutQuart',
                });
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [scrollTarget]);

    return (
        <motion.div
            initial={false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
        >
            <Element name="home">
                <Hero />
            </Element>

            <Marquee className="relative z-40 -mt-10 mb-10" />

            <NearViewport minHeightClass="min-h-[100vh]" forceMount={scrollTargetActive} paused={introActive}>
                <ParallaxHero />
            </NearViewport>

            <Marquee reverse className="relative z-40 -mt-20 mb-20" />

            <Element name="skills">
                <NearViewport minHeightClass="min-h-[600px]" forceMount={scrollTargetActive} paused={introActive}>
                    <Skills />
                </NearViewport>
            </Element>

            <Element name="projects">
                <Projects />
            </Element>

            <Marquee className="my-20" />

            <Element name="experience">
                <NearViewport minHeightClass="min-h-[700px]" forceMount={scrollTargetActive} paused={introActive}>
                    <Experience />
                </NearViewport>
            </Element>

            <NearViewport minHeightClass="min-h-[80vh]" forceMount={scrollTargetActive} paused={introActive}>
                <DeepDive />
            </NearViewport>

            <Element name="contact">
                <Contact />
            </Element>
        </motion.div>
    );
};

const MainContent = ({ showIntro, onReplayIntro, lenisRef }) => {
    const location = useLocation();
    const [forceHeavyMount, setForceHeavyMount] = useState(false);

    useEffect(() => {
        const handleForceMount = () => setForceHeavyMount(true);
        window.addEventListener('hashchange', handleForceMount);
        return () => window.removeEventListener('hashchange', handleForceMount);
    }, []);

    return (
        <div
            inert={Boolean(showIntro)}
            aria-hidden={showIntro || undefined}
            className="relative w-full min-h-screen overflow-x-clip bg-neutral-50 dark:bg-black text-neutral-900 dark:text-white selection:bg-orange-500 selection:text-white transition-colors duration-300"
        >
            <Navbar />
            <ModernSidebar />

            <main id="main-content" tabIndex={-1} className="outline-none">
                <PageTransition>
                    <Routes>
                        <Route path="/" element={<MainHome forceHeavyMount={forceHeavyMount} introActive={showIntro} />} />
                        <Route path="/about" element={<AboutPage />} />
                    </Routes>
                </PageTransition>
            </main>

            {location.pathname !== '/about' && (
                <footer className="py-8 px-6 text-center text-gray-500 text-sm bg-white dark:bg-neutral-900 border-t border-gray-200 dark:border-neutral-800 transition-colors duration-300 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <p>© {new Date().getFullYear()} Abhinivesh. All rights reserved.</p>
                    <button
                        type="button"
                        onClick={() => {
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                            if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
                            onReplayIntro();
                        }}
                        className="min-h-[44px] inline-flex items-center justify-center text-xs font-semibold uppercase tracking-widest text-neutral-600 dark:text-neutral-300 hover:text-orange-500 dark:hover:text-orange-400 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-full px-4 py-2 cursor-pointer"
                    >
                        Replay entry
                    </button>
                </footer>
            )}
        </div>
    );
};

export default function Home() {
    const mounted = useIsHydrated();
    const [introOpen, setIntroOpen] = useState(true);
    const [replayRequested, setReplayRequested] = useState(false);
    const [introQueryConsumed, setIntroQueryConsumed] = useState(false);
    const [introInstanceKey, setIntroInstanceKey] = useState(0);
    const lenisRef = useRef(null);

    const hasIntroQuery =
        mounted && !introQueryConsumed && new URLSearchParams(window.location.search).get('intro') === '1';
    const showIntro = introOpen || hasIntroQuery;
    const forceReplay = replayRequested || hasIntroQuery;

    useEffect(() => {
        const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) {
            return undefined;
        }

        const lenis = new Lenis({
            lerp: 0.05,
            wheelMultiplier: 0.6,
            smoothWheel: true,
            orientation: 'vertical',
            gestureOrientation: 'vertical',
        });

        lenisRef.current = lenis;
        let rafId = 0;

        function raf(time) {
            lenis.raf(time);
            rafId = requestAnimationFrame(raf);
        }

        rafId = requestAnimationFrame(raf);

        return () => {
            cancelAnimationFrame(rafId);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, []);

    const handleIntroComplete = useCallback(() => {
        setIntroOpen(false);
        setReplayRequested(false);
        setIntroQueryConsumed(true);

        requestAnimationFrame(() => {
            const mainEl = document.getElementById('main-content');
            if (mainEl) {
                mainEl.focus({ preventScroll: true });
            }
        });
    }, []);

    const handleReplayIntro = useCallback(() => {
        setReplayRequested(true);
        setIntroInstanceKey((k) => k + 1);
        setIntroOpen(true);
    }, []);

    return (
        <ThemeProvider>
            <SoundProvider>
                {!mounted ? (
                    <div
                        inert={Boolean(showIntro)}
                        aria-hidden={showIntro || undefined}
                        className="relative w-full min-h-screen overflow-x-clip bg-neutral-50 dark:bg-black text-neutral-900 dark:text-white"
                    >
                        <main id="main-content" tabIndex={-1} className="outline-none">
                            <Hero />
                        </main>
                    </div>
                ) : (
                    <Router>
                        <MainContent
                            showIntro={showIntro}
                            onReplayIntro={handleReplayIntro}
                            lenisRef={lenisRef}
                        />
                    </Router>
                )}

                {showIntro && (
                    <CenterStageIntro
                        key={introInstanceKey}
                        isClientReady={mounted}
                        forceReplay={forceReplay}
                        onComplete={handleIntroComplete}
                    />
                )}
            </SoundProvider>
        </ThemeProvider>
    );
}
