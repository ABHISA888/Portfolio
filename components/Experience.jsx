'use client';
import React, { useRef, useSyncExternalStore } from "react";
import { motion, useTransform, useScroll, useSpring, useMotionValueEvent } from "framer-motion";
import { useSound } from "../context/SoundContext";
import Lanyard from "./Lanyard";
import Stack from "./Stack";
import { Link as RouterLink } from "react-router-dom";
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

// --- ASSETS ---
// Certificates
const cert1 = "/assets/hackathon certificates/Abhinivesh S azure certificate_page-0001.jpg";
const cert2 = "/assets/hackathon certificates/GDG hackathon.png";
const cert3 = "/assets/hackathon certificates/Hack the Horizon 2.0 VIT.jpg";
const cert4 = "/assets/hackathon certificates/Kalvium lab hackathon.png";
const cert5 = "/assets/hackathon certificates/Pinnacle hackthon certificate.png";
const cert6 = "/assets/hackathon certificates/Recurzive V2.0.jpg";
const certificates = [cert1, cert2, cert3, cert4, cert5, cert6];

// Tech Events
const tech1 = "/assets/Tech events/DEVfest.jpg";
const tech2 = "/assets/Tech events/GDG.jpeg";
const tech3 = "/assets/Tech events/FOSS event.jpeg";
const tech4 = "/assets/Tech events/BIT coding camp.jpg";
const tech5 = "/assets/Tech events/VIT.png";
const techEvents = [tech1, tech2, tech3, tech4, tech5];

// College Festivals
const fest1 = "/assets/College Festivals/Diwali.jpeg";
const fest2 = "/assets/College Festivals/fest.jpeg";
const fest3 = "/assets/College Festivals/pongal fest.jpeg";
const fest4 = "/assets/College Festivals/us.jpg";
const fest5 = "/assets/College Festivals/S76BLACK.jpeg";
const collegeFestivals = [fest1, fest2, fest3, fest4, fest5];

// School
const school1 = "/assets/School/boygp.jpg";
const school2 = "/assets/School/gp.jpg";
const school3 = "/assets/School/teamgp.jpg";
const schoolImages = [school1, school2, school3];

// --- COMPONENTS ---

const MarqueeBackground = () => (
    <div className="absolute top-1/2 left-0 -translate-y-1/2 w-full overflow-hidden opacity-5 pointer-events-none select-none z-0">
        <motion.div
            className="flex whitespace-nowrap"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
        >
            {[...Array(4)].map((_, i) => (
                <span key={i} className="text-[25vw] font-black leading-none text-neutral-900 dark:text-white mr-10 transition-colors duration-300">
                    EXPERIENCE • JOURNEY • MILESTONES •
                </span>
            ))}
        </motion.div>
    </div>
);

function subscribeMedia(query) {
    return (cb) => {
        if (typeof window === "undefined") return () => {};
        const mq = window.matchMedia(query);
        mq.addEventListener("change", cb);
        return () => mq.removeEventListener("change", cb);
    };
}
function useMediaQuery(query, serverFallback = false) {
    return useSyncExternalStore(
        subscribeMedia(query),
        () => (typeof window !== "undefined" ? window.matchMedia(query).matches : serverFallback),
        () => serverFallback
    );
}

// 1. Book Flip Container (Desktop >= 1024px)
const HorizontalScrollCarousel = () => {
    const targetRef = useRef(null);
    const { playSound } = useSound();
    const lastActiveCard = useRef(-1);

    const { scrollYProgress } = useScroll({
        target: targetRef,
        offset: ["start start", "end end"]
    });

    const totalCards = 7; // Header + 6 cards

    // Sound logic
    useMotionValueEvent(scrollYProgress, "change", (latest) => {
        const activeIndex = Math.floor(latest * totalCards);
        if (activeIndex !== lastActiveCard.current && activeIndex < totalCards) {
            playSound('/assets/mixkit-big-paper-page-turn-1105.wav', 0.2);
            lastActiveCard.current = activeIndex;
        }
    });

    const cards = [
        { id: 'header', Component: HeaderCard },
        { id: 'hs', Component: Card_HighSchool },
        { id: 'college', Component: Card_College },
        { id: 'hack', Component: Card_Hackathons },
        { id: 'tech', Component: Card_TechEvents },
        { id: 'fest', Component: Card_Festivals },
        { id: 'start', Component: Card_Startup },
    ];

    return (
        <section ref={targetRef} className="relative h-[500vh] bg-neutral-50 dark:bg-black transition-colors duration-300">
            <div className="sticky top-0 h-[100dvh] flex items-center justify-center overflow-hidden w-full perspective-[1500px] px-6">
                <MarqueeBackground />

                {/* Stack Container scaled cleanly for 1024px+ laptops and wide monitors */}
                <div className="relative w-full max-w-[min(92vw,940px)] h-[min(78dvh,680px)] flex items-center justify-center">
                    {cards.map((Item, i) => {
                        // Reverse index for z-index so first item is on top
                        const zIndex = cards.length - i;
                        return (
                            <BookCard
                                key={Item.id}
                                progress={scrollYProgress}
                                index={i}
                                total={cards.length}
                                zIndex={zIndex}
                            >
                                <Item.Component />
                            </BookCard>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

const BookCard = ({ children, progress, index, total, zIndex }) => {
    // Range for this card to flip
    const step = 1 / total;
    const start = index * step;
    const end = start + step;

    // It stays flat (0) until start, then rotates to -110 (left) by end.
    // We add a small buffer so it doesn't disappear instantly.

    const rotateY = useTransform(progress, [start, end], [0, -110]);
    const x = useTransform(progress, [start, end], [0, -100]); // Slight slide left
    const opacity = useTransform(progress, [start, end - 0.1, end], [1, 1, 0]);

    // Only animate if we are partially past the start
    // But framer motion handles this via range clamping. 
    // However, cards that are "done" should be hidden or moved out.

    return (
        <motion.div
            style={{
                zIndex,
                rotateY,
                x,
                opacity,
                transformOrigin: "left center",
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backfaceVisibility: 'hidden' // Important for cleanliness
            }}
            initial={{ rotateY: 0 }}
            className="will-change-transform"
        >
            {/* Add a slight shadow that moves with rotation for depth */}
            {children}
        </motion.div>
    );
};

// Header Card Component Extraction
const HeaderCard = () => (
    <div className="w-full max-w-[min(86vw,700px)] h-[min(72dvh,640px)] flex flex-col justify-center px-6 xl:px-12 z-20">
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="bg-white/80 dark:bg-neutral-900/80 backdrop-blur-xl border border-neutral-200 dark:border-white/10 p-8 xl:p-12 rounded-[2.5rem] xl:rounded-[3rem] transition-colors duration-300 shadow-xl dark:shadow-none"
        >
            <h2 className="text-[clamp(3.25rem,6vw,6rem)] font-black text-neutral-900 dark:text-white mb-6 leading-none">
                MY<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">PATH</span>
            </h2>
            <p className="text-gray-600 dark:text-gray-300 text-base xl:text-lg mb-8 leading-relaxed max-w-lg">
                A curated timeline of where I&apos;ve been and what I&apos;ve built.
                <br />Scroll down to explore the gallery.
            </p>
            <RouterLink
                to="/about"
                className="min-h-[44px] inline-flex items-center px-8 py-3 bg-neutral-900 dark:bg-white text-white dark:text-black font-bold rounded-full hover:bg-orange-500 dark:hover:bg-orange-500 hover:text-white dark:hover:text-white transition-all"
            >
                View Full Resume
            </RouterLink>
        </motion.div>
    </div>
);

// 2. Vertical Stack Layout (Mobile & Tablet < 1024px)
const MobileTimeline = () => {
    const isNarrow = useMediaQuery("(max-width: 479px)", false);

    return (
        <section className="bg-neutral-50 dark:bg-black py-16 sm:py-20 px-4 sm:px-6 overflow-hidden transition-colors duration-300">
            <div className="mb-10 sm:mb-12 text-center max-w-xl mx-auto">
                <h2 className="text-[clamp(2.5rem,9vw,3.5rem)] font-black text-neutral-900 dark:text-white mb-4 leading-none">JOURNEY</h2>
                <div className="h-1 w-20 bg-orange-500 mx-auto rounded-full mb-5" />
                <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base mb-5">
                    A curated timeline of where I&apos;ve been and what I&apos;ve built.
                </p>
                <RouterLink
                    to="/about"
                    className="min-h-[44px] inline-flex items-center px-6 py-2.5 bg-neutral-900 dark:bg-white text-white dark:text-black text-sm font-bold rounded-full hover:bg-orange-500 hover:text-white transition-all"
                >
                    View Full Resume
                </RouterLink>
            </div>

            <div className="space-y-10 sm:space-y-14 max-w-2xl mx-auto">
                <MobileCardWrapper>
                    <Card_HighSchool mobile narrow={isNarrow} />
                </MobileCardWrapper>
                <MobileCardWrapper>
                    <Card_College mobile />
                </MobileCardWrapper>
                <MobileCardWrapper>
                    <Card_Hackathons mobile narrow={isNarrow} />
                </MobileCardWrapper>
                <MobileCardWrapper>
                    <Card_TechEvents mobile narrow={isNarrow} />
                </MobileCardWrapper>
                <MobileCardWrapper>
                    <Card_Festivals mobile narrow={isNarrow} />
                </MobileCardWrapper>
                <MobileCardWrapper>
                    <Card_Startup mobile />
                </MobileCardWrapper>
            </div>
        </section>
    )
}

const MobileCardWrapper = ({ children }) => (
    <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true, margin: "-50px" }}
    >
        {children}
    </motion.div>
)


// --- INDIVIDUAL CARDS (Responsive) ---

const CardBase = ({ title, subtitle, date, children, mobile }) => (
    <div className={`relative bg-white/60 dark:bg-neutral-900/60 backdrop-blur-2xl border border-neutral-200 dark:border-white/10 overflow-hidden flex flex-col shadow-2xl transition-colors duration-300
        ${mobile ? "w-full rounded-[1.75rem] p-5 sm:p-6" : "w-full max-w-[min(86vw,700px)] min-h-[480px] h-[min(72dvh,640px)] rounded-[2.5rem] xl:rounded-[3rem] p-8 xl:p-12 flex-shrink-0 hover:border-orange-500/30 transition-colors duration-500 group"}
    `}>
        {/* Decorative Gradient Blob */}
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-orange-500/10 rounded-full blur-[100px] pointer-events-none group-hover:bg-orange-500/20 transition-all duration-700" />

        <div className="flex flex-wrap justify-between items-start gap-3 mb-6 sm:mb-8 z-10 min-w-0">
            <div className="min-w-0">
                <div className="flex items-center gap-3 mb-2 sm:mb-3">
                    <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse shrink-0"></span>
                    <p className="text-orange-400 font-bold text-xs tracking-[0.2em] uppercase">{subtitle}</p>
                </div>
                <h3 className={`${mobile ? "text-2xl sm:text-3xl" : "text-4xl xl:text-5xl"} font-black text-neutral-900 dark:text-white leading-tight break-words`}>{title}</h3>
            </div>
            <span className="px-4 py-1.5 sm:px-5 sm:py-2 bg-neutral-100 dark:bg-white/5 rounded-full text-xs font-bold font-mono text-neutral-600 dark:text-gray-400 border border-neutral-200 dark:border-white/5 whitespace-nowrap backdrop-blur-sm transition-colors duration-300 shrink-0">
                {date}
            </span>
        </div>

        <div className="flex-grow relative z-10 flex flex-col min-w-0">
            {children}
        </div>
    </div>
);

const Card_HighSchool = ({ mobile, narrow }) => {
    const stackW = narrow ? 210 : 300;
    const stackH = narrow ? 158 : 225;
    return (
        <CardBase title="Foundation" subtitle="High School" date="2022 - 2024" mobile={mobile}>
            <p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg mb-6 sm:mb-8 leading-relaxed max-w-lg">
                Where it all started. Majored in Computer Science and mastered the fundamentals of <span className="text-neutral-900 dark:text-white font-bold">C++</span> and <span className="text-neutral-900 dark:text-white font-bold">Python</span>.
            </p>
            <div className="flex-grow w-full flex items-center justify-center bg-neutral-100 dark:bg-black/20 rounded-3xl border border-neutral-200 dark:border-white/5 p-3 sm:p-4 overflow-hidden transition-colors duration-300">
                <Stack
                    randomRotation={true}
                    cardDimensions={{ width: stackW, height: stackH }}
                    cards={schoolImages.map((src, i) => (
                        <div key={i} className="w-full h-full bg-white p-2 shadow-2xl">
                            <img src={src} className="w-full h-full object-cover" alt="School" />
                        </div>
                    ))}
                />
            </div>
        </CardBase>
    );
};

const Card_College = ({ mobile }) => {
    return (
        <CardBase title="University" subtitle="Kalvium x UoM" date="Present" mobile={mobile}>
            <p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg mb-6 sm:mb-8 leading-relaxed max-w-lg">
                A Work-Integrated Learning Program. Merging academic rigor with real-world product development.
            </p>
            <div className={`relative flex-grow w-full ${mobile ? 'min-h-[280px] sm:min-h-[340px]' : ''} flex items-center justify-center overflow-hidden rounded-3xl bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-white/5 transition-colors duration-300`}>
                <div className="absolute inset-0 pointer-events-none">
                    <div className="w-full h-full pointer-events-auto cursor-grab active:cursor-grabbing">
                        <Lanyard position={[0, 0, 20]} gravity={[0, -40, 0]} />
                    </div>
                </div>
            </div>
            <div className="gap-3 mt-5 sm:mt-6 flex flex-wrap">
                <Badge>Full Stack</Badge>
                <Badge>Work-Integrated</Badge>
            </div>
        </CardBase>
    );
};

const Card_Hackathons = ({ mobile, narrow }) => {
    const certW = narrow ? 200 : 260;
    const certH = narrow ? 132 : 172;
    return (
        <CardBase title="Hackathons" subtitle="Building & Shipping" date="Various" mobile={mobile}>
            <div className="flex flex-col h-full gap-5 sm:gap-6">
                <div className={`flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3 ${mobile ? 'max-h-[200px]' : ''}`}>
                    {[
                        { title: "Azure", desc: "LLMs & Automation", color: "text-blue-400" },
                        { title: "GDG Hackathon", desc: "Skill Swap Website", color: "text-red-500" },
                        { title: "Hack the Horizon", desc: "Openhub AI", color: "text-yellow-400" },
                        { title: "Pinnacle", desc: "Gitgenie Idea", color: "text-white" },
                    ].map((h, i) => (
                        <div key={i} className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors border border-black/5 dark:border-white/5 group/item">
                            <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center bg-neutral-800 text-lg font-bold ${h.color}`}>
                                {h.title[0]}
                            </div>
                            <div className="min-w-0">
                                <h4 className="font-bold text-sm sm:text-base text-neutral-900 dark:text-white truncate">{h.title}</h4>
                                <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm truncate">{h.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Increased height and removed overflow-hidden from inner to prevent hiding certificates */}
                <div className="h-[240px] sm:h-[270px] flex flex-col items-center justify-center bg-neutral-100 dark:bg-black/20 rounded-3xl border border-neutral-200 dark:border-white/5 p-3 sm:p-4 relative overflow-hidden transition-colors duration-300">
                    <Stack
                        randomRotation cards={certificates.map((src, i) => (
                            <div key={i} className="w-full h-full bg-white p-2 shadow-2xl">
                                <img src={src} className="w-full h-full object-contain" alt="Cert" />
                            </div>
                        ))}
                        cardDimensions={{ width: certW, height: certH }}
                    />
                    <p className="mt-2 text-[10px] text-gray-500 uppercase tracking-widest font-bold text-center">Swipe card or click to shuffle</p>
                </div>
            </div>
        </CardBase>
    );
};

const Card_TechEvents = ({ mobile, narrow }) => {
    const stackW = narrow ? 210 : 300;
    const stackH = narrow ? 158 : 225;
    return (
        <CardBase title="Community" subtitle="Tech Events" date="Ongoing" mobile={mobile}>
            <p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg mb-6 sm:mb-8 leading-relaxed max-w-lg">
                Active participant in DevFests, meetups, and conferences. Connecting with industry leaders.
            </p>
            <div className="flex-grow w-full flex items-center justify-center bg-neutral-100 dark:bg-black/20 rounded-3xl border border-neutral-200 dark:border-white/5 p-3 sm:p-4 overflow-hidden transition-colors duration-300">
                <Stack
                    randomRotation
                    cardDimensions={{ width: stackW, height: stackH }}
                    cards={techEvents.map((src, i) => (
                        <div key={i} className="w-full h-full bg-white p-2 shadow-2xl">
                            <img src={src} className="w-full h-full object-cover" alt="Event" />
                        </div>
                    ))}
                />
            </div>
        </CardBase>
    );
};

const Card_Festivals = ({ mobile, narrow }) => {
    const stackW = narrow ? 210 : 300;
    const stackH = narrow ? 158 : 225;
    return (
        <CardBase title="Culture" subtitle="Festivals" date="Yearly" mobile={mobile}>
            <p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg mb-6 sm:mb-8 leading-relaxed max-w-lg">
                Beyond code. Celebrating traditions and organizing massive college fests like Pongal & Tech Fests.
            </p>
            <div className="flex-grow w-full flex items-center justify-center bg-neutral-100 dark:bg-black/20 rounded-3xl border border-neutral-200 dark:border-white/5 p-3 sm:p-4 overflow-hidden transition-colors duration-300">
                <Stack
                    randomRotation
                    cardDimensions={{ width: stackW, height: stackH }}
                    cards={collegeFestivals.map((src, i) => (
                        <div key={i} className="w-full h-full bg-white p-2 shadow-4xl">
                            <img src={src} className="w-full h-full object-cover" alt="Fest" />
                        </div>
                    ))}
                />
            </div>
        </CardBase>
    );
};

const Card_Startup = ({ mobile }) => (
    <CardBase title="OnetoZtechnologies" subtitle="Startup" date="currently" mobile={mobile}>
        <a
            href="https://www.onetoztechnologies.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="h-full flex flex-col items-center justify-center text-center p-6 sm:p-8 bg-gradient-to-br from-indigo-900/30 via-black to-black rounded-3xl border border-indigo-500/30 relative overflow-hidden hover:border-indigo-400/50 transition-all duration-300 group cursor-pointer"
        >
            {/* Animated Background */}
            <div className="absolute inset-0 bg-neutral-900 opacity-20 brightness-100 contrast-150"></div>

            <div className="p-6 sm:p-8 bg-indigo-500/10 rounded-full mb-6 sm:mb-8 animate-pulse border border-indigo-500/30 relative z-10 group-hover:bg-indigo-500/20 transition-all duration-300">
                <FaRocket className="text-4xl sm:text-5xl text-indigo-400 group-hover:text-indigo-300 transition-colors" />
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4 relative z-10 group-hover:text-indigo-200 transition-colors break-words">OnetoZtechnologies</h3>
            <p className="text-gray-400 max-w-sm text-base sm:text-lg leading-relaxed relative z-10">
                Collaborating with a brilliant team to ship a product that matters. Details dropping soon.
            </p>
        </a>
    </CardBase>
);

const Badge = ({ children }) => (
    <span className="px-4 py-1.5 bg-neutral-200 dark:bg-white/5 rounded-full text-xs font-bold font-mono text-neutral-700 dark:text-gray-300 border border-neutral-300 dark:border-white/10 transition-colors duration-300">
        {children}
    </span>
);

export default function Experience() {
    const isDesktop = useMediaQuery("(min-width: 1024px)", false);

    return (
        <div id="experience" className="bg-neutral-50 dark:bg-black relative z-10 transition-colors duration-300">
            {isDesktop ? <HorizontalScrollCarousel /> : <MobileTimeline />}
        </div>
    );
}
