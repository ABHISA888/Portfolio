'use client';

import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';

const SoundContext = createContext();

/**
 * Proposed Sound Lab cues for Issue #18 integration:
 * - 'open': subtle mechanical hinge/air release during laptop lid unfold (Phase B)
 * - 'zoom': soft low-pass swell during camera push-in (Phase C)
 * - 'handoff': delicate crystalline confirmation tone on hero reveal (Phase D)
 */
export const INTRO_SOUND_CUES = ['open', 'zoom', 'handoff'];

export const SoundProvider = ({ children }) => {
    // Silent by default: audio plays only after explicit user opt-in.
    const [isMuted, setIsMuted] = useState(true);
    const [hasOptedIn, setHasOptedIn] = useState(false);
    const bgMusicRef = useRef(null);
    const audioCtxRef = useRef(null);
    const lastPlayedAtRef = useRef(0);

    // Load saved mute preference (only unmutes when user previously explicitly opted in)
    useEffect(() => {
        try {
            const savedMute = localStorage.getItem('portfolio_muted');
            if (savedMute === 'false') {
                setIsMuted(false);
                setHasOptedIn(true);
            }
        } catch {
            // Storage unavailable; stay muted
        }
    }, []);

    // Pause background/queued audio whenever tab loses visibility
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden && bgMusicRef.current) {
                bgMusicRef.current.pause();
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            if (bgMusicRef.current) {
                bgMusicRef.current.pause();
                bgMusicRef.current = null;
            }
            if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
                audioCtxRef.current.close().catch(() => {});
                audioCtxRef.current = null;
            }
        };
    }, []);

    // Lazy-initialize optional background audio only if user explicitly opts in (no initial preload)
    useEffect(() => {
        if (isMuted || !hasOptedIn) {
            if (bgMusicRef.current) {
                bgMusicRef.current.pause();
            }
            return;
        }

        if (!bgMusicRef.current) {
            const audio = new Audio('/assets/bg_music.m4a');
            audio.loop = true;
            audio.volume = 0.25;
            audio.preload = 'none';
            bgMusicRef.current = audio;
        }

        if (!document.hidden) {
            bgMusicRef.current.play().catch(() => {
                // Browser autoplay policy blocked; wait for next explicit click
            });
        }
    }, [isMuted, hasOptedIn]);

    const toggleMute = useCallback(() => {
        setIsMuted((prev) => {
            const nextMuted = !prev;
            if (!nextMuted) {
                setHasOptedIn(true);
            }
            try {
                localStorage.setItem('portfolio_muted', JSON.stringify(nextMuted));
            } catch {
                // Ignore storage errors
            }
            return nextMuted;
        });
    }, []);

    const playSound = useCallback((src, volume = 0.25) => {
        if (isMuted || !hasOptedIn || typeof window === 'undefined') return;
        const now = Date.now();
        if (now - lastPlayedAtRef.current < 80) return;
        lastPlayedAtRef.current = now;

        try {
            const sound = new Audio(src);
            sound.volume = Math.min(Math.max(volume, 0), 0.3);
            sound.play().catch(() => {});
        } catch {
            // Ignore audio playback errors
        }
    }, [isMuted, hasOptedIn]);

    /**
     * Minimal zero-asset Sound Lab cue hook for Issue #8 -> Issue #18 handoff.
     * Plays only when explicitly unmuted and Web Audio is permitted.
     */
    const playIntroCue = useCallback((cueName) => {
        if (isMuted || !hasOptedIn || typeof window === 'undefined') return;
        if (!INTRO_SOUND_CUES.includes(cueName)) return;

        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            if (!audioCtxRef.current) {
                audioCtxRef.current = new AudioCtx();
            }
            const ctx = audioCtxRef.current;
            if (ctx.state === 'suspended') {
                ctx.resume().catch(() => {});
            }

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const now = ctx.currentTime;

            const freqMap = { open: 220, zoom: 330, handoff: 440 };
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freqMap[cueName], now);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(0.03, now + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.24);
        } catch {
            // Safe no-op if browser blocks Web Audio
        }
    }, [isMuted, hasOptedIn]);

    const pauseBackgroundMusic = useCallback(() => {
        if (bgMusicRef.current) bgMusicRef.current.pause();
    }, []);

    const resumeBackgroundMusic = useCallback(() => {
        if (!isMuted && hasOptedIn && bgMusicRef.current && !document.hidden) {
            bgMusicRef.current.play().catch(() => {});
        }
    }, [isMuted, hasOptedIn]);

    return (
        <SoundContext.Provider
            value={{
                isMuted,
                hasOptedIn,
                toggleMute,
                playSound,
                playIntroCue,
                pauseBackgroundMusic,
                resumeBackgroundMusic,
            }}
        >
            {children}
        </SoundContext.Provider>
    );
};

export const useSound = () => useContext(SoundContext);
