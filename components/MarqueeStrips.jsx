'use client';
import React from "react";

// The White Strip (Background Layer)
export const WhiteStrip = ({ skills }) => {
  return (
    // Z-Index 10: Lowest layer
    <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
      <div
        className="absolute top-[2%] left-[-10%] w-[120%] h-24 bg-white rotate-[15deg]
                   shadow-[0_0_50px_rgba(255,255,255,0.3)]
                   flex items-center overflow-hidden border-y-4 border-black origin-top-left"
      >
        <MarqueeLine skills={skills} textColor="text-black" animation="animate-marquee" />
      </div>
    </div>
  );
};

// The Dark Strip (Foreground Layer)
export const DarkStrip = ({ skills }) => {
  return (
    // Z-Index 30: Highest layer (Above Image)
    <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden">
      <div
        className="absolute bottom-[0%] left-[-10%] w-[120%] h-24 bg-neutral-900/95 backdrop-blur-sm
                   rotate-[-7deg] border-neutral-600
                   flex items-center overflow-hidden origin-bottom-left"
      >
        <MarqueeLine skills={skills} textColor="text-white" animation="animate-marquee2" />
      </div>
    </div>
  );
};

// Helper Component
const MarqueeLine = ({ skills, textColor, animation }) => {
  return (
    <div className={`flex whitespace-nowrap ${animation}`}>
      {[...Array(2)].map((_, i) => (
        <div key={i} className="flex items-center">
          {skills.map((skill, index) => (
            <span
              key={index}
              className={`flex items-center text-sm sm:text-xl md:text-3xl lg:text-4xl font-bold uppercase tracking-widest px-4 md:px-8 ${textColor}`}
            >
              {skill}
              <span className="w-2 h-2 md:w-3 md:h-3 bg-orange-500 rounded-full ml-4 md:ml-8 inline-block" />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};
