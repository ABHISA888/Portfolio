'use client';
import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { FaPaperPlane, FaGithub, FaLinkedin, FaInstagram, FaEnvelope, FaMapMarkerAlt, FaPhone } from "react-icons/fa";
import { SiLeetcode } from "react-icons/si";

const CONTACT_EMAIL = "abhisa8888@gmail.com";

const Contact = () => {
    const containerRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start end", "end start"],
    });

    const y1 = useTransform(scrollYProgress, [0, 1], [0, -200]);
    const y2 = useTransform(scrollYProgress, [0, 1], [0, 200]);

    return (
        <section
            id="contact"
            ref={containerRef}
            className="relative py-32 bg-neutral-50 dark:bg-black overflow-hidden px-6 transition-colors duration-300"
        >
            {/* Dynamic Background Elements */}
            <div className="absolute inset-0 pointer-events-none opacity-50">
                <motion.div
                    style={{ y: y1 }}
                    className="absolute top-1/4 -left-20 w-[500px] h-[500px] bg-orange-600/20 rounded-full blur-[120px]"
                />
                <motion.div
                    style={{ y: y2 }}
                    className="absolute bottom-1/4 -right-20 w-[400px] h-[400px] bg-purple-600/20 rounded-full blur-[120px]"
                />
            </div>

            {/* Floating Particles Removed for cleaner look */}

            <div className="container mx-auto max-w-6xl relative z-10">
                <div className="flex flex-col items-center mb-20">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="px-4 py-1 rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-500 text-xs font-bold tracking-widest uppercase mb-6"
                    >
                        Available for freelance
                    </motion.div>
                    <motion.h2
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-6xl md:text-8xl font-black mb-6 tracking-tighter text-center"
                    >
                        LET&apos;S <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">CONNECT</span>
                    </motion.h2>
                    <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: "100px" }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="h-1 bg-orange-500 rounded-full mb-8"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
                    {/* Contact Information */}
                    <div className="space-y-10">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8 }}
                            className="space-y-6"
                        >
                            <h3 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2 transition-colors duration-300">Get in Touch</h3>
                            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-md transition-colors duration-300">
                                Whether you have a question or just want to say hi, I&apos;ll try my best to get back to you!
                            </p>
                        </motion.div>

                        <div className="grid grid-cols-1 gap-6">
                            <ContactInfoCard
                                icon={FaEnvelope}
                                label="Email"
                                value={CONTACT_EMAIL}
                                color="orange"
                                delay={0.1}
                            />
                            <ContactInfoCard
                                icon={FaPhone}
                                label="Phone"
                                value="+91 63807 88243"
                                color="purple"
                                delay={0.2}
                            />
                            <ContactInfoCard
                                icon={FaMapMarkerAlt}
                                label="Location"
                                value="Coimbatore, Tamilnadu , India"
                                color="blue"
                                delay={0.3}
                            />
                        </div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="pt-6"
                        >
                            <h4 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-6">Social Profiles</h4>
                            <div className="flex gap-4 flex-wrap">
                                {[
                                    { icon: FaGithub, link: "https://github.com/ABHISA888", color: "hover:bg-neutral-800" },
                                    { icon: FaLinkedin, link: "https://www.linkedin.com/in/abhinivesh-s-888894sa/", color: "hover:bg-blue-600/20 hover:text-blue-400" },
                                    { icon: SiLeetcode, link: "https://leetcode.com/u/Abhisa8888/", color: "hover:bg-yellow-600/20 hover:text-yellow-500" },
                                    { icon: FaInstagram, link: "https://www.instagram.com/abhisa8888/", color: "hover:bg-pink-600/20 hover:text-pink-400" },
                                ].map((social, index) => (
                                    <motion.a
                                        key={index}
                                        href={social.link}
                                        target="_blank"
                                        rel="noreferrer"
                                        whileHover={{ scale: 1.1, y: -5 }}
                                        whileTap={{ scale: 0.9 }}
                                        className={`w-14 h-14 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-white/5 rounded-2xl flex items-center justify-center text-2xl text-neutral-900 dark:text-white transition-all duration-300 cursor-pointer shadow-sm dark:shadow-none hover:shadow-md ${social.color}`}
                                    >
                                        <social.icon />
                                    </motion.a>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    {/* Contact Form */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="flex flex-col h-full"
                    >
                        <div className="bg-white/40 dark:bg-neutral-900/40 backdrop-blur-2xl p-8 md:p-12 rounded-[2.5rem] border border-neutral-200 dark:border-white/10 shadow-2xl relative overflow-hidden group transition-colors duration-300">
                            {/* Form Glow */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl group-hover:bg-orange-500/20 transition-colors duration-500" />

                            <div className="relative z-10 space-y-4">
                                <h3 className="text-2xl font-bold text-neutral-900 dark:text-white">Send an email</h3>
                                <p className="text-neutral-700 dark:text-neutral-300">
                                    Open your email app to write and send a message. If nothing opens,
                                    copy this address into your inbox:
                                </p>
                                <p className="break-words font-medium text-neutral-900 dark:text-white">{CONTACT_EMAIL}</p>
                                <motion.a
                                    href={`mailto:${CONTACT_EMAIL}`}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full min-h-[44px] px-4 py-4 rounded-2xl font-bold text-center flex items-center justify-center gap-3 bg-neutral-900 dark:bg-white text-white dark:text-black hover:bg-orange-600 hover:text-white dark:hover:bg-orange-600 dark:hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
                                >
                                    Open email app
                                    <FaPaperPlane className="text-sm" aria-hidden="true" />
                                </motion.a>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

const ContactInfoCard = ({ icon: Icon, label, value, color, delay }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay }}
            whileHover={{ x: 10 }}
            className="flex items-center gap-6 p-6 rounded-3xl bg-white/40 dark:bg-neutral-900/40 border border-neutral-200 dark:border-white/5 hover:border-orange-500/30 dark:hover:border-white/10 transition-all cursor-default group shadow-sm dark:shadow-none"
        >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl transition-all duration-300 ${color === 'orange' ? 'bg-orange-500/10 text-orange-500 group-hover:bg-orange-500 group-hover:text-white' :
                color === 'purple' ? 'bg-purple-500/10 text-purple-500 group-hover:bg-purple-500 group-hover:text-white' :
                    'bg-blue-500/10 text-blue-500 group-hover:bg-blue-500 group-hover:text-white'
                }`}>
                <Icon />
            </div>
            <div>
                <p className="text-xs text-gray-500 uppercase tracking-[0.2em] mb-1 font-bold">{label}</p>
                <p className="text-xl font-medium text-neutral-900 dark:text-white transition-colors duration-300">{value}</p>
            </div>
        </motion.div>
    );
}

export default Contact;
