'use client';
import React, { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { Float, OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "../context/ThemeContext"; // Import useTheme

const skills = [
    "React", "Three.js", "Tailwind", "Python", "Node.js",
    "JavaScript", "TypeScript", "SQL", "Framer Motion", "Git",
    "UI/UX", "Next.js", "Vite", "MongoDB", "C++", "HTML", "CSS"
];

const Word = ({ children, position }) => {
    const color = new THREE.Color();
    const fontProps = {
        fontSize: 2.5,
        letterSpacing: -0.05,
        lineHeight: 1,
        "material-toneMapped": false
    };

    return (
        <Float floatIntensity={5} rotationIntensity={1}>
            {/* Simple Text Mesh - using a basic mesh for now to avoid loading external fonts if possible, 
           but R3F usually needs a font file for Text3D. 
           However, drei's <Text> (sdf) works well with default fonts from Google. 
           We'll simply simulate "floating particles" if Text is tricky without font url, 
           BUT standard Drei Text often defaults gracefully or we can use a standard URL.
           Let's use a standard 3D approach: Sprites or simple text if we can trust the default.
           
           Actually, to be safe and "Pro", I'll use a Spherical distribution of simple HTML overlays 
           or just pure Canvas drawing if I want to be 100% sure it works without external assets.
           
           Refining plan: Use 'Html' from @react-three/drei to mix DOM text with 3D. 
           It is cleaner and easier to style.
       */}
        </Float>
    )
}


// Re-implementing with a simpler, robust "Tag Cloud" using Html from Drei.
// This mixes the 3D positioning with CSS styling.
import { Html } from "@react-three/drei";

const SkillCloud = () => {
    const { theme } = useTheme();
    const fogColor = theme === 'dark' ? '#000' : '#fafafa'; // neutral-50 equivalent

    return (
        <div className="w-full h-[400px] md:h-[600px] cursor-grab active:cursor-grabbing">
            <Canvas camera={{ position: [0, 0, 10], fov: 50 }}>
                <fog attach="fog" args={[fogColor, 10, 25]} />
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} />

                <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

                <group>
                    {skills.map((skill, i) => (
                        <CloudWord key={i} word={skill} index={i} total={skills.length} />
                    ))}
                </group>
            </Canvas>
        </div>
    );
};

const CloudWord = ({ word, index, total }) => {
    // Spherical distribution
    const phi = Math.acos(-1 + (2 * index) / total);
    const theta = Math.sqrt(total * Math.PI) * phi;

    const radius = 6;
    const x = radius * Math.cos(theta) * Math.sin(phi);
    const y = radius * Math.sin(theta) * Math.sin(phi);
    const z = radius * Math.cos(phi);

    return (
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
            <Html position={[x, y, z]} center distanceFactor={12} zIndexRange={[100, 0]}>
                <div
                    className="px-3 py-1 bg-white/80 dark:bg-white/5 backdrop-blur-md border border-neutral-200 dark:border-white/10 rounded-full text-neutral-900 dark:text-white text-sm font-bold whitespace-nowrap select-none hover:bg-orange-500 hover:scale-110 transition-all duration-300 dark:hover:bg-orange-500 hover:text-white"
                    style={{ boxShadow: '0 0 10px rgba(0,0,0,0.1)' }}
                >
                    {word}
                </div>
            </Html>
        </Float>
    );
};

const Skills = () => {
    return (
        <section className="relative w-full py-24 bg-neutral-50 dark:bg-black transition-colors duration-300 overflow-hidden">
            <div className="container mx-auto px-6">
                <h2 className="text-4xl md:text-6xl font-bold text-center mb-12 text-neutral-900 dark:text-white transition-colors duration-300">
                    <span className="bg-clip-text text-transparent bg-gradient-to-b from-neutral-900 to-neutral-500 dark:from-white dark:to-neutral-500">
                        Technological Universe
                    </span>
                </h2>

                <p className="text-center text-gray-600 dark:text-gray-400 mb-8 max-w-lg mx-auto transition-colors duration-300">
                    Explore the galaxy of tools and technologies I use to bring ideas to life. Drag to rotate.
                </p>
            </div>

            <div className="w-full">
                <SkillCloud />
            </div>
        </section>
    );
};

export default Skills;
