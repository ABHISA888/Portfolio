'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useSound } from '../context/SoundContext';

const PageTransition = ({ children }) => {
    const location = useLocation();
    const { playSound } = useSound();

    useEffect(() => {
        // Play page turn sound on route change
        playSound('/assets/mixkit-big-paper-page-turn-1105.wav', 0.4);
    }, [location.pathname]);

    const variants = {
        initial: {
            opacity: 0,
            filter: "blur(50px)",
            scale: 1.1
        },
        animate: {
            opacity: 1,
            filter: "blur(0px)",
            scale: 1,
            transition: {
                duration: 0.8,
                ease: [0.22, 1, 0.36, 1],
            }
        },
        exit: {
            opacity: 0,
            filter: "blur(20px)",
            scale: 0.95,
            transition: {
                duration: 0.8,
                ease: [0.22, 1, 0.36, 1],
            }
        }
    };

    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={location.pathname}
                initial="initial"
                animate="animate"
                exit="exit"
                variants={variants}
                className="w-full"
            >
                {children}
            </motion.div>
        </AnimatePresence>
    );
};

export default PageTransition;
