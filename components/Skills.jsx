'use client';
import React, { useSyncExternalStore } from "react";
import { Canvas } from "@react-three/fiber";
import { Float, OrbitControls, Stars, Html } from "@react-three/drei";
import { useTheme } from "../context/ThemeContext";

const skills = [
    "React", "Three.js", "Tailwind", "Python", "Node.js",
    "JavaScript", "TypeScript", "SQL", "Framer Motion", "Git",
    "UI/UX", "Next.js", "Vite", "MongoDB", "C++", "HTML", "CSS"
];

const desktopCloudMedia = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
function subscribeCloudMedia(cb) {
    if (typeof window === "undefined") return () => {};
    const mq = window.matchMedia(desktopCloudMedia);
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
}
function getCloudMediaSnapshot() {
    if (typeof window === "undefined") return false;
    return window.matchMedia(desktopCloudMedia).matches;
}

const SkillCloud = () => {
    const { theme } = useTheme();
    const fogColor = theme === 'dark' ? '#000' : '#fafafa';

    return (
        <div className="w-full h-[460px] lg:h-[580px] cursor-grab active:cursor-grabbing">
            <Canvas camera={{ position: [0, 0, 12], fov: 50 }} dpr={[1, 1.5]}>
                <fog attach="fog" args={[fogColor, 10, 25]} />
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} />

                <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
                <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />

                <group>
                    {skills.map((skill, i) => (
                        <CloudWord key={skill} word={skill} index={i} total={skills.length} />
                    ))}
                </group>
            </Canvas>
        </div>
    );
};

const CloudWord = ({ word, index, total }) => {
    const phi = Math.acos(-1 + (2 * index) / total);
    const theta = Math.sqrt(total * Math.PI) * phi;

    const radius = 5.5;
    const x = radius * Math.cos(theta) * Math.sin(phi);
    const y = radius * Math.sin(theta) * Math.sin(phi);
    const z = radius * Math.cos(phi);

    return (
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
            <Html position={[x, y, z]} center distanceFactor={12} zIndexRange={[100, 0]}>
                <div
                    className="px-3 py-1 bg-white/85 dark:bg-white/5 backdrop-blur-md border border-neutral-200 dark:border-white/10 rounded-full text-neutral-900 dark:text-white text-sm font-bold whitespace-nowrap select-none hover:bg-orange-500 hover:scale-110 transition-all duration-300 dark:hover:bg-orange-500 hover:text-white"
                    style={{ boxShadow: '0 0 10px rgba(0,0,0,0.1)' }}
                >
                    {word}
                </div>
            </Html>
        </Float>
    );
};

const SkillGridFallback = () => (
    <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-xl mx-auto px-4" aria-label="Technical skills">
        {skills.map((skill) => (
            <li
                key={skill}
                className="min-h-[44px] flex items-center justify-center px-4 py-2.5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-white/10 text-neutral-900 dark:text-white text-sm font-bold text-center shadow-sm dark:shadow-none"
            >
                {skill}
            </li>
        ))}
    </ul>
);

const Skills = () => {
    const showDesktopCloud = useSyncExternalStore(subscribeCloudMedia, getCloudMediaSnapshot, () => false);

    return (
        <section className="relative w-full py-[var(--space-section-y)] bg-neutral-50 dark:bg-black transition-colors duration-300 overflow-hidden">
            <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
                <h2 className="text-[length:var(--type-section)] font-bold text-center mb-6 sm:mb-10 text-neutral-900 dark:text-white transition-colors duration-300 leading-tight">
                    <span className="bg-clip-text text-transparent bg-gradient-to-b from-neutral-900 to-neutral-500 dark:from-white dark:to-neutral-500">
                        Technological Universe
                    </span>
                </h2>

                <p className="text-center text-gray-600 dark:text-gray-400 mb-8 sm:mb-10 max-w-lg mx-auto text-sm sm:text-base transition-colors duration-300">
                    {showDesktopCloud
                        ? "Explore the galaxy of tools and technologies I use to bring ideas to life. Drag to rotate."
                        : "Core tools and technologies I use to design and ship full-stack digital products."}
                </p>
            </div>

            <div className="w-full">
                {showDesktopCloud ? <SkillCloud /> : <SkillGridFallback />}
            </div>
        </section>
    );
};

export default Skills;
