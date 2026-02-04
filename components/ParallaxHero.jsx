'use client';
import React, { useRef, useEffect, useState } from 'react';
import { useScroll, useMotionValueEvent, useSpring, useTransform, motion } from 'framer-motion';

import framePaths from './framesList2';

const ParallaxHero = () => {
    const containerRef = useRef(null);
    const canvasRef = useRef(null);
    const imagesRef = useRef([]);
    const [imagesLoaded, setImagesLoaded] = useState(false);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start start', 'end end']
    });

    // Smooth out the scroll progress using spring physics
    const smoothProgress = useSpring(scrollYProgress, {
        stiffness: 100, // Reduced for smoother ease-in/out
        damping: 30,    // Adjusted for less snap
        restDelta: 0.0001
    });

    // Preload images
    useEffect(() => {
        let loadedCount = 0;
        const totalFrames = framePaths.length;

        const loadedImages = framePaths.map((path, index) => {
            const img = new Image();
            img.src = path;
            img.onload = () => {
                loadedCount++;
                if (loadedCount === totalFrames) {
                    setImagesLoaded(true);
                }
            };
            return img;
        });

        imagesRef.current = loadedImages;
    }, []);

    // Drawing logic
    const drawImage = (index) => {
        if (!imagesLoaded || !canvasRef.current || imagesRef.current.length === 0) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const img = imagesRef.current[index];

        if (!img) return;

        // Calculate aspect ratio fit (cover)
        const canvasAspect = canvas.width / canvas.height;
        const imgAspect = img.width / img.height;
        let drawWidth, drawHeight, offsetX, offsetY;

        if (canvasAspect > imgAspect) {
            drawWidth = canvas.width;
            drawHeight = canvas.width / imgAspect;
            offsetX = 0;
            offsetY = (canvas.height - drawHeight) / 2;
        } else {
            drawWidth = canvas.height * imgAspect;
            drawHeight = canvas.height;
            offsetX = (canvas.width - drawWidth) / 2;
            offsetY = 0;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    };

    // Handle canvas resize
    useEffect(() => {
        const resizeCanvas = () => {
            if (canvasRef.current) {
                canvasRef.current.width = window.innerWidth * window.devicePixelRatio;
                canvasRef.current.height = window.innerHeight * window.devicePixelRatio;
                // Initial draw
                const initialIndex = Math.floor(smoothProgress.get() * (framePaths.length - 1));
                drawImage(Math.max(0, initialIndex));
            }
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        return () => window.removeEventListener('resize', resizeCanvas);
    }, [imagesLoaded]);

    // Animate on scroll
    useMotionValueEvent(smoothProgress, "change", (latest) => {
        const frameIndex = Math.floor(latest * (framePaths.length - 1));
        const safeIndex = Math.max(0, Math.min(frameIndex, framePaths.length - 1));
        requestAnimationFrame(() => drawImage(safeIndex));
    });

    return (
        <div ref={containerRef} className="relative w-full h-[600vh] bg-neutral-900 overflow-visible">
            <div className="sticky top-0 w-full h-screen overflow-hidden bg-black">

                {/* Canvas Renderer for Frame Sequence */}
                <canvas
                    ref={canvasRef}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    style={{ width: '100vw', height: '100vh' }}
                />

                {!imagesLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black z-50">
                        <motion.div
                            animate={{ opacity: [0.4, 1, 0.4] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            className="text-orange-500 font-black text-2xl tracking-[0.3em] uppercase italic"
                        >
                            Syncing Reality...
                        </motion.div>
                    </div>
                )}

                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/40 dark:from-black/90 dark:via-black/40 to-transparent pointer-events-none z-10" />

                {/* Content Block */}
                <div className="absolute inset-0 z-20 flex flex-col justify-center px-8 md:px-24 pointer-events-none">
                    <div className="space-y-6 max-w-4xl">
                        <motion.p
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                            className="text-orange-500 font-black text-xl md:text-3xl tracking-widest uppercase italic"
                        >
                            Digital Alchemy in Progress
                        </motion.p>

                        <motion.h1
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 1 }}
                            className="text-7xl md:text-[12rem] font-black text-neutral-900 dark:text-white leading-[0.8] tracking-tighter drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] italic"
                        >
                            ABHI<br />
                            <span className="text-orange-500 drop-shadow-[0_0_20px_rgba(249,115,22,0.6)]">PRIME</span>
                        </motion.h1>

                        <div className="h-3 w-48 bg-orange-500 rounded-full shadow-[0_0_30px_rgba(249,115,22,0.8)]" />

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5, duration: 1 }}
                            className="text-gray-700 dark:text-gray-200 text-xl md:text-3xl font-medium leading-relaxed max-w-2xl bg-white/5 dark:bg-black/20 backdrop-blur-xl p-8 rounded-[2rem] border border-white/10"
                        >
                            Where complex engineering meets pixel-perfect artistry.
                            <br />
                            <span className="text-orange-500 font-bold italic">Scroll to traverse the stack.</span>
                        </motion.p>
                    </div>
                </div>

                {/* Dynamic Scroll Indicator */}
                <div className="absolute bottom-12 right-12 z-30 flex items-center gap-6">
                    <div className="flex flex-col items-end">
                        <span className="text-white font-mono text-[10px] tracking-widest opacity-40 uppercase">System Status</span>
                        <span className="text-orange-500 font-mono text-xs font-bold uppercase animate-pulse">Optimal Animation</span>
                    </div>
                    <div className="h-32 w-[2px] bg-white/10 relative overflow-hidden rounded-full">
                        <motion.div
                            style={{ height: useTransform(scrollYProgress, [0, 1], ["0%", "100%"]) }}
                            className="w-full bg-orange-500 shadow-[0_0_15px_#f97316]"
                        />
                    </div>
                </div>

            </div>
        </div>
    );
};

export default ParallaxHero;
