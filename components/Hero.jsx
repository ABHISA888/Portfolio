'use client';
import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
const userImage = "/assets/me.png";

const Hero = () => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  // Parallax: Text moves slower/upwards
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

  // Image Animation: Slight zoom and parallax
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);

  return (
    <div ref={containerRef} className="relative w-full min-h-[100svh] h-[100dvh] pt-20 pb-4 bg-neutral-50 dark:bg-black overflow-hidden font-sans flex items-end justify-center transition-colors duration-300">


      {/* 2. Background Elements (Liquid Glass Feel) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Animated Glass Blobs */}
        <motion.div
          animate={{
            x: [0, 100, 0],
            y: [0, 50, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-orange-500/10 rounded-full blur-[120px] dark:bg-orange-600/5"
        />
        <motion.div
          animate={{
            x: [0, -80, 0],
            y: [0, 100, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute top-[20%] -right-[10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[100px] dark:bg-purple-600/5"
        />

        {/* Subtle Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
      </div>

      {/* 3. Huge Text Layer (Background) - Z-Index 10 */}
      <motion.div
        style={{ y: textY }}
        className="absolute inset-0 flex flex-col items-center justify-start lg:justify-center z-10 px-4 pt-28 sm:pt-32 lg:pt-20 pb-8 pointer-events-none"
      >
        <h1 className="max-w-full text-center text-[length:var(--type-hero)] font-black leading-[0.92] tracking-tighter uppercase transition-all duration-500
          text-transparent bg-clip-text bg-gradient-to-b from-neutral-900/65 to-neutral-500/30
          dark:from-white/65 dark:to-white/15 filter drop-shadow-[0_10px_10px_rgba(0,0,0,0.15)]
          [-webkit-text-stroke:1px_rgba(255,255,255,0.1)] dark:[-webkit-text-stroke:1px_rgba(255,255,255,0.05)] lg:whitespace-nowrap"
        >
          Abhinivesh
        </h1>

        <div className="flex items-center justify-center gap-3 sm:gap-4 mt-4 sm:mt-6 max-w-full px-2">
          <div className="h-1 w-8 sm:w-14 md:w-20 lg:w-24 shrink-0 bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)]" />
          <p className="text-[length:var(--type-hero-subtitle)] text-neutral-600 dark:text-gray-300 font-light tracking-[clamp(0.14em,0.35vw,0.42em)] uppercase text-center transition-colors duration-300">
            Full Stack Developer
          </p>
          <div className="h-1 w-8 sm:w-14 md:w-20 lg:w-24 shrink-0 bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)]" />
        </div>
      </motion.div>

      {/* 4. Image Layer (Foreground) - Z-Index 20 */}
      <motion.div
        style={{ y: imageY, scale: imageScale }}
        className="relative z-20 w-full flex items-end justify-center lg:justify-end lg:pr-[12%] pointer-events-none"
      >
        <img
          src={userImage}
          alt="Abhinivesh"
          className="relative z-10 max-h-[54dvh] sm:max-h-[58dvh] md:max-h-[60dvh] lg:max-h-[85dvh] w-auto max-w-[92vw] object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.2)] transition-all duration-700"
        />
      </motion.div>

      {/* 5. Liquid Glass Overlay (Bottom Fade) */}
      <div className="absolute inset-0 z-30 pointer-events-none bg-gradient-to-t from-neutral-50 via-transparent to-transparent dark:from-black opacity-60" />

      {/* 6. Social Links (Floating) */}


    </div>
  );
};

export default Hero;
