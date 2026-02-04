'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useSound } from '../context/SoundContext';
import { FaSun, FaMoon } from 'react-icons/fa';

const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();
    const { playSound } = useSound();
    const isDark = theme === 'dark';

    return (
        <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => {
                toggleTheme();
                playSound('/assets/mixkit-retro-game-notification-212.wav', 0.2);
            }}
            className={`
                relative w-16 h-8 flex items-center p-1 rounded-full border-2 
                ${isDark ? 'bg-neutral-900 border-orange-500/30' : 'bg-gray-100 border-orange-200'}
                transition-colors duration-500 shadow-lg
            `}
            aria-label="Toggle Theme"
        >
            {/* Liquid Background Gradient */}
            <motion.div
                animate={{
                    background: isDark
                        ? 'linear-gradient(45deg, #1f2937, #111827)'
                        : 'linear-gradient(45deg, #fb923c, #f97316)'
                }}
                className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-20 transition-opacity"
            />

            {/* The Knob */}
            <motion.div
                layout
                transition={{
                    type: "spring",
                    stiffness: 400,
                    damping: 30
                }}
                className={`
                    z-10 w-6 h-6 rounded-full flex items-center justify-center shadow-md
                    ${isDark ? 'bg-neutral-800 text-orange-500' : 'bg-white text-orange-500'}
                `}
                style={{
                    marginLeft: isDark ? 'auto' : '0'
                }}
            >
                <AnimatePresence mode="wait">
                    {isDark ? (
                        <motion.div
                            key="moon"
                            initial={{ scale: 0, rotate: -90 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0, rotate: 90 }}
                            transition={{ duration: 0.3 }}
                        >
                            <FaMoon size={14} />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="sun"
                            initial={{ scale: 0, rotate: -90 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0, rotate: 90 }}
                            transition={{ duration: 0.3 }}
                        >
                            <FaSun size={14} className="animate-spin-slow" />
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Extra Particles/Rays for effect */}
            <div className="absolute inset-0 pointer-events-none">
                <AnimatePresence>
                    {!isDark && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute top-1/2 left-3 -translate-y-1/2 flex gap-1"
                        >
                            {[1, 2, 3].map(i => (
                                <motion.div
                                    key={i}
                                    animate={{ scale: [1, 1.2, 1] }}
                                    transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }}
                                    className="w-1 h-1 bg-orange-300 rounded-full"
                                />
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.button>
    );
};

export default ThemeToggle;
