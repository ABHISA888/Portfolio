import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import userImage from "../assets/me1.png";
import resumePdf from "../assets/Abhinivesh S resume.pdf";
import qrImage from "../assets/QR profile.svg";

// Simple Pixel Transition Component
const PixelReveal = ({ src }) => {
    return (
        <div className="relative w-full h-[500px] overflow-hidden rounded-xl">
            <img src={src} className="absolute bottom-0 w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" alt="Profile" />
            {/* Pixel Grid Overlay */}
            <div className="absolute inset-0 flex flex-wrap pointer-events-none">
                {[...Array(20)].map((_, i) => (
                    <div key={i} className="w-[20%] h-[20%] bg-black animate-pixel-reveal" style={{ animationDelay: `${i * 0.05}s` }} />
                ))}
            </div>
            {/* Note: Standard CSS animation for pixels would be better in index.css, 
                for now standard "reveal" is simulated by removing the black blocks.
                Actually let's just use normal image for now to keep it clean if no complex shader.
            */}
        </div>
    )
}

const AboutPage = () => {
    const [showQR, setShowQR] = useState(false);

    return (
        <div className="min-h-screen bg-black text-white px-6 pt-32 pb-20">
            <div className="container mx-auto">
                {/* Header */}
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl sm:text-5xl md:text-7xl font-bold mb-16 text-center"
                >
                    About <span className="text-orange-500">Me.</span>
                </motion.h1>

                <div className="flex flex-col md:flex-row gap-16 items-start">

                    {/* Left: Image with Pixel Effect (Simulated) */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                        className="w-full md:w-1/2 relative"
                    >
                        <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden group">
                            <img src={userImage} alt="Abhinivesh" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />

                            {/* Overlay Text */}
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                        </div>
                    </motion.div>

                    {/* Right: Content */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="w-full md:w-1/2 space-y-8 text-lg text-gray-300 leading-relaxed"
                    >
                        <p>
                            I'm a passionate developer who believes in the power of beautiful, functional design.
                            My work combines technical expertise with artistic vision to create digital experiences
                            that are both stunning and user-friendly.
                        </p>
                        <p>
                            With a background in both development and design, I bring a unique perspective to every project,
                            ensuring that form and function work in perfect harmony.
                        </p>

                        {/* Social Links */}
                        <div className="flex flex-col gap-4 py-8">
                            <h3 className="text-white font-bold text-xl mb-2">Connect</h3>
                            <div className="flex gap-4 flex-wrap">
                                {[
                                    { name: 'GitHub', url: 'https://github.com/ABHISA888' },
                                    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/abhinivesh-s-888894sa/' },
                                    { name: 'LeetCode', url: 'https://leetcode.com/u/Abhisa8888/' },
                                    { name: 'Instagram', url: 'https://www.instagram.com/abhisa8888/' }
                                ].map(link => (
                                    <a key={link.name} href={link.url} target="_blank" rel="noreferrer"
                                        className="px-6 py-2 border border-white/20 rounded-full hover:bg-white hover:text-black transition-all">
                                        {link.name}
                                    </a>
                                ))}
                            </div>
                        </div>

                        {/* Actions: Resume & QR */}
                        <div className="flex flex-col md:flex-row gap-6 items-center">
                            {/* Resume Button */}
                            <a href={resumePdf} download="Abhinivesh_Resume.pdf" className="px-8 py-4 bg-orange-500 text-white font-bold rounded-full hover:bg-orange-600 transition-colors shadow-lg hover:shadow-orange-500/20">
                                Download Resume
                            </a>

                            {/* QR Code Pixel Reveal */}
                            <div
                                className="relative w-32 h-32 cursor-pointer group"
                                onMouseEnter={() => setShowQR(true)}
                                onMouseLeave={() => setShowQR(false)}
                            >
                                <div className="absolute inset-0 bg-neutral-800 rounded-xl flex items-center justify-center text-center overflow-hidden border border-white/10">
                                    {/* Front State: "Scan Me" */}
                                    <motion.div
                                        animate={{ opacity: showQR ? 0 : 1, scale: showQR ? 1.5 : 1 }}
                                        className="absolute inset-0 flex items-center justify-center bg-neutral-900 z-20"
                                    >
                                        <span className="font-bold text-xs tracking-widest uppercase text-orange-500">Scan Me</span>
                                    </motion.div>

                                    {/* Back State: QR Image */}
                                    <motion.div
                                        animate={{ opacity: showQR ? 1 : 0 }}
                                        className="absolute inset-0 bg-white p-2 z-10"
                                    >
                                        <img src={qrImage} alt="QR Code" className="w-full h-full object-contain" />
                                    </motion.div>
                                </div>
                            </div>
                        </div>

                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default AboutPage;
