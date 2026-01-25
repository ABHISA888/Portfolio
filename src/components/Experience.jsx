import React from "react";
import Lanyard from "./Lanyard";
import Stack from "./Stack";
import { Link as RouterLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
    FaSchool,
    FaUniversity,
    FaLaptopCode,
    FaMicrophone,
    FaMusic,
    FaRocket,
    FaMicrosoft,
    FaGoogle,
    FaGithub,
    FaLightbulb,
    FaCode
} from "react-icons/fa";

// Importing the actual certificates
import cert1 from "../assets/hackathon certificates/Abhinivesh S azure certificate_page-0001.jpg";
import cert2 from "../assets/hackathon certificates/GDG hackathon.png";
import cert3 from "../assets/hackathon certificates/Hack the Horizon 2.0 VIT.jpg";
import cert4 from "../assets/hackathon certificates/Kalvium lab hackathon.png";
import cert5 from "../assets/hackathon certificates/Pinnacle hackthon certificate.png";
import cert6 from "../assets/hackathon certificates/Recurzive V2.0.jpg";

const certificates = [cert1, cert2, cert3, cert4, cert5, cert6];

// Tech Events Images
import tech1 from "../assets/Tech events/DEVfest.jpg";
import tech2 from "../assets/Tech events/GDG.jpeg";
import tech3 from "../assets/Tech events/FOSS event.jpeg";
import tech4 from "../assets/Tech events/BIT coding camp.jpg";
import tech5 from "../assets/Tech events/VIT.png";

// College Festivals Images
import fest1 from "../assets/College Festivals/Diwali.jpeg";
import fest2 from "../assets/College Festivals/fest.jpeg";
import fest3 from "../assets/College Festivals/pongal fest.jpeg";
import fest4 from "../assets/College Festivals/us.jpg";
import fest5 from "../assets/College Festivals/S76BLACK.jpeg";

// School Images
import school1 from "../assets/School/boygp.jpg";
import school2 from "../assets/School/gp.jpg";
import school3 from "../assets/School/teamgp.jpg";

const techEvents = [tech1, tech2, tech3, tech4, tech5];
const collegeFestivals = [fest1, fest2, fest3, fest4, fest5];
const schoolImages = [school1, school2, school3];

// Placeholder items for sections without images yet
const createPlaceholders = (title, count = 3) =>
    Array(count).fill(null).map((_, i) => (
        <div key={i} className="flex items-center justify-center w-full h-full bg-neutral-900 border border-neutral-700 p-4 text-center">
            <span className="text-gray-500 font-mono text-xs">{title} Photo {i + 1}<br />(Coming Soon)</span>
        </div>
    ));

const TimelineItem = ({ children, icon: Icon, isLast = false }) => {
    return (
        <div className={`grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-8 lg:gap-12 relative ${isLast ? '' : 'pb-24 lg:pb-32'}`}>
            {/* Note: The continuous line is now handled by the parent container */}

            {/* Center: Icon Marker */}
            <div className="hidden lg:flex flex-col items-center absolute left-1/2 top-0 -translate-x-1/2 z-10">
                <div className="w-12 h-12 rounded-full bg-neutral-900 border-2 border-orange-500 flex items-center justify-center text-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.4)]">
                    <Icon size={20} />
                </div>
            </div>

            {/* Mobile Icon Marker (visible only on small screens) */}
            <div className="lg:hidden flex justify-center mb-4">
                <div className="w-12 h-12 rounded-full bg-neutral-900 border-2 border-orange-500 flex items-center justify-center text-orange-500">
                    <Icon size={20} />
                </div>
            </div>

            {children}
        </div>
    );
};

const Experience = () => {
    return (
        <section className="relative py-24 bg-black text-white overflow-hidden min-h-screen">
            <div className="container mx-auto px-6">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-6xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-yellow-200"
                >
                    Journey & Achievements
                </motion.h2>

                <div className="flex justify-center mb-24">
                    <RouterLink to="/about" className="text-gray-400 hover:text-white border-b border-gray-600 hover:border-white transition-colors pb-1">
                        View Detailed Resume in About Page →
                    </RouterLink>
                </div>

                <div className="relative">
                    {/* Continuous Vertical Line for Desktop */}
                    <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-neutral-800 -translate-x-1/2" />

                    {/* 1. High School */}
                    <TimelineItem icon={FaSchool}>
                        {/* Left: Text */}
                        <div className="order-2 lg:order-1 flex flex-col items-start lg:items-end text-left lg:text-right space-y-4 pt-4">
                            <span className="text-orange-400 font-mono text-lg">2022 - 2024</span>
                            <h3 className="text-2xl lg:text-3xl font-bold">High School Education</h3>
                            <p className="text-gray-300 max-w-md">
                                Completed my higher secondary education with a major in Computer Science.
                                Built a strong foundation in <span className="text-yellow-300">C++</span> and <span className="text-yellow-300">Python</span>,
                                sparking my passion for software development.
                            </p>
                            <div className="flex gap-2 justify-start lg:justify-end">
                                <span className="px-3 py-1 bg-neutral-900 border border-neutral-800 rounded-full text-xs text-gray-400">CS Major</span>
                                <span className="px-3 py-1 bg-neutral-900 border border-neutral-800 rounded-full text-xs text-gray-400">Foundation</span>
                            </div>
                        </div>

                        {/* Middle Spacer for Desktop Grid (icon handles visually) */}
                        <div className="order-1 lg:order-2 hidden lg:block" />

                        {/* Right: Stack (Photos) */}
                        <div className="order-3 flex justify-center lg:justify-start">
                            <div className="relative transform scale-75 sm:scale-90 md:scale-100 origin-center lg:origin-top-left">
                                <div style={{ width: 300, height: 220 }} className="relative">
                                    <Stack
                                        randomRotation={true}
                                        sensitivity={180}
                                        sendToBackOnClick={true}
                                        cardDimensions={{ width: 300, height: 220 }}
                                        cards={schoolImages.map((src, i) => (
                                            <div key={i} className="relative w-full h-full bg-white p-2 shadow-lg">
                                                <img
                                                    src={src}
                                                    alt={`High School ${i + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        ))}
                                    />
                                </div>
                            </div>
                        </div>
                    </TimelineItem>

                    {/* 2. College */}
                    <TimelineItem icon={FaUniversity}>
                        {/* Left: Lanyard */}
                        <div className="order-3 lg:order-1 flex justify-center lg:justify-end w-full">
                            <div className="w-full max-w-[300px] sm:max-w-[400px] lg:max-w-[500px] aspect-square relative pointer-events-none z-20 overflow-visible lg:mr-[-100px]">
                                <div className="absolute inset-0 pointer-events-auto scale-[0.6] sm:scale-75 origin-top lg:scale-100 lg:origin-top-right">
                                    <Lanyard />
                                </div>
                            </div>
                        </div>

                        {/* Middle Spacer */}
                        <div className="order-1 lg:order-2 hidden lg:block" />

                        {/* Right: Text */}
                        <div className="order-2 lg:order-3 flex flex-col items-start space-y-4 pt-4">
                            <span className="text-orange-400 font-mono text-lg">Present</span>
                            <h3 className="text-2xl lg:text-3xl font-bold">Kalvium x University of Mysore</h3>
                            <p className="text-gray-300 max-w-md">
                                Currently pursuing my degree. Engaging in a work-integrated learning program that emphasizes
                                real-world application, modern tech stacks, and professional development.
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <span className="px-3 py-1 bg-neutral-900 border border-neutral-800 rounded-full text-xs text-gray-400">Work Integrated</span>
                                <span className="px-3 py-1 bg-neutral-900 border border-neutral-800 rounded-full text-xs text-gray-400">Full Stack</span>
                            </div>
                        </div>
                    </TimelineItem>

                    {/* 3. Hackathons */}
                    <TimelineItem icon={FaLaptopCode}>
                        {/* Left: Description */}
                        <div className="order-2 lg:order-1 flex flex-col items-start lg:items-end text-left lg:text-right pt-4">
                            <span className="text-orange-400 font-mono text-lg mb-2">Hackathon Journey</span>
                            <h3 className="text-2xl lg:text-3xl font-bold mb-6">Building & Shipping</h3>

                            <div className="space-y-6 max-w-lg">
                                {[
                                    { title: "Azure", desc: "Gained huge learning experience in LLMs and bot automation.", icon: FaMicrosoft, color: "text-blue-400" },
                                    { title: "GDG Hackathon", desc: "My first hackathon. Built a 'Skill Swap' static website using HTML, CSS, JS.", icon: FaGoogle, color: "text-red-500" },
                                    { title: "Hack the Horizon 2.0 VIT", desc: "Best problem-solving hackathon where we gave birth to 'Openhub AI'.", icon: FaLightbulb, color: "text-yellow-400" },
                                    { title: "Kalvium Lab Hackathon", desc: "Built a tailored learning path extension.", icon: FaCode, color: "text-green-400" },
                                    { title: "Pinnacle Hackathon", desc: "Cracked 'Gitgeine' - a fantastic idea.", icon: FaGithub, color: "text-white" },
                                    { title: "Recurzive V2.0", desc: "Gained massive experience with tech stacks and major developments.", icon: FaRocket, color: "text-purple-400" }
                                ].map((item, idx) => (
                                    <div key={idx} className="flex flex-col lg:flex-row items-start lg:items-center gap-4 lg:text-right">
                                        <div className="flex-1 order-2 lg:order-1">
                                            <h4 className={`font-bold text-lg ${item.color}`}>{item.title}</h4>
                                            <p className="text-gray-400 text-sm mt-1">{item.desc}</p>
                                        </div>
                                        <div className="order-1 lg:order-2 p-3 bg-neutral-900 rounded-full border border-neutral-800">
                                            <item.icon size={16} className={item.color} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Middle Spacer */}
                        <div className="order-1 lg:order-2 hidden lg:block" />

                        {/* Right: Stack (Certificates) */}
                        <div className="order-3 flex justify-center lg:justify-start pt-8 lg:pt-0">
                            <div className="flex flex-col items-center transform scale-75 sm:scale-90 md:scale-100 origin-center lg:origin-top-left">
                                <div style={{ width: 300, height: 220 }}>
                                    <Stack
                                        randomRotation={true}
                                        sensitivity={180}
                                        sendToBackOnClick={true}
                                        cardDimensions={{ width: 300, height: 220 }}
                                        cards={certificates.map((src, i) => (
                                            <div key={i} className="relative w-full h-full bg-white p-2 shadow-lg">
                                                <img
                                                    src={src}
                                                    alt={`Certificate ${i + 1}`}
                                                    className="w-full h-full object-contain"
                                                />
                                            </div>
                                        ))}
                                    />
                                </div>
                                <p className="text-gray-500 text-sm mt-6 italic text-center max-w-[200px]">
                                    Click card to cycle through certificates
                                </p>
                            </div>
                        </div>
                    </TimelineItem>

                    {/* 4. Tech Events */}
                    <TimelineItem icon={FaMicrophone}>
                        {/* Left: Description */}
                        <div className="order-2 lg:order-1 flex flex-col items-start lg:items-end text-left lg:text-right space-y-4 pt-4">
                            <h3 className="text-2xl lg:text-3xl font-bold">Tech Events</h3>
                            <p className="text-gray-300 max-w-md">
                                Active participant in various tech meetups and conferences.
                                Networking with industry leaders and staying updated with the latest trends.
                            </p>

                        </div>

                        {/* Middle Spacer */}
                        <div className="order-1 lg:order-2 hidden lg:block" />

                        {/* Right: Stack Placeholder */}
                        <div className="order-3 flex justify-center lg:justify-start">
                            <div className="relative transform scale-75 sm:scale-90 md:scale-100 origin-center lg:origin-top-left">
                                <div style={{ width: 300, height: 220 }}>
                                    <Stack
                                        randomRotation={true}
                                        sensitivity={180}
                                        sendToBackOnClick={true}
                                        cardDimensions={{ width: 300, height: 220 }}
                                        cards={techEvents.map((src, i) => (
                                            <div key={i} className="relative w-full h-full bg-white p-2 shadow-lg">
                                                <img
                                                    src={src}
                                                    alt={`Tech Event ${i + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        ))}
                                    />
                                </div>
                            </div>
                        </div>
                    </TimelineItem>

                    {/* 5. College Festival */}
                    <TimelineItem icon={FaMusic}>
                        {/* Left: Description */}
                        <div className="order-2 lg:order-1 flex flex-col items-start lg:items-end text-left lg:text-right space-y-4 pt-4">
                            <h3 className="text-2xl lg:text-3xl font-bold">College Festivals</h3>
                            <p className="text-gray-300 max-w-md">
                                Celebrating culture and innovation.
                                Organizing and participating in college fests to build community and have fun.
                            </p>

                        </div>

                        {/* Middle Spacer */}
                        <div className="order-1 lg:order-2 hidden lg:block" />

                        {/* Right: Stack Placeholder */}
                        <div className="order-3 flex justify-center lg:justify-start">
                            <div className="relative transform scale-75 sm:scale-90 md:scale-100 origin-center lg:origin-top-left">
                                <div style={{ width: 300, height: 220 }}>
                                    <Stack
                                        randomRotation={true}
                                        sensitivity={180}
                                        sendToBackOnClick={true}
                                        cardDimensions={{ width: 300, height: 220 }}
                                        cards={collegeFestivals.map((src, i) => (
                                            <div key={i} className="relative w-full h-full bg-white p-2 shadow-lg">
                                                <img
                                                    src={src}
                                                    alt={`College Fest ${i + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        ))}
                                    />
                                </div>
                            </div>
                        </div>
                    </TimelineItem>

                    {/* 6. Startup */}
                    <TimelineItem icon={FaRocket} isLast={true}>
                        {/* Left: Empty */}
                        <div className="order-2 lg:order-1 hidden lg:block" />

                        {/* Middle Spacer */}
                        <div className="order-1 lg:order-2 hidden lg:block" />

                        {/* Right: Content */}
                        <div className="order-3 flex flex-col items-start pt-4 z-10">
                            <span className="text-purple-400 font-bold tracking-widest text-sm uppercase mb-2">The Next Chapter</span>
                            <h3 className="text-3xl lg:text-4xl font-bold text-white mb-2">Startup Launching</h3>
                            <p className="text-gray-400">Collaborating with peers to build something impactful.</p>
                        </div>
                    </TimelineItem>

                </div>
            </div>
        </section>
    );
};

export default Experience;


