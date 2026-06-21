'use client';

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

const SoundContext = createContext();

export const SoundProvider = ({ children }) => {
    // Default to false (music ON) - user can toggle off manually
    const [isMuted, setIsMuted] = useState(false);
    const [isHydrated, setIsHydrated] = useState(false);
    const bgMusicRef = useRef(null);
    const audioInitialized = useRef(false);
    const userHasInteracted = useRef(false);

    // Hydration effect - load preference from localStorage
    useEffect(() => {
        const savedMute = localStorage.getItem('portfolio_muted');
        if (savedMute !== null) {
            setIsMuted(JSON.parse(savedMute));
        }
        // If no saved preference, keep default (music ON)
        setIsHydrated(true);

        // Initialize background music
        bgMusicRef.current = new Audio('/assets/bg_music.m4a');
        bgMusicRef.current.loop = true;
        bgMusicRef.current.volume = 0.4;
        bgMusicRef.current.preload = 'auto';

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
            playPromise
                .then(() => {
                    audioInitialized.current = true;
                })
                .catch(() => {
                    // Auto-play blocked by browser, will play on user interaction
                });
        }
    };

    // Handle user interaction to bypass autoplay restrictions
    useEffect(() => {
        if (!isHydrated) return;

        const handleFirstInteraction = () => {
            if (!userHasInteracted.current) {
                userHasInteracted.current = true;
                if (!isMuted && bgMusicRef.current) {
                    attemptPlay();
                }
            }
        };

        // Add listeners for first user interaction
        const events = ['click', 'scroll', 'touchstart', 'keydown', 'mousemove'];
        events.forEach(event => {
            window.addEventListener(event, handleFirstInteraction, { once: false, passive: true });
        });

        return () => {
            events.forEach(event => {
                window.removeEventListener(event, handleFirstInteraction);
            });
        };
    }, [isHydrated, isMuted]);

    // Handle mute state changes
    useEffect(() => {
        if (!bgMusicRef.current || !isHydrated) return;

        if (!isMuted) {
            // Try to play when unmuted
            attemptPlay();
        } else {
            bgMusicRef.current.pause();
        }
    }, [isMuted, isHydrated]);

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
