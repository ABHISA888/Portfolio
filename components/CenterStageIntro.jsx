'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import LoadingScreen from './LoadingScreen';
import { useSound } from '../context/SoundContext';

gsap.registerPlugin(useGSAP);

/**
 * Center Stage-inspired Silver Laptop Entry Sequence (Issue #8).
 *
 * Phases:
 * - Phase A: Lightweight editorial loading microinteraction (tied to font/mount readiness)
 * - Phase B: Three-quarter Center Stage silver laptop unfolds to ~110 deg
 * - Phase C: Camera pushes smoothly toward the display screen
 * - Phase D: Screen crossfades seamlessly into the real DOM Hero underneath
 *
 * Approach: Custom React + CSS 3D + GSAP hardware-accelerated laptop (0 KB external
 * video/GLB overhead, dark/light theme reactive, full reduced-motion & Skip support).
 */
const CenterStageIntro = ({ onComplete, forceReplay = false, isClientReady = true }) => {
    const rootRef = useRef(null);
    const cameraRef = useRef(null);
    const lidRef = useRef(null);
    const screenContentRef = useRef(null);
    const shadowRef = useRef(null);
    const skipBtnRef = useRef(null);
    const completedRef = useRef(false);

    const [phaseAVisible, setPhaseAVisible] = useState(true);
    const [readiness, setReadiness] = useState(0.35);
    const [portraitFailed, setPortraitFailed] = useState(false);
    const [statusAnnouncement, setStatusAnnouncement] = useState('Loading portfolio introduction. Press Escape or activate Skip intro to jump straight to content.');

    const { playIntroCue } = useSound();

    const finishIntro = useCallback((reason = 'completed') => {
        if (completedRef.current) return;
        completedRef.current = true;

        try {
            sessionStorage.setItem('portfolio_intro_seen', '1');
        } catch {
            // Ignore storage errors
        }

        setStatusAnnouncement(reason === 'skipped' ? 'Intro skipped. Portfolio ready.' : 'Portfolio ready.');
        onComplete?.(reason);
    }, [onComplete]);

    // Check skip conditions once client state (including ?intro=1) is resolved
    useEffect(() => {
        if (typeof window === 'undefined' || !isClientReady) return;

        const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const saveData = Boolean(navigator.connection?.saveData);
        let seenThisSession = false;
        try {
            seenThisSession = sessionStorage.getItem('portfolio_intro_seen') === '1';
        } catch {
            seenThisSession = false;
        }

        if (prefersReduced || saveData || (!forceReplay && seenThisSession)) {
            finishIntro('bypassed');
            return;
        }

        // Tie Phase A readiness to real font + hydration readiness (capped cleanly so slow fonts don't hang)
        let active = true;
        const capTimer = window.setTimeout(() => {
            if (active) setReadiness(1);
        }, 280);

        if (document.fonts?.ready) {
            document.fonts.ready.then(() => {
                if (active) setReadiness(1);
            }).catch(() => {
                if (active) setReadiness(1);
            });
        } else {
            setReadiness(1);
        }

        return () => {
            active = false;
            window.clearTimeout(capTimer);
        };
    }, [isClientReady, forceReplay, finishIntro]);

    // Keyboard Escape-to-skip & prevent accidental scroll while intro overlay is open
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                finishIntro('skipped');
            }
        };
        window.addEventListener('keydown', handleKeyDown);

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = prevOverflow;
        };
    }, [finishIntro]);

    // GSAP Phase A -> B -> C -> D timeline with responsive framing via gsap.matchMedia()
    useGSAP(() => {
        if (!rootRef.current || !cameraRef.current || !lidRef.current || completedRef.current) return;

        const mm = gsap.matchMedia();

        mm.add(
            {
                isMobile: '(max-width: 599px)',
                isTablet: '(min-width: 600px) and (max-width: 1023px)',
                isDesktop: '(min-width: 1024px)',
                reduceMotion: '(prefers-reduced-motion: reduce)',
            },
            (context) => {
                const { isMobile, isTablet, reduceMotion } = context.conditions;

                if (reduceMotion) {
                    finishIntro('bypassed');
                    return;
                }

                // Responsive Center Stage camera framing (looks down from 3/4 angle onto silver deck)
                const startRotX = isMobile ? -14 : isTablet ? -18 : -22;
                const startRotY = isMobile ? -10 : isTablet ? -18 : -26;
                const startScale = isMobile ? 0.9 : isTablet ? 0.95 : 1;
                const zoomScale = isMobile ? 2.15 : isTablet ? 2.45 : 2.75;
                const unfoldDuration = isMobile ? 0.65 : 0.85;
                const zoomDuration = isMobile ? 0.55 : 0.72;

                gsap.set(cameraRef.current, {
                    rotateX: startRotX,
                    rotateY: startRotY,
                    scale: startScale,
                    opacity: 0,
                    y: 12,
                });

                // Closed lid (68deg folded onto deck) -> unfolds to ~110deg open (-14deg)
                gsap.set(lidRef.current, {
                    rotateX: 68,
                });

                gsap.set(screenContentRef.current, {
                    opacity: 0.15,
                });

                const tl = gsap.timeline({
                    onComplete: () => {
                        finishIntro('completed');
                    },
                });

                // Phase A: Brief editorial loading beat -> fade out Phase A & reveal studio laptop stage
                tl.to({}, { duration: 0.32 })
                    .call(() => setPhaseAVisible(false))
                    .to(
                        cameraRef.current,
                        {
                            opacity: 1,
                            y: 0,
                            duration: 0.42,
                            ease: 'power2.out',
                        },
                        'phaseB'
                    )
                    // Phase B: Silver laptop lid unfolds smoothly (Center Stage "unfold" preset)
                    .call(() => playIntroCue('open'), [], 'phaseB+=0.05')
                    .to(
                        lidRef.current,
                        {
                            rotateX: -14,
                            duration: unfoldDuration,
                            ease: 'power3.out',
                        },
                        'phaseB+=0.05'
                    )
                    .to(
                        screenContentRef.current,
                        {
                            opacity: 1,
                            duration: unfoldDuration * 0.75,
                            ease: 'power2.out',
                        },
                        'phaseB+=0.18'
                    )
                    .to(
                        shadowRef.current,
                        {
                            scale: 1.06,
                            opacity: 0.45,
                            duration: unfoldDuration,
                            ease: 'power2.out',
                        },
                        'phaseB+=0.05'
                    )
                    // Phase C: Camera pushes smoothly toward the laptop display
                    .call(() => playIntroCue('zoom'), [], 'phaseC')
                    .to(
                        cameraRef.current,
                        {
                            rotateX: 0,
                            rotateY: 0,
                            scale: zoomScale,
                            y: isMobile ? 28 : 42,
                            duration: zoomDuration,
                            ease: 'power3.inOut',
                        },
                        'phaseC'
                    )
                    .to(
                        lidRef.current,
                        {
                            rotateX: 0,
                            duration: zoomDuration * 0.8,
                            ease: 'power2.inOut',
                        },
                        'phaseC'
                    )
                    .to(
                        shadowRef.current,
                        {
                            opacity: 0,
                            duration: zoomDuration * 0.5,
                            ease: 'power1.out',
                        },
                        'phaseC'
                    )
                    // Phase D: Seamless crossfade into the real Hero DOM underneath
                    .call(() => playIntroCue('handoff'), [], 'phaseD')
                    .to(
                        rootRef.current,
                        {
                            opacity: 0,
                            duration: 0.38,
                            ease: 'power2.inOut',
                        },
                        'phaseD-=0.12'
                    );
            }
        );

        return () => mm.revert();
    }, { scope: rootRef, dependencies: [finishIntro, playIntroCue] });

    return (
        <div
            ref={rootRef}
            role="dialog"
            aria-modal="true"
            aria-label="Portfolio introduction"
            className="fixed inset-0 z-[9000] overflow-hidden flex items-center justify-center bg-[#F7F6F2] dark:bg-[#0B0D12] text-[#18191F] dark:text-[#F4F3F8] transition-colors duration-300"
        >
            {/* Studio ambient radial key light matching Center Stage clean floor studio */}
            <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_42%,#ffffff_0%,#f7f6f2_58%,#eceae2_100%)] dark:bg-[radial-gradient(circle_at_50%_42%,#1b1f2b_0%,#0b0d12_62%,#06070a_100%)]"
            />

            {/* Screen-reader live region */}
            <div className="sr-only" aria-live="polite">
                {statusAnnouncement}
            </div>

            {/* Always-visible, accessible Skip Intro control */}
            <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-40 pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)]">
                <button
                    ref={skipBtnRef}
                    type="button"
                    onClick={() => finishIntro('skipped')}
                    aria-label="Skip intro animation"
                    className="min-h-[44px] min-w-[44px] px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.18em] bg-white/90 dark:bg-[#171922]/90 text-[#18191F] dark:text-[#F4F3F8] border border-neutral-900/15 dark:border-white/15 shadow-sm hover:border-[#B7582F] dark:hover:border-[#FF9559] hover:text-[#B7582F] dark:hover:text-[#FF9559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7582F] dark:focus-visible:ring-[#FF9559] focus-visible:ring-offset-2 transition-colors cursor-pointer"
                >
                    Skip intro
                </button>
            </div>

            {/* Phase A: Lightweight editorial loading microinteraction */}
            <LoadingScreen visible={phaseAVisible} progress={readiness} label="Initializing studio" />

            {/* Phase B & C: Center Stage Silver Laptop Stage */}
            <div className="intro-stage-perspective isolate relative z-10 flex flex-col items-center justify-center w-full max-w-5xl px-4 pointer-events-none select-none">
                <div style={{ transform: 'translateZ(300px)', transformStyle: 'preserve-3d' }} className="relative z-10 flex flex-col items-center">
                <div
                    ref={cameraRef}
                    className="intro-camera-rig relative z-10 flex flex-col items-center will-change-transform"
                >
                    {/* Display Lid Assembly (hinged at bottom edge) */}
                    <div
                        ref={lidRef}
                        className="intro-laptop-lid relative w-[min(80vw,300px)] sm:w-[clamp(340px,56vw,480px)] lg:w-[clamp(440px,46vw,620px)] aspect-[16/10] rounded-t-[14px] sm:rounded-t-[18px] p-[7px] sm:p-[10px] pb-[10px] sm:pb-[13px] shadow-[0_-1px_0_rgba(255,255,255,0.6),0_18px_40px_rgba(0,0,0,0.22)] border border-neutral-400/50 dark:border-white/20"
                    >
                        {/* Top webcam notch */}
                        <div className="absolute top-[3px] sm:top-[4px] left-1/2 -translate-x-1/2 w-8 sm:w-12 h-[3px] sm:h-[4px] rounded-full bg-neutral-950/80 z-30 flex items-center justify-center">
                            <span className="w-1 h-1 rounded-full bg-neutral-700" />
                        </div>

                        {/* Screen Glass & Live Hero Preview */}
                        <div className="relative w-full h-full rounded-[8px] sm:rounded-[11px] overflow-hidden bg-neutral-50 dark:bg-black border border-black/80">
                            <div
                                ref={screenContentRef}
                                className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden bg-neutral-50 dark:bg-black"
                            >
                                {/* Subtle hero ambient blobs matching Hero.jsx */}
                                <div className="absolute -top-6 -left-6 w-1/2 h-1/2 rounded-full bg-orange-500/15 blur-2xl" />
                                <div className="absolute top-1/4 -right-6 w-2/5 h-2/5 rounded-full bg-purple-500/15 blur-2xl" />
                                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:14px_14px]" />

                                {/* Miniature Hero Typography */}
                                <div className="relative z-10 flex flex-col items-center text-center px-3">
                                    <span className="text-[clamp(1.6rem,5vw,3.75rem)] font-black uppercase tracking-tighter leading-none text-neutral-900/75 dark:text-white/75">
                                        Abhinivesh
                                    </span>
                                    <div className="mt-1.5 sm:mt-2 flex items-center gap-2">
                                        <span className="h-[2px] w-4 sm:w-8 bg-orange-500" />
                                        <span className="text-[7px] sm:text-[10px] font-light uppercase tracking-[0.28em] text-neutral-500 dark:text-neutral-400">
                                            Full Stack Developer
                                        </span>
                                        <span className="h-[2px] w-4 sm:w-8 bg-orange-500" />
                                    </div>
                                </div>

                                {/* Miniature Portrait anchored identically to Hero.jsx */}
                                {!portraitFailed && (
                                    <img
                                        src="/assets/me.png"
                                        alt=""
                                        onError={() => setPortraitFailed(true)}
                                        className="absolute bottom-0 right-[12%] h-[82%] w-auto object-contain z-20 opacity-95 drop-shadow-[0_10px_20px_rgba(0,0,0,0.25)]"
                                    />
                                )}
                                <div className="absolute inset-0 z-20 bg-gradient-to-t from-neutral-50 via-transparent to-transparent dark:from-black opacity-55" />
                            </div>

                            {/* Subtle studio display reflection */}
                            <div className="absolute inset-0 z-30 pointer-events-none bg-[linear-gradient(125deg,rgba(255,255,255,0.14)_0%,rgba(255,255,255,0.03)_35%,transparent_55%)]" />
                        </div>
                    </div>

                    {/* Machined Hinge */}
                    <div className="w-[min(74vw,278px)] sm:w-[clamp(316px,52vw,446px)] lg:w-[clamp(410px,43vw,580px)] h-[5px] sm:h-[7px] rounded-b-sm bg-gradient-to-b from-neutral-600 via-neutral-800 to-neutral-900 shadow-inner z-20" />

                    {/* Anodized Silver Base Deck */}
                    <div className="intro-laptop-base relative w-[min(86vw,324px)] sm:w-[clamp(368px,60vw,520px)] lg:w-[clamp(476px,50vw,672px)] h-[76px] sm:h-[116px] lg:h-[144px] rounded-b-[14px] sm:rounded-b-[18px] rounded-t-[4px] border border-white/60 dark:border-white/20 shadow-[0_18px_35px_rgba(0,0,0,0.28)] flex flex-col items-center justify-between px-5 sm:px-9 py-2.5 sm:py-4">
                        {/* Subtle scissor-switch keyboard well */}
                        <div className="w-full h-[54%] rounded-[5px] bg-neutral-900/85 border border-black/30 p-1 sm:p-1.5 grid grid-cols-12 gap-[2px] sm:gap-[3px]">
                            {Array.from({ length: 36 }).map((_, idx) => (
                                <span
                                    key={idx}
                                    className="rounded-[1.5px] bg-neutral-800/95 border-t border-white/10"
                                />
                            ))}
                        </div>

                        {/* Precision Glass Trackpad */}
                        <div className="w-[34%] h-[32%] rounded-[4px] sm:rounded-[6px] bg-gradient-to-b from-neutral-300/60 to-neutral-200/40 dark:from-neutral-300/40 dark:to-neutral-400/20 border border-neutral-500/25" />

                        {/* Front chamfered lip + thumb notch */}
                        <div className="absolute -bottom-[5px] sm:-bottom-[6px] left-[2%] right-[2%] h-[5px] sm:h-[6px] rounded-b-full bg-gradient-to-b from-neutral-300 to-neutral-500 dark:from-neutral-400 dark:to-neutral-600 flex justify-center">
                            <div className="w-12 sm:w-20 h-[3px] rounded-b-full bg-neutral-500/70" />
                        </div>
                    </div>
                </div>
                </div>

                {/* Studio Floor Contact Shadow placed outside 3D preserve-3d rig to prevent plane Z-intersection */}
                <div
                    ref={shadowRef}
                    aria-hidden="true"
                    className="relative z-0 -mt-1 sm:-mt-2 w-[min(86vw,330px)] sm:w-[clamp(370px,60vw,520px)] lg:w-[clamp(480px,50vw,680px)] h-7 sm:h-10 rounded-[100%] bg-black/30 dark:bg-black/75 blur-xl opacity-35 -skew-x-12"
                />
            </div>
        </div>
    );
};

export default CenterStageIntro;
