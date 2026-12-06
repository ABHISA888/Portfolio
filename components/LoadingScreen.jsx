'use client';

import React from 'react';

/**
 * Phase A — Lightweight branded editorial loading microinteraction.
 * Dark/light theme compatible, tied to real readiness (no fake percentages).
 */
const LoadingScreen = ({ visible = true, progress = 1, label = 'Preparing workspace' }) => {
    if (!visible) return null;

    const clamped = Math.max(0.08, Math.min(1, progress));

    return (
        <div
            aria-hidden={!visible}
            className="intro-phase-a absolute inset-0 z-20 flex flex-col items-center justify-center px-6 pointer-events-none select-none"
        >
            <div className="flex flex-col items-center text-center max-w-xs w-full">
                {/* Editorial Monogram */}
                <div className="mb-5 flex items-baseline gap-1 text-3xl sm:text-4xl font-black tracking-tighter text-[#18191F] dark:text-[#F4F3F8]">
                    <span>Abhinivesh</span>
                    <span className="text-[#B7582F] dark:text-[#FF9559]">.</span>
                </div>

                {/* Delicate hairline readiness indicator */}
                <div
                    className="w-36 sm:w-44 h-[2px] rounded-full overflow-hidden bg-neutral-900/10 dark:bg-white/15"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(clamped * 100)}
                    aria-label={label}
                >
                    <div
                        className="h-full rounded-full bg-[#B7582F] dark:bg-[#FF9559] transition-[transform] duration-300 ease-out origin-left"
                        style={{ transform: `scaleX(${clamped})` }}
                    />
                </div>

                <p className="mt-3 text-[11px] font-medium tracking-[0.28em] uppercase text-neutral-600 dark:text-neutral-400">
                    {label}
                </p>
            </div>
        </div>
    );
};

export default LoadingScreen;
