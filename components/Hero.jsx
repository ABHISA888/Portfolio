'use client';
import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";
import { useTheme } from "../context/ThemeContext";
import Lightning from "./Lightning";
const userImage = "/assets/me.png";

const Hero = () => {
  const { theme } = useTheme();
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
    <div ref={containerRef} className="relative w-full h-screen bg-neutral-50 dark:bg-black overflow-hidden font-sans flex items-end justify-center transition-colors duration-300">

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
        className="absolute inset-0 flex flex-col items-center justify-center z-10 pt-20 pointer-events-none"
      >
        {/* Desktop Title - Crystal Glass Effect */}
        <h1 className="hidden md:block text-[18vw] font-black leading-none tracking-tighter uppercase whitespace-nowrap transition-all duration-500
          text-transparent bg-clip-text bg-gradient-to-b from-neutral-900/60 to-neutral-500/30 
          dark:from-white/60 dark:to-white/10 filter drop-shadow-[0_10px_10px_rgba(0,0,0,0.15)]
          [-webkit-text-stroke:1px_rgba(255,255,255,0.1)] dark:[-webkit-text-stroke:1px_rgba(255,255,255,0.05)]"
        >
          Abhinivesh
        </h1>
        {/* Mobile Title - Crystal Glass Effect */}
        <div className="md:hidden flex flex-col items-center pb-24 w-full px-2">
          <h1 className="text-[13vw] font-black leading-none tracking-tighter uppercase relative top-8 transition-all duration-500
            text-transparent bg-clip-text bg-gradient-to-b from-neutral-900/60 to-neutral-500/30 
            dark:from-white/60 dark:to-white/10 [-webkit-text-stroke:1px_rgba(255,255,255,0.1)] whitespace-nowrap"
          >
            ABHINIVESH
          </h1>
        </div>

        <div className="flex items-center gap-4 mt-8 md:mt-4">
          <div className="h-1 w-12 md:w-24 bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)]" />
          <p className="text-sm md:text-3xl text-gray-500 dark:text-gray-400 font-light tracking-[0.3em] md:tracking-[0.5em] uppercase text-center transition-colors duration-300">
            Full Stack Developer
          </p>
          <div className="h-1 w-12 md:w-24 bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)]" />
        </div>
      </motion.div>

      {/* 4. Image Layer (Foreground) - Z-Index 20 */}
      <motion.div
        style={{ y: imageY, scale: imageScale }}
        className="absolute bottom-0 left-0 right-0 md:left-auto md:right-[15%] h-full md:h-[95vh] z-20 flex items-end justify-center md:block pointer-events-none"
      >
        {/* Subtle Lightning Background for Image */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: theme === 'dark' ? 0.4 : 0.1 }}
          className="absolute inset-0 z-0 overflow-visible"
        >
          <Lightning
            hue={30}
            intensity={0.4}
            speed={0.3}
            size={0.6}
          />
        </motion.div>

        <img
          src={userImage}
          alt="Abhinivesh"
          className="relative z-10 h-[75%] md:h-full w-auto object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.2)] transition-all duration-700"
        />
      </motion.div>

      {/* 5. Liquid Glass Overlay (Bottom Fade) */}
      <div className="absolute inset-0 z-30 pointer-events-none bg-gradient-to-t from-neutral-50 via-transparent to-transparent dark:from-black opacity-60" />

      {/* 6. Social Links (Floating) */}


    </div>
  );
};

export default Hero;
