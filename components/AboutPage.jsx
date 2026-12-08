'use client';
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
const userImage = "/assets/downpose.png";
const resumePdf = "/assets/Abhinivesh S resume.pdf";
const qrImage = "/assets/QR profile.svg";
import { FaGamepad, FaTrophy, FaMusic, FaCheckCircle, FaVolumeUp, FaVolumeMute, FaDownload } from "react-icons/fa";
import { useSound } from "../context/SoundContext";

// High-Fidelity Digital Sound Effects
const SOUNDS = {
    click: "/assets/mixkit-retro-game-notification-212.wav",
    collect: "/assets/mixkit-retro-game-notification-212.wav",
    levelUp: "/assets/game-level-completed.wav",
    achievement: "/assets/mixkit-retro-game-notification-212.wav",
    toggle: "/assets/mixkit-retro-game-notification-212.wav",
    scan: "/assets/mixkit-retro-game-notification-212.wav",
    score: "/assets/mixkit-sci-fi-score-464.mp3",
    magic: "/assets/magic-transition-sweep-presentation.wav"
};

const AboutPage = () => {
    const [showQR, setShowQR] = useState(false);
    const [gamify, setGamify] = useState(false);
    const { isMuted, playSound: playGlobalSound, toggleMute, pauseBackgroundMusic, resumeBackgroundMusic } = useSound();
    const scoreAudio = useRef(null);

    // Scroll to top on mount
    React.useLayoutEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    useEffect(() => {
        scoreAudio.current = new Audio(SOUNDS.score);
        scoreAudio.current.loop = true;
        scoreAudio.current.volume = 0.3;

        return () => {
            if (scoreAudio.current) {
                scoreAudio.current.pause();
                scoreAudio.current = null;
            }
        };
    }, []);

    useEffect(() => {
        if (!scoreAudio.current) return;

        if (gamify) {
            pauseBackgroundMusic();
            if (!isMuted) {
                scoreAudio.current.play().catch(() => { });
            } else {
                scoreAudio.current.pause();
            }
        } else {
            scoreAudio.current.pause();
            resumeBackgroundMusic();
        }
    }, [gamify, isMuted, pauseBackgroundMusic, resumeBackgroundMusic]);

    const [xp, setXp] = useState(0);
    const [level, setLevel] = useState(1);
    const [achievements, setAchievements] = useState([]);
    const [feedback, setFeedback] = useState(null);
    const [userInteracted, setUserInteracted] = useState(false);

    const playLocalSound = (type) => {
        if (!gamify || isMuted || !userInteracted) return;
        const audio = new Audio(SOUNDS[type]);
        audio.volume = 0.3;
        audio.play().catch(() => { });
    };

    const addXp = (amount, reason) => {
        if (!gamify) return;
        setUserInteracted(true);
        setXp(prev => {
            const newXp = prev + amount;
            const threshold = level * 100;
            if (newXp >= threshold) {
                setLevel(l => l + 1);
                handleLevelUp();
                return newXp - threshold;
            }
            return newXp;
        });
        setFeedback(`+${amount} XP: ${reason}`);
        playLocalSound('collect');
        setTimeout(() => setFeedback(null), 2000);
    };

    const handleLevelUp = () => {
        playLocalSound('levelUp');
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#f97316', '#ffffff', '#000000']
        });
    };

    const unlockAchievement = (id, title) => {
        if (!gamify || achievements.includes(id)) return;
        setAchievements(prev => [...prev, id]);
        playLocalSound('achievement');
        setFeedback(`Achievement Unlocked: ${title}`);
        setTimeout(() => setFeedback(null), 3000);
    };






    // Check for all achievements unlocked
    useEffect(() => {
        if (achievements.length === 3) {
            setTimeout(() => {
                const audio = new Audio(SOUNDS.levelUp);
                audio.volume = 0.5;
                audio.play().catch(() => { });

                confetti({
                    particleCount: 300,
                    spread: 100,
                    origin: { y: 0.6 },
                    colors: ['#f97316', '#ffffff', '#000000']
                });

                setFeedback("ALL SYSTEMS ONLINE - LEVEL COMPLETED!");
            }, 500);
        }
    }, [achievements]);

    return (
        <div className={`min-h-screen transition-colors duration-500 overflow-hidden relative
            ${gamify
                ? 'bg-neutral-900 text-white !border-4 !border-orange-500/20'
                : 'bg-neutral-50 dark:bg-black text-neutral-900 dark:text-white'} 
            px-4 sm:px-6 pt-28 sm:pt-32 pb-16 sm:pb-20`}>

            {/* HUD Scanline Overlay (Gamified) */}
            {gamify && (
                <>
                    <div className="fixed inset-0 pointer-events-none z-0 opacity-20">

                    </div>
                    <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.05] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />
                </>
            )}

            {/* XP Bar */}
            <AnimatePresence>
                {gamify && (
                    <motion.div
                        initial={{ y: -50 }}
                        animate={{ y: 0 }}
                        exit={{ y: -50 }}
                        className="fixed top-0 left-0 w-full h-2 bg-neutral-800 z-[2100]"
                    >
                        <motion.div
                            className="h-full bg-orange-500 shadow-[0_0_20px_#f97316]"
                            animate={{ width: `${(xp / (level * 100)) * 100}%` }}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Floating Feedback */}
            <AnimatePresence>
                {feedback && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-10 sm:right-10 z-[3000] bg-orange-500 text-white px-5 py-3.5 sm:px-6 sm:py-4 rounded-2xl font-black shadow-[0_0_30px_#f97316] uppercase tracking-widest text-xs sm:text-sm italic text-center sm:text-left"
                    >
                        {feedback}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="container mx-auto relative px-4">
                {/* Visual Glitch (Gamified Only) */}
                {gamify && (
                    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                        <div className="grid grid-cols-6 md:grid-cols-12 h-screen w-full gap-4 opacity-10">
                            {[...Array(48)].map((_, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0 }}
                                    animate={{
                                        opacity: [0, 0.5, 0],
                                        scale: [0.8, 1.2, 0.8]
                                    }}
                                    transition={{ duration: 3, repeat: Infinity, delay: i * 0.05 }}
                                    className="bg-orange-500/20 w-full h-full rounded-lg"
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* GAMIFY CONTROLS - Now Static & Fit */}
                <div className="flex justify-center md:justify-end mb-12 relative z-[2101]">
                    <div className="flex flex-col md:flex-row items-center gap-4">
                        {gamify && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-black/80 backdrop-blur-md px-4 py-2 rounded-xl border border-orange-500/30 flex items-center gap-4"
                            >
                                <div className="flex flex-col">
                                    <span className="text-[8px] text-gray-500 uppercase font-black">Level</span>
                                    <span className="text-xl font-black text-white italic">{level}</span>
                                </div>
                                <div className="h-8 w-px bg-white/10" />
                                <button
                                    type="button"
                                    onClick={() => {
                                        setUserInteracted(true);
                                        toggleMute();
                                        if (isMuted) {
                                            playLocalSound('toggle');
                                        }
                                    }}
                                    aria-pressed={!isMuted}
                                    aria-label={isMuted ? 'Enable sound effects' : 'Mute sound effects'}
                                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-white/5 text-white hover:bg-white/10 transition-colors cursor-pointer"
                                >
                                    {!isMuted ? <FaVolumeUp size={16} aria-hidden="true" /> : <FaVolumeMute size={16} aria-hidden="true" />}
                                </button>
                            </motion.div>
                        )}

                        <button
                            onClick={() => {
                                setUserInteracted(true);
                                setGamify(!gamify);
                                const audio = new Audio(SOUNDS.magic);
                                audio.volume = 0.5;
                                audio.play().catch(() => { });

                                if (!gamify) {
                                    playGlobalSound(SOUNDS.achievement);
                                    addXp(10, 'Game Mode On');
                                }
                            }}
                            className={`flex items-center gap-3 px-8 py-3 rounded-full font-black tracking-widest text-xs transition-all border-2 
                                ${gamify
                                    ? 'bg-orange-500 text-white border-orange-400 shadow-[0_0_20px_#f97316]'
                                    : 'bg-white/5 dark:bg-neutral-900 border-white/10 text-neutral-500 dark:text-gray-400 hover:border-orange-500/50 hover:text-orange-500'}`}
                        >
                            <FaGamepad size={18} className={gamify ? 'animate-bounce' : ''} />
                            {gamify ? 'GAMIFIED ACTIVE' : 'ENABLE GAME MODE'}
                        </button>
                    </div>
                </div>

                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`text-[clamp(2.75rem,10vw,7.5rem)] font-black mb-10 sm:mb-16 text-center relative z-10 italic tracking-tighter leading-none transition-colors duration-500
                        ${gamify ? '!text-white' : 'text-neutral-900 dark:text-white'}`}
                >
                    About <span className={`drop-shadow-[0_0_15px_rgba(249,115,22,0.8)] ${gamify ? 'text-orange-500 animate-pulse' : 'text-orange-500'}`}>Me.</span>
                </motion.h1>

                <div className="flex flex-col lg:flex-row gap-16 items-center lg:items-start relative z-10">
                    {/* PROFILE IMAGE CARD */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                        className="w-full lg:w-1/2 relative group perspective-1000"
                        onMouseEnter={() => {
                            if (gamify) {
                                playLocalSound('scan');
                                if (!achievements.includes('inspect')) {
                                    addXp(20, 'Scanned Identity');
                                    unlockAchievement('inspect', 'The Visionary');
                                }
                            }
                        }}
                    >
                        <motion.div
                            whileHover={gamify ? { rotateY: 5, rotateX: -5, scale: 1.02 } : { scale: 1.02 }}
                            className={`relative w-full aspect-[3/4] rounded-[2.5rem] overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.5)] border-2 border-white/5 bg-black transition-all duration-700 ${gamify ? 'shadow-orange-500/20' : 'shadow-black/20'}`}
                        >
                            <AnimatePresence mode="popLayout" initial={false}>
                                <motion.img
                                    key={gamify ? 'gaming' : 'professional'}
                                    src={gamify ? "/assets/gamigied about img.png" : "/assets/blazer out.png"}
                                    alt="Abhinivesh"
                                    initial={{ clipPath: "inset(0 100% 0 0)", opacity: 0 }}
                                    animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
                                    exit={{ clipPath: "inset(0 0 0 100%)", opacity: 0 }}
                                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                                    className="absolute inset-0 w-full h-full object-cover"
                                />
                            </AnimatePresence>

                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-60 pointer-events-none" />

                            {/* Scanning HUD Overlay */}
                            {gamify && (
                                <>
                                    <motion.div
                                        animate={{ top: ['0%', '100%', '0%'] }}
                                        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                                        className="absolute left-0 w-full h-[2px] bg-orange-400 z-20 shadow-[0_0_20px_#f97316]"
                                    />
                                    <div className="absolute top-8 left-8 border-t-2 border-l-2 border-orange-500 w-12 h-12 rounded-tl-xl opacity-50" />
                                    <div className="absolute top-8 right-8 border-t-2 border-r-2 border-orange-500 w-12 h-12 rounded-tr-xl opacity-50" />
                                    <div className="absolute bottom-8 left-8 border-b-2 border-l-2 border-orange-500 w-12 h-12 rounded-bl-xl opacity-50" />
                                    <div className="absolute bottom-8 right-8 border-b-2 border-r-2 border-orange-500 w-12 h-12 rounded-br-xl opacity-50" />

                                    <div className="absolute top-20 left-10 text-[8px] font-mono text-orange-400 leading-tight pointer-events-none drop-shadow-md">
                                        SCAN_SEQ_00{String((level * 149 + xp * 7) % 1000).padStart(3, '0')}<br />
                                        FACIAL_RECOG_STABLE<br />
                                        COORD_0.23_Z_99.1
                                    </div>
                                </>
                            )}
                        </motion.div>
                    </motion.div>

                    {/* CONTENT AREA */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="w-full lg:w-1/2 space-y-10"
                    >
                        <div className={`space-y-6 text-xl md:text-2xl font-light leading-relaxed italic transition-colors duration-500
                            ${gamify ? '!text-gray-100' : 'text-gray-700 dark:text-gray-300'}`}>
                            <p>
                                I&apos;m a passionate developer who believes in the power of <span className={`${gamify ? '!text-white font-black drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]' : 'text-neutral-900 dark:text-white font-black'}`}>beautiful, functional design.</span>
                            </p>
                            <p>
                                My work combines <span className="text-orange-500 font-bold">technical expertise</span> with artistic vision to create digital experiences that are both stunning and user-friendly.
                            </p>
                        </div>



                        {/* QUEST BOX */}
                        <AnimatePresence>
                            {gamify && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="p-8 bg-black/40 backdrop-blur-2xl rounded-[3rem] border-2 border-orange-500/30 shadow-2xl"
                                >
                                    <h3 className="text-orange-500 font-black text-xs uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
                                        <FaTrophy className="text-xl" /> Mission Log
                                    </h3>
                                    <ul className="space-y-4">
                                        <QuestItem done={achievements.includes('inspect')} title="Analyze the Core Image" xp="20" />
                                        <QuestItem done={achievements.includes('social')} title="Establish Neural Links (Socials)" xp="30" />
                                        <QuestItem done={achievements.includes('resume')} title="Retrieve Encrypted Resume" xp="50" />
                                    </ul>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* SOCIAL LINKS */}
                        <div className="space-y-6">
                            <h3 className={`font-black text-sm uppercase tracking-widest transition-colors duration-500 
                                ${gamify ? '!text-white' : 'text-neutral-900 dark:text-white'}`}>Digital Footprint</h3>
                            <div className="flex gap-4 flex-wrap">
                                {[
                                    { name: 'GitHub', url: 'https://github.com/ABHISA888' },
                                    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/abhinivesh-s-888894sa/' },
                                    { name: 'LeetCode', url: 'https://leetcode.com/u/Abhisa8888/' },
                                    { name: 'Instagram', url: 'https://www.instagram.com/abhisa8888/' }
                                ].map(link => (
                                    <motion.a
                                        key={link.name}
                                        href={link.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        whileHover={{ scale: 1.1, y: -5 }}
                                        onClick={() => {
                                            if (gamify) {
                                                if (!achievements.includes('social')) {
                                                    addXp(30, 'Link Established');
                                                    unlockAchievement('social', 'Communications Officer');
                                                }
                                            }
                                        }}
                                        onMouseEnter={() => playLocalSound('click')}
                                        className={`px-8 py-4 border-2 rounded-2xl transition-all font-bold flex items-center gap-3 shadow-sm hover:shadow-xl
                                            ${gamify
                                                ? 'bg-neutral-800 border-white/20 text-white hover:bg-white hover:text-black'
                                                : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-white/10 hover:bg-neutral-900 hover:text-white dark:hover:bg-white dark:hover:text-black'}`}
                                    >
                                        {link.name}
                                        {gamify && achievements.includes('social') && <FaCheckCircle className="text-green-500 animate-pulse" />}
                                    </motion.a>
                                ))}
                            </div>
                        </div>

                        {/* ACTION BUTTONS */}
                        <div className="flex flex-col sm:flex-row gap-6 items-center pt-6">
                            <motion.a
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                href={resumePdf}
                                download="Abhinivesh_Resume.pdf"
                                onClick={() => {
                                    if (gamify) {
                                        if (!achievements.includes('resume')) {
                                            addXp(50, 'Data Retrieved');
                                            unlockAchievement('resume', 'The Collector');
                                        }
                                    }
                                }}
                                onMouseEnter={() => playGlobalSound(SOUNDS.click)}
                                className="w-full sm:w-auto min-h-[44px] px-8 sm:px-12 py-4 sm:py-6 bg-orange-500 text-white font-black text-base sm:text-xl rounded-full hover:bg-orange-600 transition-all shadow-[0_20px_40px_rgba(249,115,22,0.3)] flex items-center justify-center gap-3 sm:gap-4 group"
                            >
                                <FaDownload className={gamify && achievements.includes('resume') ? 'animate-bounce' : 'group-hover:translate-y-1 transition-transform'} />
                                GET RESUME
                            </motion.a>

                            {/* LOGO / QR INTERACTION */}
                            <div
                                className="relative w-32 h-32 sm:w-40 sm:h-40 cursor-pointer group shrink-0"
                                onMouseEnter={() => {
                                    setShowQR(true);
                                    if (gamify) {
                                        playLocalSound('click');
                                        addXp(2, 'Scanned Identity');
                                    }
                                }}
                                onMouseLeave={() => setShowQR(false)}
                            >
                                <motion.div
                                    className={`absolute inset-0 rounded-[2rem] flex items-center justify-center border-4 transition-all duration-500 shadow-2xl p-4
                                        ${gamify ? 'bg-neutral-800 border-white/20' : 'bg-neutral-200 dark:bg-neutral-800 border-white/5'}`}
                                    animate={showQR ? { rotate: 5, scale: 1.05 } : { rotate: 0, scale: 1 }}
                                >
                                    <AnimatePresence mode="wait">
                                        {!showQR ? (
                                            <motion.div
                                                key="scan-text"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                className="flex flex-col items-center gap-1"
                                            >
                                                <span className="font-black text-xs tracking-tighter uppercase text-orange-500">Scan</span>
                                                <span className={`font-black text-[10px] tracking-tighter uppercase ${gamify ? 'text-white' : 'dark:text-white'}`}>Profile</span>
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                key="qr-code"
                                                initial={{ opacity: 0, scale: 0.5 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.5 }}
                                                className="w-full h-full bg-white rounded-xl p-2"
                                            >
                                                <img src={qrImage} alt="QR Code" className="w-full h-full object-contain" />
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div >
    );
};

const QuestItem = ({ done, title, xp }) => (
    <motion.li
        initial={false}
        animate={done ? { opacity: 1 } : { opacity: 0.6 }}
        className={`flex items-center justify-between p-4 rounded-2xl border ${done ? 'bg-green-500/10 border-green-500/50 text-green-500' : 'bg-neutral-900/50 border-white/10 text-neutral-400'}`}
    >
        <div className="flex items-center gap-4">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 ${done ? 'bg-green-500 border-green-400' : 'border-neutral-600'}`}>
                {done && <FaCheckCircle className="text-white text-xs" />}
            </div>
            <span className={`font-bold ${done ? 'line-through' : ''}`}>{title}</span>
        </div>
        <span className="font-black bg-neutral-900 px-3 py-1 rounded-xl text-[10px] text-white">+{xp} XP</span>
    </motion.li>
);

export default AboutPage;
