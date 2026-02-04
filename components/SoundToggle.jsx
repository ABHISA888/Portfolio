'use client';

import React from 'react';
import { useSound } from '../context/SoundContext';
import { MdMusicNote, MdMusicOff } from 'react-icons/md';
import { motion } from 'framer-motion';

const SoundToggle = () => {
    const { isMuted, toggleMute } = useSound();

    return (
        <motion.button
            onClick={toggleMute}
            className="fixed bottom-8 left-8 z-[100] p-3 rounded-full bg-white/10 dark:bg-black/20 backdrop-blur-md border border-white/20 dark:border-white/10 shadow-lg group hover:scale-110 transition-transform"
            whileTap={{ scale: 0.9 }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            title={isMuted ? "Unmute Music" : "Mute Music"}
        >
            <div className="relative">
                {isMuted ? (
                    <MdMusicOff className="text-2xl text-red-500" />
                ) : (
                    <MdMusicNote className="text-2xl text-purple-500 animate-pulse" />
                )}

                {!isMuted && (
                    <motion.div
                        className="absolute -top-1 -right-1 w-2 h-2 bg-purple-500 rounded-full"
                        animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                    />
                )}
            </div>
        </motion.button>
    );
};

export default SoundToggle;
