'use client';
import React from "react";
import { motion } from "framer-motion";

const skills = [
    "Python", "Creative Design", "Animation", "UI/UX", "AI", "SQL", "C++", "Styling", "Deployment", "React", "Three.js",
];

const Marquee = ({ reverse = false, className = "" }) => {
    return (
        <div className={`relative w-full h-24 sm:h-32 md:h-40 flex items-center overflow-hidden bg-white dark:bg-neutral-900 border-y-2 border-orange-500/20 my-10 ${className}`}>
            <motion.div
                className="flex whitespace-nowrap"
                animate={{ x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
                transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
            >
                {[...Array(2)].map((_, i) => (
                    <div key={i} className="flex items-center">
                        {skills.map((skill, index) => (
                            <span
                                key={index}
                                className="flex items-center text-2xl sm:text-4xl md:text-6xl font-black uppercase tracking-tighter px-6 md:px-12 text-neutral-900 dark:text-white"
                                style={{
                                    WebkitTextStroke: '1px rgba(249, 115, 22, 0.3)',
                                    textShadow: '0 0 20px rgba(249, 115, 22, 0.1)'
                                }}
                            >
                                {skill}
                                <span className="w-3 h-3 md:w-4 md:h-4 bg-orange-500 rounded-full ml-10 md:ml-20 inline-block shadow-[0_0_15px_#f97316]" />
                            </span>
                        ))}
                    </div>
                ))}
            </motion.div>
        </div>
    );
};

export default Marquee;
