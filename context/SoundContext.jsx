'use client';

import React, { createContext, useContext, useState, useRef, useEffect, useCallback, useSyncExternalStore } from 'react';

const SoundContext = createContext();

export const SOUND_PREFERENCE_KEY = 'portfolio_sound_muted';
export const INTRO_SOUND_CUES = ['open', 'zoom', 'handoff'];

/**
 * Curated React Bits Sound Lab transition assets for CenterStageIntro.
 * Exported from https://reactbits.dev/tools/sound-lab (MIT + Commons Clause).
 * - 'open'   (unfold):  soft 0.40s flutter when laptop reveal begins (~0.2s video time)
 * - 'zoom'   (silk):    smooth 0.86s studio air sweep during GSAP camera zoom-in
 * - 'handoff'(settle):  warm 0.88s resting tone on hero handoff
 */
export const INTRO_SOUND_ASSETS = {
    open: {
        id: 'unfold',
        label: 'Unfold',
        ogg: '/assets/sounds/intro/unfold.ogg',
        mp3: '/assets/sounds/intro/unfold.mp3',
        volume: 0.42,
    },
    zoom: {
        id: 'silk',
        label: 'Silk',
        ogg: '/assets/sounds/intro/silk.ogg',
        mp3: '/assets/sounds/intro/silk.mp3',
        volume: 0.34,
    },
    handoff: {
        id: 'settle',
        label: 'Settle',
        ogg: '/assets/sounds/intro/settle.ogg',
        mp3: '/assets/sounds/intro/settle.mp3',
        volume: 0.38,
    },
};

function resolveIntroAssetUrl(cueConfig) {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
        return cueConfig.ogg;
    }
    try {
        const probe = new Audio();
        const oggSupport = probe.canPlayType('audio/ogg; codecs="opus"');
        if (oggSupport === 'probably' || oggSupport === 'maybe') {
            return cueConfig.ogg;
        }
    } catch {
        // Fallback to MP3 below
    }
    return cueConfig.mp3;
}

function stopAudioElement(audio) {
    if (!audio) return;
    try {
        audio.pause();
        audio.currentTime = 0;
    } catch {
        // Ignore media state errors during teardown
    }
}

const SOUND_PREF_EVENT = 'portfolio-sound-preference-change';

function subscribeSoundPreference(callback) {
    if (typeof window === 'undefined') return () => {};
    window.addEventListener('storage', callback);
    window.addEventListener(SOUND_PREF_EVENT, callback);
    return () => {
        window.removeEventListener('storage', callback);
        window.removeEventListener(SOUND_PREF_EVENT, callback);
    };
}

function getSavedMutedSnapshot() {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    try {
        return window.localStorage.getItem(SOUND_PREFERENCE_KEY) !== 'false';
    } catch {
        return true;
    }
}

export const SoundProvider = ({ children }) => {
    // Silent by default: zero audio requests or playback before explicit user opt-in.
    const savedMuted = useSyncExternalStore(subscribeSoundPreference, getSavedMutedSnapshot, () => true);
    const [hasSessionOverride, setHasSessionOverride] = useState(false);
    const [sessionMuted, setSessionMuted] = useState(true);
    const [hasOptedInState, setHasOptedInState] = useState(false);

    const isMuted = hasSessionOverride ? sessionMuted : savedMuted;
    const hasOptedIn = hasOptedInState || !savedMuted;

    const isMutedRef = useRef(true);
    const hasOptedInRef = useRef(false);
    const hasGestureRef = useRef(false);
    const introPoolRef = useRef(new Map());
    const sfxPoolRef = useRef(new Map());
    const activeIntroRef = useRef(null);
    const activeSfxRef = useRef(null);
    const lastPlayedAtRef = useRef(0);

    const stopIntroCues = useCallback(() => {
        if (activeIntroRef.current) {
            stopAudioElement(activeIntroRef.current);
            activeIntroRef.current = null;
        }
        introPoolRef.current.forEach((audio) => stopAudioElement(audio));
    }, []);

    const stopAllAudio = useCallback(() => {
        stopIntroCues();
        if (activeSfxRef.current) {
            stopAudioElement(activeSfxRef.current);
            activeSfxRef.current = null;
        }
    }, [stopIntroCues]);

    const prepareIntroCues = useCallback(() => {
        if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
        for (const cueName of INTRO_SOUND_CUES) {
            if (introPoolRef.current.has(cueName)) continue;
            const cueConfig = INTRO_SOUND_ASSETS[cueName];
            if (!cueConfig) continue;
            const audio = new Audio();
            audio.preload = 'auto';
            audio.volume = cueConfig.volume;
            audio.src = resolveIntroAssetUrl(cueConfig);
            audio.addEventListener('ended', () => {
                if (activeIntroRef.current === audio) {
                    activeIntroRef.current = null;
                }
            });
            introPoolRef.current.set(cueName, audio);
        }
    }, []);

    // Keep mutable refs synchronized with effective sound state for stable async callbacks
    useEffect(() => {
        isMutedRef.current = isMuted;
        hasOptedInRef.current = hasOptedIn;
    }, [isMuted, hasOptedIn]);

    // If user previously opted in, unlock audio on their first interaction in this document
    useEffect(() => {
        if (typeof window === 'undefined' || isMuted || hasGestureRef.current) return;

        const unlockOnGesture = () => {
            hasGestureRef.current = true;
            prepareIntroCues();
            window.removeEventListener('pointerdown', unlockOnGesture, true);
            window.removeEventListener('keydown', unlockOnGesture, true);
        };

        window.addEventListener('pointerdown', unlockOnGesture, { capture: true, passive: true });
        window.addEventListener('keydown', unlockOnGesture, { capture: true, passive: true });

        return () => {
            window.removeEventListener('pointerdown', unlockOnGesture, true);
            window.removeEventListener('keydown', unlockOnGesture, true);
        };
    }, [isMuted, prepareIntroCues]);

    // Pause active audio when tab becomes hidden
    useEffect(() => {
        if (typeof document === 'undefined') return;
        const handleVisibilityChange = () => {
            if (document.hidden) {
                stopAllAudio();
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, [stopAllAudio]);

    // Clean up all pooled media elements on unmount
    useEffect(() => {
        const introPool = introPoolRef.current;
        const sfxPool = sfxPoolRef.current;
        return () => {
            stopAllAudio();
            for (const pool of [introPool, sfxPool]) {
                pool.forEach((audio) => {
                    try {
                        audio.pause();
                        audio.removeAttribute('src');
                        audio.load();
                    } catch {
                        // Ignore cleanup errors
                    }
                });
                pool.clear();
            }
        };
    }, [stopAllAudio]);

    const setMutedPreference = useCallback(
        (nextMuted, fromUserGesture = true) => {
            if (fromUserGesture && !nextMuted) {
                hasGestureRef.current = true;
                hasOptedInRef.current = true;
                setHasOptedInState(true);
                prepareIntroCues();
            }
            if (nextMuted) {
                stopAllAudio();
            }
            isMutedRef.current = nextMuted;
            setHasSessionOverride(true);
            setSessionMuted(nextMuted);
            if (typeof window !== 'undefined') {
                try {
                    window.localStorage.setItem(SOUND_PREFERENCE_KEY, String(nextMuted));
                } catch {
                    // Ignore storage failures
                }
                window.dispatchEvent(new Event(SOUND_PREF_EVENT));
            }
        },
        [prepareIntroCues, stopAllAudio]
    );

    const toggleMute = useCallback(() => {
        setMutedPreference(!isMuted, true);
    }, [isMuted, setMutedPreference]);

    const enableSound = useCallback(() => {
        if (isMuted) {
            setMutedPreference(false, true);
        } else {
            hasGestureRef.current = true;
            prepareIntroCues();
        }
    }, [isMuted, prepareIntroCues, setMutedPreference]);

    const playSound = useCallback(
        (src, volume = 0.25) => {
            if (isMutedRef.current || !hasOptedInRef.current || !hasGestureRef.current || !src || typeof Audio === 'undefined') {
                return;
            }
            const now = Date.now();
            if (now - lastPlayedAtRef.current < 35) return;
            lastPlayedAtRef.current = now;

            try {
                let audio = sfxPoolRef.current.get(src);
                if (!audio) {
                    if (sfxPoolRef.current.size >= 12) {
                        const firstKey = sfxPoolRef.current.keys().next().value;
                        const oldAudio = sfxPoolRef.current.get(firstKey);
                        stopAudioElement(oldAudio);
                        sfxPoolRef.current.delete(firstKey);
                    }
                    audio = new Audio(src);
                    audio.preload = 'none';
                    sfxPoolRef.current.set(src, audio);
                }
                audio.pause();
                audio.currentTime = 0;
                audio.volume = Math.min(Math.max(volume, 0), 0.5);
                activeSfxRef.current = audio;
                const playPromise = audio.play();
                if (playPromise && typeof playPromise.catch === 'function') {
                    playPromise.catch(() => {});
                }
            } catch {
                // Silent fallback when media cannot play
            }
        },
        []
    );

    const playIntroCue = useCallback(
        (cueName) => {
            if (isMutedRef.current || !hasOptedInRef.current || !hasGestureRef.current) return false;
            const cueConfig = INTRO_SOUND_ASSETS[cueName];
            if (!cueConfig || typeof Audio === 'undefined') return false;

            prepareIntroCues();
            const audio = introPoolRef.current.get(cueName);
            if (!audio) return false;

            // Never overlap intro cues: stop any currently active intro sound first.
            if (activeIntroRef.current && activeIntroRef.current !== audio) {
                stopAudioElement(activeIntroRef.current);
            }

            try {
                audio.pause();
                audio.currentTime = 0;
                audio.volume = cueConfig.volume;
                activeIntroRef.current = audio;
                const playPromise = audio.play();
                if (playPromise && typeof playPromise.catch === 'function') {
                    playPromise.catch(() => {
                        if (activeIntroRef.current === audio) {
                            activeIntroRef.current = null;
                        }
                    });
                }
                return true;
            } catch {
                return false;
            }
        },
        [prepareIntroCues]
    );

    // Retained for AboutPage backward compatibility (no automatic background track)
    const pauseBackgroundMusic = useCallback(() => {
        stopAllAudio();
    }, [stopAllAudio]);

    const resumeBackgroundMusic = useCallback(() => {}, []);

    return (
        <SoundContext.Provider
            value={{
                isMuted,
                hasOptedIn,
                toggleMute,
                setMuted: setMutedPreference,
                enableSound,
                playSound,
                playIntroCue,
                stopIntroCues,
                pauseBackgroundMusic,
                resumeBackgroundMusic,
            }}
        >
            {children}
        </SoundContext.Provider>
    );
};

export const useSound = () => useContext(SoundContext);
