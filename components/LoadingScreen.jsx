'use client';

import React from 'react';

/**
 * Phase 1 — Minimal branded initialization overlay displayed only while
 * lightweight Center Stage video media prepares for playback.
 * Tied to real media readiness (never uses fake percentage timers).
 */
const LoadingScreen = ({
    visible = true,
    progress = 0.35,
    label = 'Preparing showcase',
    studioLight = true,
}) => {
    if (!visible) return null;

    const clamped = Math.max(0.1, Math.min(1, progress));

    return (
        <div
            aria-hidden={!visible}
            className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-6 pointer-events-none select-none transition-opacity duration-300 ${
                studioLight
                    ? 'bg-white text-[#18191F]'
                    : 'bg-[#F7F6F2] dark:bg-[#0B0D12] text-[#18191F] dark:text-[#F4F3F8]'
            }`}
        >
            <div className="flex flex-col items-center text-center max-w-xs w-full">
                {/* Editorial Monogram */}
                <div className="mb-5 flex items-baseline gap-1 text-3xl sm:text-4xl font-black tracking-tighter">
                    <span>Abhinivesh</span>
                    <span className={studioLight ? 'text-[#B7582F]' : 'text-[#B7582F] dark:text-[#FF9559]'}>.</span>
                </div>

                {/* Delicate hairline readiness bar tied to actual video readiness */}
                <div
                    className={`w-36 sm:w-44 h-[2px] rounded-full overflow-hidden ${
                        studioLight ? 'bg-neutral-900/10' : 'bg-neutral-900/10 dark:bg-white/15'
                    }`}
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(clamped * 100)}
                    aria-label={label}
                >
                    <div
                        className={`h-full rounded-full transition-[transform] duration-300 ease-out origin-left ${
                            studioLight ? 'bg-[#B7582F]' : 'bg-[#B7582F] dark:bg-[#FF9559]'
                        }`}
                        style={{ transform: `scaleX(${clamped})` }}
                    />
                </div>

                <p
                    className={`mt-3 text-[11px] font-medium tracking-[0.26em] uppercase ${
                        studioLight ? 'text-neutral-600' : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                >
                    {label}
                </p>
            </div>
        </div>
    );
};

export default LoadingScreen;
