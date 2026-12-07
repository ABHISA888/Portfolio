'use client';
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from "framer-motion";
import { Link as ScrollLink, scroller } from "react-scroll";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { FaBars, FaTimes, FaVolumeUp, FaVolumeMute } from "react-icons/fa";
import ThemeToggle from "./ThemeToggle";
import { useSound } from "../context/SoundContext";

const Navbar = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const isHome = location.pathname === "/";
    const { isMuted, playSound } = useSound();

    const { scrollY } = useScroll();

    // Smooth the scroll value
    const smoothY = useSpring(scrollY, { stiffness: 100, damping: 20 });

    // Smooth clamping logic for Navbar
    const widthTransform = useTransform(smoothY, [0, 200], ["70%", "100%"]);
    const topTransform = useTransform(smoothY, [0, 200], ["20px", "0px"]);
    const borderRadiusTransform = useTransform(smoothY, [0, 200], ["40px", "0px"]);
    const backgroundColorTransform = useTransform(
        smoothY,
        [0, 200],
        ["rgba(10,10,10,0.6)", "rgba(0,0,0,0.8)"]
    );

    // Force values to stay at "scrolled" state if past threshold (handled by clamp in Framer Motion implicitly, but ensured here)
    const width = isHome ? widthTransform : "100%";
    const top = isHome ? topTransform : "0px";
    const borderRadius = isHome ? borderRadiusTransform : "0px";
    const backgroundColor = isHome ? backgroundColorTransform : "rgba(0,0,0,0.8)";
    const paddingX = useTransform(smoothY, [0, 200], ["2rem", "1.5rem"]);
    const backdropBlurValue = useTransform(smoothY, [0, 50], [20, 10]);
    const backdropFilter = useTransform(backdropBlurValue, (v) => `blur(${v}px)`);
    const homeBorderWidth = useTransform(smoothY, [0, 200], ["1px", "0px"]);
    const homeShineOpacity = useTransform(smoothY, [0, 100], [1, 0]);

    const borderWidth = isHome ? homeBorderWidth : "0px";
    const shineOpacity = isHome ? homeShineOpacity : 0;

    const { toggleMute } = useSound();

    // Sound effect for clicks
    const playClick = () => playSound('/assets/mixkit-retro-game-notification-212.wav', 0.3);

    // Navigation Handler
    const handleNavigation = (section) => {
        playClick();
        if (!isHome) {
            navigate(`/?scroll=${section}`);
        } else {
            const scrollerOptions = {
                duration: 500,
                delay: 0,
                smooth: 'easeInOutQuart'
            };

            if (section === 'home') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                scroller.scrollTo(section, scrollerOptions);
            }
        }
        setMobileMenuOpen(false);
    };

    return (
        <>
            <motion.nav
                style={{
                    width,
                    top,
                    borderRadius,
                    backgroundColor,
                    backdropFilter,
                    paddingLeft: paddingX,
                    paddingRight: paddingX,
                    borderWidth: borderWidth,
                }}
                className="fixed left-0 right-0 mx-auto z-[1000] h-20 flex items-center justify-between shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-white/10 overflow-hidden"
            >
                {/* Liquid Glass Shine Effect */}
                <motion.div
                    style={{ opacity: shineOpacity }}
                    className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-white/10 pointer-events-none"
                />

                <div className="flex items-center gap-2 relative z-10">
                    <div
                        onClick={() => handleNavigation('home')}
                        className="text-xl md:text-2xl font-black tracking-tighter text-white cursor-pointer"
                    >
                        Abhinivesh<span className="text-orange-500">.</span>
                    </div>
                </div>

                {/* Desktop Menu */}
                <ul className="hidden md:flex gap-8 items-center text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] relative z-10">
                    <li>
                        <span
                            onClick={() => handleNavigation('home')}
                            className={`cursor-pointer hover:text-orange-500 transition-colors ${isHome ? 'text-white' : ''}`}
                        >
                            Home
                        </span>
                    </li>
                    {["Skills", "Projects", "Experience"].map((item) => (
                        <li key={item}>
                            <span
                                onClick={() => handleNavigation(item.toLowerCase())}
                                className="cursor-pointer hover:text-orange-500 transition-colors"
                            >
                                {item}
                            </span>
                        </li>
                    ))}
                    <li>
                        <RouterLink to="/about" className={`hover:text-orange-500 transition-colors ${!isHome ? 'text-white' : ''}`}>
                            About
                        </RouterLink>
                    </li>
                    <li>
                        <ScrollLink
                            to="contact"
                            offset={-100}
                            smooth={true}
                            duration={500}
                            className="cursor-pointer hover:text-orange-500 transition-colors"
                        >
                            Contact
                        </ScrollLink>
                    </li>
                </ul>

                <div className="hidden md:flex items-center gap-6 relative z-10">
                    <ThemeToggle />

                    <button
                        type="button"
                        onClick={toggleMute}
                        aria-pressed={!isMuted}
                        aria-label={isMuted ? 'Enable sound effects' : 'Mute sound effects'}
                        title={isMuted ? 'Sound off' : 'Sound on'}
                        className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/5 hover:bg-white/15 border border-white/15 text-white transition-all backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:ring-offset-2 focus-visible:ring-offset-black cursor-pointer"
                    >
                        {!isMuted ? <FaVolumeUp size={15} aria-hidden="true" /> : <FaVolumeMute size={15} aria-hidden="true" />}
                    </button>

                    <a
                        href="/assets/Abhinivesh S resume.pdf"
                        download="Abhinivesh_Resume.pdf"
                        onClick={playClick}
                        className="px-6 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-[10px] font-black uppercase tracking-widest text-white transition-all backdrop-blur-md"
                    >
                        Resume
                    </a>
                </div>

                {/* Mobile Menu Toggle */}
                <div className="md:hidden text-white cursor-pointer z-50 p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                    {mobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
                </div>
            </motion.nav>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="fixed inset-0 bg-black/95 backdrop-blur-xl z-[900] flex flex-col items-center justify-center space-y-8"
                    >
                        {/* Mobile Sound Toggle */}
                        <button
                            type="button"
                            onClick={toggleMute}
                            aria-pressed={!isMuted}
                            aria-label={isMuted ? 'Enable sound effects' : 'Mute sound effects'}
                            className="min-w-[44px] min-h-[44px] px-5 py-3 flex items-center justify-center gap-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white mb-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:ring-offset-2 focus-visible:ring-offset-black transition-colors cursor-pointer"
                        >
                            {!isMuted ? <FaVolumeUp size={20} aria-hidden="true" /> : <FaVolumeMute size={20} aria-hidden="true" />}
                            <span className="text-xs font-bold uppercase tracking-widest">
                                {!isMuted ? 'Sound on' : 'Sound off'}
                            </span>
                        </button>
                        {["Home", "Skills", "Projects", "Experience", "About", "Contact"].map((item) => (
                            <div key={item} className="overflow-hidden">
                                <motion.div
                                    initial={{ y: 40 }}
                                    animate={{ y: 0 }}
                                    transition={{ duration: 0.5 }}
                                >
                                    {item === "About" ? (
                                        <RouterLink
                                            to="/about"
                                            onClick={() => {
                                                playClick();
                                                setMobileMenuOpen(false);
                                            }}
                                            className="text-3xl font-black text-white hover:text-orange-500 uppercase"
                                        >
                                            {item}
                                        </RouterLink>
                                    ) : (
                                        <span
                                            onClick={() => handleNavigation(item.toLowerCase())}
                                            className="text-3xl font-black text-white hover:text-orange-500 uppercase cursor-pointer"
                                        >
                                            {item}
                                        </span>
                                    )}
                                </motion.div>
                            </div>
                        ))}
                        <div className="mt-8">
                            <ThemeToggle />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navbar;
