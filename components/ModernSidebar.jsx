'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaGithub, FaLinkedin, FaEnvelope, FaCircle } from 'react-icons/fa';
import { useNavigate, useLocation } from 'react-router-dom';
import { Link as ScrollLink } from 'react-scroll';
import { useSound } from '../context/SoundContext';

const ModernSidebar = () => {
    const [hoveredIndex, setHoveredIndex] = useState(null);
    const location = useLocation();
    const navigate = useNavigate();
    const isHome = location.pathname === '/';
    const { playSound } = useSound();

    const playClick = () => playSound('/assets/mixkit-retro-game-notification-212.wav', 0.3);
    const playHover = () => playSound('/assets/mixkit-retro-game-notification-212.wav', 0.1);

    const navItems = [
        { label: 'CENTRAL_NODE', id: 'home', num: '01' },
        { label: 'TECH_STACK', id: 'skills', num: '02' },
        { label: 'PROJECT_GEOMETRY', id: 'projects', num: '03' },
        { label: 'EXPERIENCE_LOG', id: 'experience', num: '04' },
        { label: 'TRANSMIT_DATA', id: 'contact', num: '05' }
    ];

    const socials = [
        { icon: FaGithub, link: "https://github.com/ABHISA888" },
        { icon: FaLinkedin, link: "https://www.linkedin.com/in/abhinivesh-s-888894sa/" },
        { icon: FaEnvelope, link: "mailto:abhiniveshs8888@gmail.com" }
    ];

    const handleNav = (id) => {
        playClick();
        if (!isHome) {
            navigate(`/?scroll=${id}`);
        }
    };

    return (
        <div className="fixed left-4 xl:left-10 top-0 h-[100dvh] z-[999] hidden lg:flex flex-col items-center justify-center py-8 pointer-events-none">
            {/* 1. Main Spine */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-orange-500/20 to-transparent" />

            <div className="flex flex-col items-center gap-6 xl:gap-10 2xl:gap-14 pointer-events-auto">
                {/* 2. Top Status Node */}
                <div className="flex flex-col items-center mb-2 xl:mb-4">
                    <motion.div
                        animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_10px_#f97316]"
                    />
                    <div className="h-10 xl:h-16 w-[1px] bg-gradient-to-b from-orange-500 to-transparent mt-2" />
                </div>

                {/* 3. Navigation Nodes */}
                {navItems.map((item, idx) => (
                    <div key={item.id} className="relative flex items-center group">
                        {isHome ? (
                            <ScrollLink
                                to={item.id}
                                smooth={true}
                                duration={500}
                                onMouseEnter={() => {
                                    setHoveredIndex(idx);
                                    playHover();
                                }}
                                onMouseLeave={() => setHoveredIndex(null)}
                                onClick={playClick}
                                className="relative z-10 cursor-pointer"
                            >
                                <motion.div
                                    animate={{
                                        scale: hoveredIndex === idx ? 1.5 : 1,
                                        backgroundColor: hoveredIndex === idx ? "#f97316" : "rgba(255,255,255,0.1)"
                                    }}
                                    className="w-3 h-3 rounded-full border border-neutral-400/50 dark:border-white/25 transition-all duration-300"
                                />

                                {/* Number Indicator */}
                                <span className={`absolute -left-7 top-1/2 -translate-y-1/2 text-[10px] font-mono transition-opacity duration-300 ${hoveredIndex === idx ? 'text-orange-500 opacity-100' : 'text-neutral-500/40 dark:text-white/20 opacity-0'}`}>
                                    {item.num}
                                </span>
                            </ScrollLink>
                        ) : (
                            <button
                                type="button"
                                aria-label={`Navigate to ${item.id}`}
                                onClick={() => handleNav(item.id)}
                                onMouseEnter={() => {
                                    setHoveredIndex(idx);
                                    playHover();
                                }}
                                onMouseLeave={() => setHoveredIndex(null)}
                                className="relative z-10 cursor-pointer p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-full"
                            >
                                <motion.div
                                    animate={{
                                        scale: hoveredIndex === idx ? 1.5 : 1,
                                        backgroundColor: hoveredIndex === idx ? "#f97316" : "rgba(255,255,255,0.1)"
                                    }}
                                    className="w-3 h-3 rounded-full border border-neutral-400/50 dark:border-white/25 transition-all duration-300"
                                />

                                {/* Number Indicator */}
                                <span className={`absolute -left-7 top-1/2 -translate-y-1/2 text-[10px] font-mono transition-opacity duration-300 ${hoveredIndex === idx ? 'text-orange-500 opacity-100' : 'text-neutral-500/40 dark:text-white/20 opacity-0'}`}>
                                    {item.num}
                                </span>
                            </button>
                        )}

                        {/* Slide-out Technical Label */}
                        <AnimatePresence>
                            {hoveredIndex === idx && (
                                <motion.div
                                    initial={{ opacity: 0, x: -10, filter: 'blur(5px)' }}
                                    animate={{ opacity: 1, x: 20, filter: 'blur(0px)' }}
                                    exit={{ opacity: 0, x: -10, filter: 'blur(5px)' }}
                                    className="absolute left-full whitespace-nowrap"
                                >
                                    <span className="text-[10px] font-black tracking-[0.4em] uppercase text-orange-500 bg-orange-500/5 px-4 py-1 border-l-2 border-orange-500">
                                        {item.label}
                                    </span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ))}

                {/* 4. Bottom Social Node Line */}
                <div className="flex flex-col items-center mt-2 xl:mt-4">
                    <div className="h-10 xl:h-16 w-[1px] bg-gradient-to-t from-orange-500/40 to-transparent mb-2" />

                    <AnimatePresence>
                        {isHome && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex flex-col gap-4 xl:gap-6"
                            >
                                {socials.map((social, i) => (
                                    <motion.a
                                        key={i}
                                        href={social.link}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={`Social link ${i + 1}`}
                                        onMouseEnter={playHover}
                                        onClick={playClick}
                                        whileHover={{ scale: 1.2, color: '#f97316' }}
                                        className="text-neutral-500/60 dark:text-white/30 hover:text-orange-500 transition-colors p-1"
                                    >
                                        <social.icon size={16} aria-hidden="true" />
                                    </motion.a>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Side Status Text (Vertical) */}
            <div className="hidden xl:flex absolute right-[-36px] top-1/2 -translate-y-1/2 flex-col items-center gap-2 rotate-180 [writing-mode:vertical-lr] pointer-events-none">
                <span className="text-[7px] font-mono tracking-[0.5em] text-neutral-500/25 dark:text-white/15 uppercase">
                    Protocol_Ver_4.2.0 // Active_Link: Secure
                </span>
            </div>
        </div>
    );
};

export default ModernSidebar;
