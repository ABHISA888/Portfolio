'use client';

import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import LoadingScreen from './LoadingScreen';
import { useSound } from '../context/SoundContext';

gsap.registerPlugin(useGSAP);

const VIDEO_SOURCES = {
    desktopWebm: '/assets/intro/center-stage-desktop.webm',
    mobileWebm: '/assets/intro/center-stage-mobile.webm',
    fallbackMp4: '/assets/intro/center-stage-fallback.mp4',
    poster: '/assets/intro/center-stage-poster.webp',
};

// Playback milestones (in seconds) matched to the 5.28s Center Stage WebM export
const CUE_OPEN_TIME = 0.2;
const ZOOM_TRIGGER_TIME = 4.65;
const MEDIA_STALL_TIMEOUT_MS = 3800;
const PLAYBACK_WATCHDOG_MS = 7200;

/**
 * Center Stage Video Entry Sequence (Issue #8).
 *
 * Uses the owner-provided Center Stage export (`welcome-2560x1440 (1).webm`
 * prepared into VP9 desktop/mobile WebM + H.264 MP4 fallback + WebP poster).
 *
 * Storyboard:
 * 1. Minimal branded readiness microinteraction while video buffers
 * 2. ~5.28s real Center Stage WebM reveal playback (muted, playsInline)
 * 3. Synchronized GSAP zoom targeted at the display screen center
 * 4. Seamless crossfade handoff into the pre-mounted live DOM Hero
 */
const CenterStageIntro = ({ onComplete, forceReplay = false, isClientReady = true }) => {
    const rootRef = useRef(null);
    const stageRef = useRef(null);
    const videoRef = useRef(null);
    const skipBtnRef = useRef(null);
    const completedRef = useRef(false);
    const zoomStartedRef = useRef(false);
    const playbackStartedRef = useRef(false);
    const cueFiredRef = useRef({ open: false, zoom: false, handoff: false });
    const zoomTimelineRef = useRef(null);

    const { shouldBypass, isMobileSource } = useMemo(() => {
        if (typeof window === 'undefined' || !isClientReady) {
            return { shouldBypass: false, isMobileSource: false };
        }
        const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const saveData = Boolean(navigator.connection?.saveData);
        let seenThisSession = false;
        try {
            seenThisSession = sessionStorage.getItem('portfolio_intro_seen') === '1';
        } catch {
            seenThisSession = false;
        }
        return {
            shouldBypass: Boolean(prefersReduced || saveData || (!forceReplay && seenThisSession)),
            isMobileSource: window.innerWidth < 768,
        };
    }, [isClientReady, forceReplay]);
    const shouldMountVideo = isClientReady && !shouldBypass;
    const [videoReady, setVideoReady] = useState(false);
    const [readiness, setReadiness] = useState(0.3);
    const [playbackBlocked, setPlaybackBlocked] = useState(false);
    const [statusAnnouncement, setStatusAnnouncement] = useState(
        'Loading portfolio introduction. Press Escape or activate Skip intro to jump straight to content.'
    );

    const { isMuted, toggleMute, playIntroCue, stopIntroCues } = useSound();

    const cleanupMediaAndTimeline = useCallback(() => {
        if (zoomTimelineRef.current) {
            zoomTimelineRef.current.kill();
            zoomTimelineRef.current = null;
        }
        const video = videoRef.current;
        if (video) {
            try {
                video.pause();
            } catch {
                // Ignore pause errors on teardown
            }
        }
    }, []);

    const finishIntro = useCallback(
        (reason = 'completed') => {
            if (completedRef.current) return;
            completedRef.current = true;
            if (reason === 'skipped' || reason === 'error') {
                stopIntroCues();
            }
            cleanupMediaAndTimeline();

            try {
                sessionStorage.setItem('portfolio_intro_seen', '1');
            } catch {
                // Ignore storage errors
            }

            setStatusAnnouncement(
                reason === 'skipped' ? 'Intro skipped. Portfolio ready.' : 'Portfolio ready.'
            );
            onComplete?.(reason);
        },
        [cleanupMediaAndTimeline, onComplete, stopIntroCues]
    );

    // Phase 3 & 4: GSAP screen-targeted zoom -> crossfade handoff into pre-mounted live Hero
    const { contextSafe } = useGSAP({ scope: rootRef });

    const runScreenZoomHandoff = useCallback(() => {
        contextSafe(() => {
            if (zoomStartedRef.current || completedRef.current) return;
            zoomStartedRef.current = true;

            if (!cueFiredRef.current.zoom) {
                cueFiredRef.current.zoom = true;
                playIntroCue('zoom');
            }

            if (!rootRef.current || !stageRef.current) {
                finishIntro('completed');
                return;
            }

            const isNarrow = window.innerWidth < 768;
            const targetScale = isNarrow ? 1.38 : 1.09;

            const tl = gsap.timeline({
                onComplete: () => finishIntro('completed'),
            });
            zoomTimelineRef.current = tl;

            // Zoom cleanly past the display bezels (centered at 50% 50% in the 16:9 export)
            tl.to(stageRef.current, {
                scale: targetScale,
                duration: 0.62,
                ease: 'power3.inOut',
                transformOrigin: '50% 50%',
            })
                .call(() => {
                    if (!cueFiredRef.current.handoff) {
                        cueFiredRef.current.handoff = true;
                        playIntroCue('handoff');
                    }
                }, [], '-=0.28')
                // Crossfade into already-mounted live Hero underneath
                .to(
                    rootRef.current,
                    {
                        opacity: 0,
                        duration: 0.42,
                        ease: 'power2.inOut',
                    },
                    '-=0.3'
                );
        })();
    }, [contextSafe, finishIntro, playIntroCue]);

    // Complete immediately without mounting video when reduced motion, Data Saver, or repeat visit applies
    useEffect(() => {
        if (!shouldBypass) return;
        const rafId = requestAnimationFrame(() => finishIntro('bypassed'));
        return () => cancelAnimationFrame(rafId);
    }, [shouldBypass, finishIntro]);

    // Keyboard Escape, scroll lock, and tab-visibility pause/resume handling
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                finishIntro('skipped');
            }
        };

        const handleVisibilityChange = () => {
            const video = videoRef.current;
            if (!video || completedRef.current) return;
            if (document.hidden) {
                video.pause();
            } else if (playbackStartedRef.current && !zoomStartedRef.current) {
                video.play().catch(() => {});
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        document.addEventListener('visibilitychange', handleVisibilityChange);

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            document.body.style.overflow = prevOverflow;
            cleanupMediaAndTimeline();
        };
    }, [finishIntro, cleanupMediaAndTimeline]);

    // Stall/timeout escape so slow networks or broken decoders never trap visitors
    useEffect(() => {
        if (!shouldMountVideo) return;

        const stallTimer = window.setTimeout(() => {
            if (!playbackStartedRef.current && !completedRef.current) {
                finishIntro('timeout');
            }
        }, MEDIA_STALL_TIMEOUT_MS);

        const watchdogTimer = window.setTimeout(() => {
            if (!zoomStartedRef.current && !completedRef.current) {
                runScreenZoomHandoff();
            }
        }, PLAYBACK_WATCHDOG_MS);

        return () => {
            window.clearTimeout(stallTimer);
            window.clearTimeout(watchdogTimer);
        };
    }, [shouldMountVideo, finishIntro, runScreenZoomHandoff]);

    // Trigger muted playback safely once video element mounts
    useEffect(() => {
        const video = videoRef.current;
        if (!shouldMountVideo || !video) return;

        video.muted = true;
        video.defaultMuted = true;

        const attemptPlay = () => {
            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => {
                    // Autoplay rejected even when muted: allow immediate manual tap or skip
                    setPlaybackBlocked(true);
                    setVideoReady(true);
                    setReadiness(1);
                });
            }
        };

        if (video.readyState >= 2) {
            attemptPlay();
        } else {
            video.addEventListener('canplay', attemptPlay, { once: true });
        }

        return () => {
            video.removeEventListener('canplay', attemptPlay);
        };
    }, [shouldMountVideo]);

    const handleLoadedMetadata = () => {
        setReadiness(0.65);
    };

    const handleCanPlay = () => {
        setReadiness(1);
        setVideoReady(true);
    };

    const handlePlaying = () => {
        playbackStartedRef.current = true;
        setPlaybackBlocked(false);
        setReadiness(1);
        setVideoReady(true);
    };

    const handleTimeUpdate = () => {
        const video = videoRef.current;
        if (!video || completedRef.current) return;

        const t = video.currentTime;

        // Fire open cue once as the Center Stage reveal starts (never retroactively if enabled late)
        if (t >= CUE_OPEN_TIME && !cueFiredRef.current.open) {
            cueFiredRef.current.open = true;
            if (t < CUE_OPEN_TIME + 0.6) {
                playIntroCue('open');
            }
        }

        // Trigger GSAP screen zoom right as monitor/display reaches full open framing
        if (t >= ZOOM_TRIGGER_TIME && !zoomStartedRef.current) {
            runScreenZoomHandoff();
        }
    };

    const handleEnded = () => {
        if (!zoomStartedRef.current) {
            runScreenZoomHandoff();
        }
    };

    const handleMediaError = () => {
        finishIntro('error');
    };

    const handleManualPlay = () => {
        const video = videoRef.current;
        if (!video) {
            finishIntro('skipped');
            return;
        }
        video.muted = true;
        video
            .play()
            .then(() => {
                setPlaybackBlocked(false);
            })
            .catch(() => {
                finishIntro('error');
            });
    };

    return (
        <div
            ref={rootRef}
            role="dialog"
            aria-modal="true"
            aria-label="Portfolio introduction"
            className="fixed inset-0 h-[100dvh] min-h-[100svh] z-[9000] overflow-hidden flex items-center justify-center bg-white text-[#18191F]"
        >
            {/* Screen-reader status announcements */}
            <div className="sr-only" aria-live="polite">
                {statusAnnouncement}
            </div>

            {/* Always-visible, accessible sound opt-in toggle (44px min touch target, top-left) */}
            <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-40 pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)]">
                <button
                    type="button"
                    onClick={() => {
                        const nextEnabled = isMuted;
                        toggleMute();
                        setStatusAnnouncement(
                            nextEnabled
                                ? 'Intro sound effects enabled.'
                                : 'Intro sound effects muted.'
                        );
                    }}
                    aria-pressed={!isMuted}
                    aria-label={isMuted ? 'Enable intro sound effects' : 'Mute intro sound effects'}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] bg-white/95 text-[#18191F] border border-black/15 shadow-sm backdrop-blur-md hover:bg-[#18191F] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7582F] focus-visible:ring-offset-2 focus-visible:ring-offset-white transition-colors cursor-pointer"
                >
                    <svg
                        aria-hidden="true"
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                        {!isMuted ? (
                            <>
                                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                            </>
                        ) : (
                            <>
                                <line x1="22" y1="9" x2="16" y2="15" />
                                <line x1="16" y1="9" x2="22" y2="15" />
                            </>
                        )}
                    </svg>
                    <span>{isMuted ? 'Sound off' : 'Sound on'}</span>
                </button>
            </div>

            {/* Always-visible, accessible Skip Intro control (44px min touch target) */}
            <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-40 pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)]">
                <button
                    ref={skipBtnRef}
                    type="button"
                    onClick={() => finishIntro('skipped')}
                    aria-label="Skip intro animation"
                    className="min-h-[44px] min-w-[44px] px-4 sm:px-5 py-2.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] bg-[#18191F] text-white border border-black/15 shadow-md hover:bg-[#B7582F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7582F] focus-visible:ring-offset-2 focus-visible:ring-offset-white transition-colors cursor-pointer"
                >
                    Skip intro
                </button>
            </div>

            {/* Phase 1: Branded loading beat only while video buffers */}
            <LoadingScreen
                visible={!videoReady}
                progress={readiness}
                label="Preparing showcase"
                studioLight={true}
            />

            {/* Phase 2 & 3: Real Center Stage Video Stage */}
            <div
                ref={stageRef}
                className="relative z-10 w-full h-full max-w-[min(100vw,1600px)] flex items-center justify-center bg-white px-2 pt-14 pb-4 sm:p-0 will-change-transform"
            >
                {shouldMountVideo && (
                    <video
                        ref={videoRef}
                        className="w-full h-full max-w-full max-h-full object-contain select-none pointer-events-none"
                        muted
                        playsInline
                        autoPlay
                        preload="auto"
                        poster={VIDEO_SOURCES.poster}
                        aria-label="Center Stage studio portfolio reveal animation"
                        onLoadedMetadata={handleLoadedMetadata}
                        onCanPlay={handleCanPlay}
                        onPlaying={handlePlaying}
                        onTimeUpdate={handleTimeUpdate}
                        onEnded={handleEnded}
                        onError={handleMediaError}
                    >
                        <source
                            src={isMobileSource ? VIDEO_SOURCES.mobileWebm : VIDEO_SOURCES.desktopWebm}
                            type="video/webm"
                        />
                        <source
                            src={VIDEO_SOURCES.fallbackMp4}
                            type="video/mp4"
                            onError={handleMediaError}
                        />
                    </video>
                )}

                {/* Autoplay rejection fallback if browser blocks muted video play() */}
                {playbackBlocked && (
                    <div className="absolute inset-x-0 bottom-8 z-30 flex items-center justify-center gap-3 px-4">
                        <button
                            type="button"
                            onClick={handleManualPlay}
                            className="min-h-[44px] px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest bg-[#B7582F] text-white shadow-lg hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7582F] cursor-pointer"
                        >
                            Play intro
                        </button>
                        <button
                            type="button"
                            onClick={() => finishIntro('skipped')}
                            className="min-h-[44px] px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest bg-neutral-100 text-[#18191F] border border-neutral-300 shadow-sm hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18191F] cursor-pointer"
                        >
                            Enter portfolio
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CenterStageIntro;
