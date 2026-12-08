'use client';
import React, { useRef, useEffect, useState } from 'react';
import { useScroll, useMotionValueEvent, useSpring, useTransform, motion } from 'framer-motion';

import framePaths from './framesList';

const DeepDive = () => {
    const containerRef = useRef(null);
    const canvasRef = useRef(null);
    const imagesRef = useRef([]);
    const [imagesLoaded, setImagesLoaded] = useState(false);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start start', 'end end']
    });

    const smoothProgress = useSpring(scrollYProgress, {
        stiffness: 150,
        damping: 30,
        restDelta: 0.0001
    });

    // Top-level transforms for sections
    const section1Opacity = useTransform(scrollYProgress, [0, 0.1, 0.2], [0, 1, 0]);
    const section1Y = useTransform(scrollYProgress, [0, 0.1, 0.2], [50, 0, -50]);

    const section2Opacity = useTransform(scrollYProgress, [0.4, 0.5, 0.6], [0, 1, 0]);
    const section2Y = useTransform(scrollYProgress, [0.4, 0.5, 0.6], [50, 0, -50]);

    const section3Opacity = useTransform(scrollYProgress, [0.8, 0.9, 0.95], [0, 1, 0]);
    const section3Y = useTransform(scrollYProgress, [0.8, 0.9, 0.95], [50, 0, -50]);

    const stackLevel = useTransform(scrollYProgress, (p) => `Stack Level: ${Math.floor(p * 100)}%`);

    // Preload images
    useEffect(() => {
        let loadedCount = 0;
        const totalFrames = framePaths.length;

        const loadedImages = framePaths.map((path) => {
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

    const drawImage = (index) => {
        if (!imagesLoaded || !canvasRef.current || imagesRef.current.length === 0) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const img = imagesRef.current[index];

        if (!img) return;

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

    useEffect(() => {
        const resizeCanvas = () => {
            if (canvasRef.current) {
                canvasRef.current.width = window.innerWidth * window.devicePixelRatio;
                canvasRef.current.height = window.innerHeight * window.devicePixelRatio;
                const initialIndex = Math.floor(smoothProgress.get() * (framePaths.length - 1));
                drawImage(Math.max(0, initialIndex));
            }
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        return () => window.removeEventListener('resize', resizeCanvas);
    }, [imagesLoaded]);

    useMotionValueEvent(smoothProgress, "change", (latest) => {
        const frameIndex = Math.floor(latest * (framePaths.length - 1));
        const safeIndex = Math.max(0, Math.min(frameIndex, framePaths.length - 1));
        requestAnimationFrame(() => drawImage(safeIndex));
    });

    return (
        <div ref={containerRef} className="relative w-full h-[320vh] md:h-[800vh] bg-neutral-900 overflow-visible">
            <div className="sticky top-0 w-full h-[100dvh] overflow-hidden bg-black">
                <canvas
                    ref={canvasRef}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-60"
                />

                {/* Content Overlay */}
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-4 sm:px-6 pointer-events-none">
                    <motion.div style={{ opacity: section1Opacity, y: section2Y }} className="max-w-full min-w-0">
                        <h2 className="text-[clamp(2.5rem,10vw,9rem)] font-black leading-none tracking-tighter uppercase italic
                            text-transparent bg-clip-text bg-gradient-to-b from-white/90 to-white/20
                            drop-shadow-[0_20px_50px_rgba(1,1,1,0.5)] break-words"
                        >
                            THE<br />Progress over perfection.
                        </h2>
                        <div className="h-2 w-24 sm:w-32 bg-orange-500 mx-auto my-5 sm:my-6 rounded-full shadow-[0_0_20px_#f97316]" />
                        <p className="text-orange-500 font-black text-base sm:text-xl tracking-[0.22em] sm:tracking-[0.3em] uppercase italic">Infinite Possibilities</p>
                    </motion.div>

                    <motion.div
                        className="max-w-4xl min-w-0 px-2"
                        style={{ opacity: section2Opacity, y: section2Y }}
                    >
                        <h2 className="text-[clamp(2.4rem,8vw,6rem)] font-black text-white mb-6 sm:mb-8 italic tracking-tight leading-none">
                            CRAFTING<br /><span className="text-orange-500">BEYOND</span> CODE
                        </h2>
                        <p className="text-gray-300 text-base sm:text-xl md:text-3xl font-medium leading-relaxed bg-black/40 backdrop-blur-xl p-5 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] border border-white/10">
                            Every frame, every pixel, every line of code is part of a larger story.
                            A story of continuous growth and technical mastery.
                        </p>
                    </motion.div>

                    <motion.div style={{ opacity: section3Opacity, y: section2Y }} className="max-w-full min-w-0">
                        <h2 className="text-[clamp(3.25rem,12vw,11rem)] font-black text-white mb-4 italic tracking-tighter leading-none
                            text-transparent bg-clip-text bg-gradient-to-b from-white to-orange-500/50"
                        >
                            LET&apos;S<br />BUILD
                        </h2>
                        <div className="h-2 w-32 sm:w-48 bg-orange-500 mx-auto my-5 sm:my-6 rounded-full shadow-[0_0_30px_#f97316]" />
                        <p className="text-orange-500 font-black text-base sm:text-xl tracking-[0.22em] sm:tracking-[0.3em] uppercase italic animate-pulse">System Ready for Deployment</p>
                    </motion.div>
                </div>

                {/* Progress UI */}
                <div className="absolute bottom-8 sm:bottom-12 left-4 right-4 sm:left-12 sm:right-12 z-30 flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-white/40 font-mono text-[10px] tracking-widest uppercase">Depth Analysis</span>
                        <motion.span className="text-orange-500 font-mono text-xs font-bold uppercase">
                            {stackLevel}
                        </motion.span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeepDive;
