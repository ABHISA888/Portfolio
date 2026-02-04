"use client"
import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useSound } from '../context/SoundContext';
import Lightning from './Lightning';
import VantaClouds from './VantaClouds';

gsap.registerPlugin(ScrollTrigger);

const PortalIntro = ({ onComplete }) => {
    const containerRef = useRef(null);
    const introRef = useRef(null);
    const audioRef = useRef(null);
    const impactTriggered = useRef(false);
    const { playSound } = useSound();
    const audioStarted = useRef(false);
    const [intensity, setIntensity] = useState(1);

    useGSAP(() => {
        if (!containerRef.current) return;

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: containerRef.current,
                start: "top top",
                end: "+=400%",
                scrub: 1,
                pin: true,
                onUpdate: (self) => {
                    const progress = self.progress;

                    // Lightning intensity logic
                    if (progress >= 0.3 && progress <= 0.7) {
                        const lightningProgress = (progress - 0.3) / 0.4;
                        setIntensity(1 + lightningProgress * 4);
                    } else if (progress > 0.7) {
                        setIntensity(5);
                    } else {
                        setIntensity(1);
                    }

                    // Audio logic (starts at 50%)
                    if (progress >= 0.5 && !audioStarted.current) {
                        if (audioRef.current) {
                            audioRef.current.play().catch(() => { });
                            audioStarted.current = true;
                        }
                    }
                    if (audioRef.current) {
                        const volProgress = Math.max(0, (progress - 0.5) * 2);
                        audioRef.current.volume = Math.min(1, volProgress);
                    }

                    // Impact SFX at 95%
                    if (progress >= 0.95 && !impactTriggered.current) {
                        // Kill ambient intro sounds
                        if (audioRef.current) {
                            gsap.to(audioRef.current, {
                                volume: 0,
                                duration: 0.5,
                                onComplete: () => {
                                    if (audioRef.current) audioRef.current.pause();
                                }
                            });
                        }

                        // Play epic impact
                        playSound('/assets/mixkit-movie-trailer-epic-impact-2908.wav', 0.9);
                        impactTriggered.current = true;
                    }

                    // On complete (100%)
                    if (progress >= 0.999) {
                        onComplete();
                    }
                }
            }
        });

        // 0-30%: Text elements drift toward viewer and fade out
        tl.to(".intro-text", {
            z: 800,
            opacity: 0,
            stagger: 0.1,
            duration: 1.5,
            ease: "power2.in"
        }, 0);

        // 70-100%: Scale entire intro container up and fade
        tl.to(introRef.current, {
            scale: 5,
            opacity: 0,
            filter: "blur(20px)",
            duration: 2,
            ease: "power3.inOut"
        }, 0.7);

        return () => {
            if (ScrollTrigger.getById("intro-pin")) ScrollTrigger.getById("intro-pin").kill();
        };
    }, { scope: containerRef });

    useEffect(() => {
        // Hide scrollbar during intro
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'auto';
        };
    }, []);

    // State for progress display
    const [progressValue, setProgressValue] = useState(0);

    useGSAP(() => {
        if (!containerRef.current) return;

        ScrollTrigger.create({
            trigger: containerRef.current,
            start: "top top",
            end: "+=400%",
            scrub: 1,
            onUpdate: (self) => {
                setProgressValue(Math.round(self.progress * 100));
            }
        });

    }, { scope: containerRef });

    const phrases = ['IMAGINE', 'CREATE', 'IMPACT'];

    return (
        <div ref={containerRef} className="relative w-full h-[400vh] overflow-hidden bg-black z-[9999]">
            <div
                ref={introRef}
                className="sticky top-0 left-0 w-full h-screen flex flex-col items-center justify-center overflow-hidden"
                style={{ perspective: '1200px' }}
            >

                {/* Layer 0: Vanta Clouds */}
                <div className="absolute inset-0 z-0 overflow-hidden">
                    <VantaClouds />
                </div>

                {/* Layer 1: Lightning component */}
                <div className="absolute inset-0 z-10 opacity-70 pointer-events-none">
                    <Lightning
                        hue={260}
                        intensity={intensity}
                        speed={1.5}
                        size={1.2}
                    />
                </div>

                {/* Layer 2: Floating Goosebump Text */}
                <div className="relative z-20 flex flex-col items-center justify-center pointer-events-none gap-6">
                    {phrases.map((phrase, idx) => (
                        <motion.h1
                            key={phrase}
                            className="intro-text text-[8vw] font-black tracking-[0.2em] text-white/50 mix-blend-screen"
                            initial={{ opacity: 0, scale: 0.5, z: -500 }}
                            animate={{ opacity: 0.6, scale: 1, z: 0 }}
                            transition={{
                                delay: 0.5 + idx * 0.3,
                                duration: 1.5,
                                ease: [0.23, 1, 0.32, 1]
                            }}
                            style={{
                                textShadow: '0 0 50px rgba(166, 100, 255, 0.5)',
                            }}
                        >
                            {phrase}
                        </motion.h1>
                    ))}
                </div>

                {/* Layer 3: Foreground Dust/Smoke Overlay using SVG Filter */}
                <div className="absolute inset-0 z-30 pointer-events-none opacity-40 mix-blend-screen">
                    <div
                        className="absolute inset-0 backdrop-blur-[1px]"
                        style={{
                            filter: 'url(#smoke-filter)',
                            background: 'radial-gradient(circle, rgba(166,100,255,0.1) 0%, transparent 80%)'
                        }}
                    ></div>
                </div>

                {/* Fixed Border Glow for Portal Effect */}
                <div className="absolute inset-0 z-40 pointer-events-none shadow-[inset_0_0_150px_rgba(166,100,255,0.3)] border-[20px] border-transparent"></div>

                {/* Progress Bar & Loader */}
                <div className="absolute bottom-10 left-0 right-0 z-50 flex flex-col items-center justify-center gap-2">
                    <div className="w-64 h-1 bg-white/20 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-orange-500 shadow-[0_0_10px_#f97316]"
                            style={{ width: `${progressValue}%` }}
                        />
                    </div>
                    <span className="font-mono text-xs text-white/50 tracking-widest">
                        LOADING SYSTEM... {progressValue}%
                    </span>
                </div>

                {/* Audio Element */}
                <audio ref={audioRef} src="/assets/storm_transition.wav" preload="auto" />

                {/* SVG Filters for Smoke and Distortion */}
                <svg className="hidden">
                    <filter id="smoke-filter">
                        <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="3" seed="2">
                            <animate attributeName="baseFrequency" dur="20s" values="0.01;0.02;0.01" repeatCount="indefinite" />
                        </feTurbulence>
                        <feDisplacementMap in="SourceGraphic" scale="30" />
                    </filter>
                </svg>
            </div>
        </div>
    );
};

export default PortalIntro;
