'use client';

import React from 'react';
import { FaVolumeMute, FaVolumeUp } from 'react-icons/fa';
import { useSound } from '../context/SoundContext';

const SoundToggle = ({ className = '' }) => {
    const { isMuted, toggleMute } = useSound();

    return (
        <button
            type="button"
            onClick={toggleMute}
            aria-pressed={!isMuted}
            aria-label={isMuted ? 'Enable sound effects' : 'Mute sound effects'}
            title={isMuted ? 'Sound off — click to enable' : 'Sound on — click to mute'}
            className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-full bg-white/90 dark:bg-black/80 text-[#18191F] dark:text-white border border-black/15 dark:border-white/20 shadow-md backdrop-blur-md hover:border-[#FF5E1A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:ring-offset-2 transition-colors cursor-pointer ${className}`}
        >
            {isMuted ? (
                <FaVolumeMute className="text-base" aria-hidden="true" />
            ) : (
                <FaVolumeUp className="text-base text-[#FF5E1A]" aria-hidden="true" />
            )}
            <span className="text-xs font-semibold uppercase tracking-wider">
                {isMuted ? 'Sound off' : 'Sound on'}
            </span>
        </button>
    );
};

export default SoundToggle;
