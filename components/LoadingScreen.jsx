'use client';
import React, { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';

const LoadingScreen = ({ onEnter }) => {
    const { progress, active } = useProgress();
    const [isReady, setIsReady] = useState(false);
    const [hasEntered, setHasEntered] = useState(false);

    // Ensure we show 100% even if it finishes instantly
    const [displayProgress, setDisplayProgress] = useState(0);

    useEffect(() => {
        // If not active and progress is 100, we are already loaded
        if (!active && progress === 100) {
            setDisplayProgress(100);
            setIsReady(true);
            return;
        }

        const interval = setInterval(() => {
            setDisplayProgress(prev => {
                if (prev < progress) return Math.min(prev + 2, progress);
                // Fallback for fast loads or empty queue
                if (!active && prev < 100) return prev + 5;
                return prev;
            });
        }, 20);

        if (progress === 100 || (!active && displayProgress >= 100)) {
            setIsReady(true);
        }

        return () => clearInterval(interval);
    }, [progress, active, displayProgress]);

    const handleEnter = () => {
        setHasEntered(true);
        setTimeout(onEnter, 1000); // Allow exit animation
    };

    return (
        <AnimatePresence>
            {!hasEntered && (
                <motion.div
                    className="fixed inset-0 z-[10000] bg-black flex flex-col items-center justify-center overflow-hidden"
                    exit={{ opacity: 0, scale: 1.1, filter: 'blur(20px)' }}
                    transition={{ duration: 1, ease: 'easeInOut' }}
                >
                    {/* Background Grid Accent */}
                    <div className="absolute inset-0 opacity-20 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]" />

                    {/* Center Content */}
                    <div className="relative z-10 flex flex-col items-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-12"
                        >
                            <h2 className="text-orange-500 font-black tracking-[0.5em] text-sm uppercase mb-2">System Initializing</h2>
                            <div className="h-0.5 w-full bg-orange-500/20">
                                <motion.div
                                    className="h-full bg-orange-500 shadow-[0_0_15px_#f97316]"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${displayProgress}%` }}
                                />
                            </div>
                        </motion.div>

                        <div className="relative h-24 flex items-center justify-center">
                            <AnimatePresence mode="wait">
                                {isReady ? (
                                    <motion.button
                                        key="enter-btn"
                                        initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
                                        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                                        whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(249,115,22,0.4)' }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={handleEnter}
                                        className="px-12 py-4 bg-transparent border-2 border-orange-500 text-orange-500 font-black tracking-[0.3em] uppercase transition-all hover:bg-orange-500 hover:text-white"
                                    >
                                        Enter System
                                    </motion.button>
                                ) : (
                                    <motion.div
                                        key="loading-text"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="flex flex-col items-center"
                                    >
                                        <span className="text-8xl font-black text-white/10 tracking-tighter">
                                            {Math.round(displayProgress)}%
                                        </span>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Corner Bits */}
                    <div className="absolute top-10 left-10 w-20 h-20 border-t-2 border-l-2 border-white/10" />
                    <div className="absolute bottom-10 right-10 w-20 h-20 border-b-2 border-r-2 border-white/10" />

                    {/* Scrolling data glitch effect */}
                    <div className="absolute left-10 bottom-20 text-[8px] font-mono text-white/20 uppercase tracking-widest hidden md:block">
                        <p>Core_Init: stable</p>
                        <p>Assets_Loaded: {isReady ? 'true' : 'false'}</p>
                        <p>Buffer_Status: flushing</p>
                        <p>Neural_Link: active</p>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default LoadingScreen;
