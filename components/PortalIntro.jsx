/**
 * @deprecated Legacy 400vh GLB portal intro detached from startup path in Issue #8.
 * Replaced by CenterStageIntro.jsx; kept temporarily pending asset removal approval.
 */
"use client";
import React, { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, ContactShadows, PerspectiveCamera } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import PCDesk from "./PCDesk";
import { useSound } from "../context/SoundContext";

gsap.registerPlugin(ScrollTrigger);

function SceneController({ cameraState, lookAtState }) {
    const { camera } = useThree();

    useFrame(() => {
        // Update Camera Position
        camera.position.set(cameraState.current.x, cameraState.current.y, cameraState.current.z);

        // Update Camera LookAt
        camera.lookAt(lookAtState.current.x, lookAtState.current.y, lookAtState.current.z);
        camera.updateProjectionMatrix();
    });

    return null;
}

const PortalIntro = ({ onComplete }) => {
    const containerRef = useRef(null);
    const { playSound } = useSound();
    const triggerFired = useRef(false);

    // Mutable state for GSAP to animate (avoiding React renders)
    const cameraState = useRef({ x: 0, y: 150, z: 400 });
    const lookAtState = useRef({ x: 0, y: 80, z: 0 });
    const lightRef = useRef();

    useGSAP(() => {
        if (!containerRef.current) return;

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: containerRef.current,
                start: "top top",
                end: "+=400%", // Scroll distance
                scrub: 1,
                pin: true,
                onUpdate: (self) => {
                    // Trigger completion at very end
                    if (self.progress > 0.99 && !triggerFired.current) {
                        triggerFired.current = true;
                        playSound('/assets/mixkit-movie-trailer-epic-impact-2908.wav', 0.9);
                        onComplete();
                    }
                }
            }
        });

        // Animate Camera Position: Zoom into the Monitor
        // Monitor is at roughly [0.64, 92, -15]. We stop at z=20 to fill screen.
        tl.to(cameraState.current, {
            x: 0.639,
            y: 92.189,
            z: 20,
            ease: "power2.inOut",
            duration: 1
        }, 0);

        // Animate LookAt: Focus precisely on monitor center
        tl.to(lookAtState.current, {
            x: 0.639,
            y: 92.189,
            z: -15.493,
            ease: "power2.inOut",
            duration: 1
        }, 0);

        // Animate Light: Increase intensity as we "enter" the portal
        if (lightRef.current) {
            tl.to(lightRef.current, {
                intensity: 8,
                distance: 50,
                angle: 0.5,
                ease: "power1.in",
                duration: 1
            }, 0);
        }

    }, { scope: containerRef });

    return (
        <div ref={containerRef} className="h-[400vh] w-full bg-black relative z-[9999]">
            <div className="sticky top-0 h-screen w-full overflow-hidden">
                <Canvas
                    shadows
                    dpr={[1, 1.5]}
                    gl={{
                        powerPreference: 'high-performance',
                        antialias: true,
                    }}
                    onCreated={({ gl }) => {
                        // Handle WebGL context loss gracefully
                        const canvas = gl.domElement;
                        canvas.addEventListener('webglcontextlost', (e) => {
                            e.preventDefault();
                            console.warn('PortalIntro: WebGL context lost');
                        });
                        canvas.addEventListener('webglcontextrestored', () => {
                            console.log('PortalIntro: WebGL context restored');
                        });
                    }}
                >
                    <PerspectiveCamera makeDefault position={[0, 150, 400]} fov={50} />
                    <SceneController cameraState={cameraState} lookAtState={lookAtState} />

                    {/* Warm Studio Lights */}
                    <ambientLight intensity={0.5} />
                    <spotLight
                        ref={lightRef}
                        position={[100, 150, 100]}
                        angle={0.15}
                        penumbra={1}
                        intensity={2}
                        color="#ff8530"
                        castShadow
                    />

                    <PCDesk />

                    <Environment preset="city" />
                    <ContactShadows opacity={0.4} scale={200} blur={1} far={10} resolution={256} color="#000000" />
                </Canvas>

                {/* Helper text */}
                <div className="absolute bottom-10 left-0 w-full text-center pointer-events-none animate-pulse">
                    <p className="text-white/50 text-sm uppercase tracking-[0.3em]">Scroll to Enter System</p>
                </div>
            </div>
        </div>
    );
};

export default PortalIntro;
