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
            rotateY: 90,
            opacity: 0,
            transformOrigin: "left",
        },
        animate: {
            rotateY: 0,
            opacity: 1,
            transition: {
                duration: 0.8,
                ease: [0.645, 0.045, 0.355, 1], // easeInOutQuint
            }
        },
        exit: {
            rotateY: -90,
            opacity: 0,
            transformOrigin: "right",
            transition: {
                duration: 0.8,
                ease: [0.645, 0.045, 0.355, 1],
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
                style={{ perspective: "2000px" }}
                className="w-full"
            >
                {children}
            </motion.div>
        </AnimatePresence>
    );
};

export default PageTransition;
