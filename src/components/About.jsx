import React from "react";
import { motion } from "framer-motion";
import userImage from "../assets/Gemini_Generated_Image_b117rbb117rbb117.png"; // Using the user's specific asset

const About = () => {
    return (
        <section className="relative py-24 bg-neutral-900 text-white overflow-hidden">

            {/* Background Texture Overlay */}
            <div
                className="absolute inset-0 opacity-100 pointer-events-none mix-blend-overlay"
                style={{
                    backgroundImage: `url('/17-fractal-glass-texture-light-gradients.jpg')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                }}
            />

            <div className="container mx-auto px-6 relative z-10">
                <div className="flex flex-col md:flex-row items-center gap-16">

                    {/* Left: Image Card */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="w-full md:w-1/2"
                    >
                        <div className="relative group">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-500 rounded-3xl blur-2xl opacity-30 group-hover:opacity-50 transition-opacity duration-500" />
                            <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                                <img src={userImage} alt="Profile" className="w-full h-auto object-cover" />

                                {/* QR Code Overlay (Simulated) */}
                                <div className="absolute bottom-4 right-4 bg-white p-2 rounded-lg shadow-lg">
                                    {/* Placeholder for QR - utilizing a simple div visualization or an actual QR image if available. 
                        For now, a simple text block representing a QR. */}
                                    <div className="w-24 h-24 bg-black flex items-center justify-center text-xs text-center text-white p-1">
                                        SCAN TO <br /> CONNECT
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Right: Content */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="w-full md:w-1/2 space-y-8"
                    >
                        <h2 className="text-5xl font-bold leading-tight">
                            More Than Just <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Code.</span>
                        </h2>

                        <p className="text-gray-300 text-lg leading-relaxed">
                            I'm a passionate developer who believes in the power of interactive design.
                            My journey started with a curiosity for how things work on the web, and has
                            evolved into a career building immersive digital experiences.
                            <br /><br />
                            When I'm NOT coding, you'll find me at hackathons, exploring new AI tools,
                            or gaming. I'm always open to discussing new projects and ideas.
                        </p>

                        <div className="flex flex-wrap gap-4 pt-4">
                            <button className="px-8 py-4 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                                Download Resume
                            </button>
                            <button className="px-8 py-4 border border-white/20 bg-white/5 backdrop-blur-sm rounded-full hover:bg-white/10 transition-colors">
                                Contact Me
                            </button>
                        </div>
                    </motion.div>

                </div>
            </div>
        </section>
    );
};

export default About;
