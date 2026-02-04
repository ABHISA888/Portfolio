'use client';

import React, { useEffect, useState, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Skills from '../components/Skills';
import Projects from '../components/Projects';
import Experience from '../components/Experience';
import AboutPage from '../components/AboutPage';
import Contact from '../components/Contact';
import { Element, scroller } from 'react-scroll';
import ParallaxHero from '../components/ParallaxHero';
import { ThemeProvider } from '../context/ThemeContext';
import { SoundProvider } from '../context/SoundContext';
import DeepDive from '../components/DeepDive';
import Marquee from '../components/Marquee';
import PortalIntro from '../components/PortalIntro';
import SoundToggle from '../components/SoundToggle';
import PageTransition from '../components/PageTransition';
import ModernSidebar from '../components/ModernSidebar';
import LoadingScreen from '../components/LoadingScreen';

const MainHome = () => {
    const location = useLocation();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const scrollTarget = params.get('scroll');
        if (scrollTarget) {
            // Small delay to ensure route transition and rendering are complete
            setTimeout(() => {
                scroller.scrollTo(scrollTarget, {
                    delay: 0,
                    duration: 800,
                    smooth: 'easeInOutQuart',
                });
            }, 800);
        }
    }, [location]);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
        >
            <Element name="home">
                <Hero />
            </Element>

            <Marquee className="relative z-40 -mt-10 mb-10" />

            <ParallaxHero />

            <Marquee reverse className="relative z-40 -mt-20 mb-20" />

            <Element name="skills">
                <Skills />
            </Element>

            <Element name="projects">
                <Projects />
            </Element>

            <Marquee className="my-20" />

            <Element name="experience">
                <Experience />
            </Element>

            <DeepDive />

            <Element name="contact">
                <Contact />
            </Element>
        </motion.div>
    );
};

const MainContent = ({ showIntro, setShowIntro, lenisRef }) => {
    const location = useLocation();

    return (
        <div className="relative w-full min-h-screen bg-neutral-50 dark:bg-black text-neutral-900 dark:text-white selection:bg-orange-500 selection:text-white transition-colors duration-300">
            <AnimatePresence mode="wait">
                {showIntro ? (
                    <PortalIntro key="intro" onComplete={() => {
                        setShowIntro(false);
                        window.scrollTo(0, 0);
                        if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
                    }} />
                ) : (
                    <motion.div
                        key="content"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Navbar />
                        <ModernSidebar />

                        <PageTransition>
                            <Routes>
                                <Route path="/" element={<MainHome />} />
                                <Route path="/about" element={<AboutPage />} />
                            </Routes>
                        </PageTransition>

                        {location.pathname !== '/about' && (
                            <footer className="py-8 text-center text-gray-500 text-sm bg-white dark:bg-neutral-900 border-t border-gray-200 dark:border-neutral-800 transition-colors duration-300">
                                <p>© {new Date().getFullYear()} Abhinivesh. All rights reserved.</p>
                            </footer>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default function Home() {
    const [mounted, setMounted] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [showIntro, setShowIntro] = useState(true);
    const lenisRef = useRef(null);

    useEffect(() => {
        setMounted(true);

        const lenis = new Lenis({
            lerp: 0.05,
            wheelMultiplier: 0.6,
            smoothWheel: true,
            orientation: 'vertical',
            gestureOrientation: 'vertical',
        });

        lenisRef.current = lenis;

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }

        requestAnimationFrame(raf);

        return () => {
            lenis.destroy();
        };
    }, []);

    return (
        <ThemeProvider>
            <SoundProvider>
                {!mounted ? (
                    <div className="min-h-screen bg-black" />
                ) : (
                    <>
                        <Router>
                            <MainContent
                                showIntro={showIntro}
                                setShowIntro={setShowIntro}
                                lenisRef={lenisRef}
                            />
                        </Router>

                        <AnimatePresence>
                            {isLoading && (
                                <LoadingScreen key="loader" onEnter={() => setIsLoading(false)} />
                            )}
                        </AnimatePresence>
                    </>
                )}
            </SoundProvider>
        </ThemeProvider>
    );
}
