'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaGithub, FaLinkedin, FaEnvelope, FaChevronRight, FaChevronLeft } from 'react-icons/fa';

const ModernSidebar = () => {
    const [expanded, setExpanded] = useState(false);

    const links = [
        { icon: FaGithub, link: "https://github.com/ABHISA888", label: "GitHub" },
        { icon: FaLinkedin, link: "https://www.linkedin.com/in/abhinivesh-s-888894sa/", label: "LinkedIn" },
        { icon: FaEnvelope, link: "mailto:abhiniveshs8888@gmail.com", label: "Email" }
    ];

    return (
        <motion.div
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 1, duration: 0.5 }}
            className="fixed left-4 bottom-1/2 translate-y-1/2 z-[900] hidden md:flex items-center"
        >
            <motion.div
                className="relative flex flex-col items-center gap-6 p-4 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] transition-all duration-300"
                animate={{
                    height: "auto",
                    width: expanded ? 180 : 60
                }}
                onHoverStart={() => setExpanded(true)}
                onHoverEnd={() => setExpanded(false)}
            >
                {/* Visual Indicator Line */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-12 bg-orange-500 rounded-r-full shadow-[0_0_10px_#f97316]" />

                {links.map((item, index) => (
                    <a
                        key={index}
                        href={item.link}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-4 w-full text-white/70 hover:text-orange-500 transition-colors group"
                    >
                        <div className="relative flex items-center justify-center w-8 h-8 flex-shrink-0">
                            <item.icon className="text-xl transition-transform group-hover:scale-110" />
                            <div className="absolute inset-0 bg-white/10 rounded-full scale-0 group-hover:scale-150 transition-transform opacity-0 group-hover:opacity-100 duration-300" />
                        </div>

                        <AnimatePresence>
                            {expanded && (
                                <motion.span
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    className="font-medium text-sm whitespace-nowrap tracking-wide"
                                >
                                    {item.label}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </a>
                ))}
            </motion.div>
        </motion.div>
    );
};

export default ModernSidebar;
