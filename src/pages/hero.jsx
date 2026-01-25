import React from "react";
import { motion } from "framer-motion";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";
import userImage from "../assets/me.png";
// Import the two separate strips
import { WhiteStrip, DarkStrip } from "../components/MarqueeStrips";

const skills = [
  "Python", "Creative Design", "Animation", "UI/UX", "AI", "SQL", "C++", "Styling", "Deployment", "React", "Three.js",
];

const Hero = () => {
  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans">

      {/* 1. Background Grid - Subtle */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />

      {/* 2. Desktop Typography (Left Side) - Only visible on MD+ */}
      <div className="hidden md:flex relative z-50 flex-col justify-center h-screen w-full md:w-2/3 pl-20 pointer-events-none items-start text-left">
        <motion.h1
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="text-[9rem] font-black leading-[0.9] tracking-tighter text-white drop-shadow-2xl"
        >
          Abhinivesh<span className="text-orange-500">.</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: "auto" }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mt-6 flex items-center gap-3 overflow-hidden bg-orange-500 px-6 py-2 rounded-md shadow-lg"
        >
          <p className="text-5xl font-bold text-white">
            Fullstack Developer
          </p>
        </motion.div>
      </div>

      {/* 3. MARQUEE STRIPS (Desktop) */}
      <div className="hidden md:block">
        <WhiteStrip skills={skills} />
        <DarkStrip skills={skills} />
      </div>

      {/* 4. The Image (Responsive) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        className="absolute bottom-0 left-1/2 -translate-x-1/2 md:translate-x-0 md:left-auto md:right-[5%] z-10 h-[70vh] md:h-[85vh] w-auto flex items-end justify-center pointer-events-none"
      >
        {/* Glow Effect */}
        <div className="absolute bottom-[20%] left-1/2 -translate-x-1/2 w-[300px] h-[300px] bg-orange-500/10 rounded-full blur-[100px] -z-10" />

        <img
          src={userImage}
          alt="Abhinivesh"
          className="h-full w-auto object-contain drop-shadow-[0_20px_50px_rgba(255,255,255,0.1)]"
        />
      </motion.div>

      {/* 5. MOBILE OVERLAY (Directly inspired by the image) */}
      <div className="md:hidden absolute inset-0 z-20 flex flex-col justify-end">
        {/* Slanted Glassmorphism Overlay */}
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
          className="relative w-full h-[35vh] bg-white/10 backdrop-blur-xl"
          style={{
            clipPath: "polygon(0 30%, 100% 0, 100% 100%, 0 100%)"
          }}
        >
          <div className="absolute inset-x-0 bottom-0 p-8 flex justify-between items-end h-full pt-16">
            <div className="space-y-1">
              <motion.p
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1 }}
                className="text-white text-xl font-medium"
              >
                Hi, I am
              </motion.p>
              <motion.h2
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.2 }}
                className="text-white text-4xl font-black leading-tight"
              >
                Abhinivesh S<span className="text-orange-500">.</span>
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.4 }}
                className="text-white/60 text-sm font-medium"
              >
                Fullstack Developer / UI Designer
              </motion.p>
            </div>

            {/* Social Icons on the right */}
            <div className="flex flex-col gap-5 pb-2">
              {[
                { icon: FaEnvelope, link: "mailto:abhiniveshs8888@gmail.com" },
                { icon: FaGithub, link: "https://github.com/ABHISA888" },
                { icon: FaLinkedin, link: "https://www.linkedin.com/in/abhinivesh-s-888894sa/" }
              ].map((item, i) => (
                <motion.a
                  key={i}
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.6 + (i * 0.1) }}
                  className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-black text-lg active:scale-95 transition-transform"
                >
                  <item.icon />
                </motion.a>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Decorative lines for some extra flair */}
      <div className="absolute top-0 right-0 w-1/2 h-px bg-gradient-to-l from-orange-500/50 to-transparent" />
      <div className="absolute top-0 left-0 h-1/2 w-px bg-gradient-to-b from-orange-500/50 to-transparent" />

    </div>
  );
};

export default Hero;
