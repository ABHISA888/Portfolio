'use client';

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

const SoundContext = createContext();

export const SoundProvider = ({ children }) => {
    const [isMuted, setIsMuted] = useState(true); // Default to true until hydration
    const bgMusicRef = useRef(null);
    const audioInitialized = useRef(false);

    useEffect(() => {
        // Load preference from local storage
        const savedMute = localStorage.getItem('portfolio_muted');
        if (savedMute !== null) {
            setIsMuted(JSON.parse(savedMute));
        } else {
            setIsMuted(false);
        }

        // Initialize background music
        bgMusicRef.current = new Audio('/assets/bg_music.m4a');
        bgMusicRef.current.loop = true;
        bgMusicRef.current.volume = 0.4;

        return () => {
            if (bgMusicRef.current) {
                bgMusicRef.current.pause();
                bgMusicRef.current = null;
            }
        };
    }, []);

    const attemptPlay = () => {
        if (!bgMusicRef.current || isMuted) return;
        const playPromise = bgMusicRef.current.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => {
                // Auto-play failed, waiting for interaction
            });
        }
    };

    useEffect(() => {
        if (!bgMusicRef.current) return;

        const handleInteraction = () => {
            if (!audioInitialized.current && !isMuted) {
                attemptPlay();
                audioInitialized.current = true;
            }
        };

        window.addEventListener('click', handleInteraction);
        window.addEventListener('scroll', handleInteraction);
        window.addEventListener('touchstart', handleInteraction);
        window.addEventListener('keydown', handleInteraction);

        if (!isMuted) {
            attemptPlay();
        } else {
            bgMusicRef.current.pause();
        }

        return () => {
            window.removeEventListener('click', handleInteraction);
            window.removeEventListener('scroll', handleInteraction);
            window.removeEventListener('touchstart', handleInteraction);
            window.removeEventListener('keydown', handleInteraction);
        };
    }, [isMuted]);

    const toggleMute = () => {
        setIsMuted(prev => {
            const newState = !prev;
            localStorage.setItem('portfolio_muted', JSON.stringify(newState));
            return newState;
        });
    };

    const playSound = (src, volume = 0.5) => {
        if (isMuted) return;
        const sound = new Audio(src);
        sound.volume = volume;
        sound.play().catch(() => { });
    };

    const pauseBackgroundMusic = () => {
        if (bgMusicRef.current) bgMusicRef.current.pause();
    };

    const resumeBackgroundMusic = () => {
        if (!isMuted && bgMusicRef.current) bgMusicRef.current.play().catch(() => { });
    };

    return (
        <SoundContext.Provider value={{ isMuted, toggleMute, playSound, pauseBackgroundMusic, resumeBackgroundMusic }}>
            {children}
        </SoundContext.Provider>
    );
};

export const useSound = () => useContext(SoundContext);
