import React, { useState, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { FaPaperPlane, FaGithub, FaLinkedin, FaInstagram, FaEnvelope, FaMapMarkerAlt, FaPhone } from "react-icons/fa";
import { SiLeetcode } from "react-icons/si";

const Contact = () => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        message: "",
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const containerRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start end", "end start"],
    });

    const y1 = useTransform(scrollYProgress, [0, 1], [0, -200]);
    const y2 = useTransform(scrollYProgress, [0, 1], [0, 200]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            setSubmitted(true);
            setFormData({ name: "", email: "", message: "" });
            setTimeout(() => setSubmitted(false), 5000);
        }, 2000);
    };

    return (
        <section
            id="contact"
            ref={containerRef}
            className="relative py-32 bg-black overflow-hidden px-6"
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

            {/* Floating Particles */}
            {[...Array(15)].map((_, i) => (
                <motion.div
                    key={i}
                    initial={{
                        opacity: Math.random() * 0.5 + 0.2,
                        x: Math.random() * 100 + "%",
                        y: Math.random() * 100 + "%"
                    }}
                    animate={{
                        y: ["-20px", "20px"],
                        x: ["-10px", "10px"],
                    }}
                    transition={{
                        duration: Math.random() * 3 + 2,
                        repeat: Infinity,
                        repeatType: "reverse",
                        ease: "easeInOut"
                    }}
                    className="absolute w-1 h-1 bg-white rounded-full z-0 hidden md:block"
                />
            ))}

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
                        LET'S <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">CONNECT</span>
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
                            <h3 className="text-3xl font-bold text-white mb-2">Get in Touch</h3>
                            <p className="text-lg text-gray-400 max-w-md">
                                Whether you have a question or just want to say hi, I'll try my best to get back to you!
                            </p>
                        </motion.div>

                        <div className="grid grid-cols-1 gap-6">
                            <ContactInfoCard
                                icon={FaEnvelope}
                                label="Email"
                                value="abhiniveshs8888@gmail.com"
                                color="orange"
                                delay={0.1}
                            />
                            <ContactInfoCard
                                icon={FaPhone}
                                label="Phone"
                                value="+91 74834 85664"
                                color="purple"
                                delay={0.2}
                            />
                            <ContactInfoCard
                                icon={FaMapMarkerAlt}
                                label="Location"
                                value="Karnataka, India"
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
                                        className={`w-14 h-14 bg-neutral-900 border border-white/5 rounded-2xl flex items-center justify-center text-2xl text-white transition-all duration-300 ${social.color}`}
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
                        <div className="bg-neutral-900/40 backdrop-blur-2xl p-8 md:p-12 rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden group">
                            {/* Form Glow */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl group-hover:bg-orange-500/20 transition-colors duration-500" />

                            <form onSubmit={handleSubmit} className="relative z-10 space-y-8">
                                <div className="relative group/input">
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        className="w-full bg-transparent border-b-2 border-white/10 py-3 text-white outline-none focus:border-orange-500 transition-all peer placeholder-transparent"
                                        placeholder="Name"
                                        id="name"
                                    />
                                    <label
                                        htmlFor="name"
                                        className="absolute left-0 top-3 text-gray-500 transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-orange-500 peer-[:not(:placeholder-shown)]:-top-4 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-orange-500 pointer-events-none"
                                    >
                                        Your Name
                                    </label>
                                </div>

                                <div className="relative group/input">
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        className="w-full bg-transparent border-b-2 border-white/10 py-3 text-white outline-none focus:border-orange-500 transition-all peer placeholder-transparent"
                                        placeholder="Email"
                                        id="email"
                                    />
                                    <label
                                        htmlFor="email"
                                        className="absolute left-0 top-3 text-gray-500 transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-orange-500 peer-[:not(:placeholder-shown)]:-top-4 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-orange-500 pointer-events-none"
                                    >
                                        Your Email
                                    </label>
                                </div>

                                <div className="relative group/input">
                                    <textarea
                                        name="message"
                                        value={formData.message}
                                        onChange={handleChange}
                                        required
                                        rows="4"
                                        className="w-full bg-transparent border-b-2 border-white/10 py-3 text-white outline-none focus:border-orange-500 transition-all peer placeholder-transparent resize-none"
                                        placeholder="Message"
                                        id="message"
                                    />
                                    <label
                                        htmlFor="message"
                                        className="absolute left-0 top-3 text-gray-500 transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-orange-500 peer-[:not(:placeholder-shown)]:-top-4 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-orange-500 pointer-events-none"
                                    >
                                        Your Message
                                    </label>
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    disabled={isSubmitting}
                                    className={`w-full py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all relative overflow-hidden group/btn ${submitted
                                        ? "bg-green-500 text-white"
                                        : "bg-white text-black hover:bg-orange-500 hover:text-white"
                                        }`}
                                >
                                    {isSubmitting ? (
                                        <div className="w-6 h-6 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                                    ) : submitted ? (
                                        "Message Sent!"
                                    ) : (
                                        <>
                                            Send Message
                                            <motion.div
                                                animate={{ x: [0, 5, 0] }}
                                                transition={{ duration: 1.5, repeat: Infinity }}
                                            >
                                                <FaPaperPlane className="text-sm" />
                                            </motion.div>
                                        </>
                                    )}
                                </motion.button>
                            </form>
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
            className="flex items-center gap-6 p-6 rounded-3xl bg-neutral-900/40 border border-white/5 hover:border-white/10 transition-all cursor-default group"
        >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl transition-all duration-300 ${color === 'orange' ? 'bg-orange-500/10 text-orange-500 group-hover:bg-orange-500 group-hover:text-white' :
                color === 'purple' ? 'bg-purple-500/10 text-purple-500 group-hover:bg-purple-500 group-hover:text-white' :
                    'bg-blue-500/10 text-blue-500 group-hover:bg-blue-500 group-hover:text-white'
                }`}>
                <Icon />
            </div>
            <div>
                <p className="text-xs text-gray-500 uppercase tracking-[0.2em] mb-1 font-bold">{label}</p>
                <p className="text-xl font-medium text-white">{value}</p>
            </div>
        </motion.div>
    );
}

export default Contact;
