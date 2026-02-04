'use client';
import React from "react";
import { motion } from "framer-motion";

// Placeholder data since specific images are missing.
// I'll make these look like refined certificates.
const certificates = [
    { id: 1, title: "HackMIT Winner", issuer: "MIT", date: "2023", color: "#F0F0F0" },
    { id: 2, title: "Full Stack Cert", issuer: "Meta", date: "2024", color: "#E8E8E8" },
    { id: 3, title: "AI Hackathon", issuer: "Mistral", date: "2024", color: "#FAFAFA" },
];

const CardStack = () => {
    return (
        <div className="relative w-full h-[400px] flex items-center justify-center perspective-1000">
            {certificates.map((cert, index) => {
                return (
                    <motion.div
                        key={cert.id}
                        drag
                        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                        dragElastic={0.1}
                        whileHover={{ scale: 1.05, rotate: index % 2 === 0 ? 5 : -5 }}
                        initial={{
                            rotate: index % 2 === 0 ? 3 : -3,
                            y: index * 4,
                            zIndex: certificates.length - index
                        }}
                        className="absolute w-64 h-48 bg-white text-black p-6 rounded-lg shadow-2xl flex flex-col justify-between cursor-grab active:cursor-grabbing border border-gray-200"
                        style={{
                            transformOrigin: "center center",
                            top: `${100 + index * 10}px`
                        }}
                    >
                        {/* Certificate Look */}
                        <div className="border-2 border-orange-500/20 h-full p-4 flex flex-col items-center justify-center text-center">
                            <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center mb-2">
                                🏆
                            </div>
                            <h3 className="font-bold text-lg leading-tight">{cert.title}</h3>
                            <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider">{cert.issuer}</p>
                            <div className="mt-2 w-full h-px bg-gray-200" />
                            <p className="text-[10px] text-gray-400 mt-1">{cert.date}</p>
                        </div>
                    </motion.div>
                )
            })}

            {/* Visual Hint */}
            <div className="absolute top-0 text-gray-600 text-xs tracking-widest uppercase">
                Interactive Stack
            </div>
        </div>
    )
}

export default CardStack;
