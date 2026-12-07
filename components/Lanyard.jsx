'use client';
import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Canvas, extend, useFrame } from '@react-three/fiber';
import { useTexture, Environment, Lightformer } from '@react-three/drei';
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint } from '@react-three/rapier';
import { MeshLineGeometry, MeshLineMaterial } from 'meshline';
import * as THREE from 'three';

// Assets
const idFront = "/assets/id front.jpg";
const idBack = "/assets/id back.jpg";

extend({ MeshLineGeometry, MeshLineMaterial });

export default function Lanyard({ position = [0, 0, 30], gravity = [0, -40, 0], fov = 20, transparent = true }) {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <div className="lanyard-wrapper">
            <Canvas
                camera={{ position: position, fov: fov }}
                dpr={[1, 1.5]}
                gl={{ alpha: transparent, powerPreference: 'high-performance' }}
                onCreated={({ gl }) => {
                    gl.setClearColor(new THREE.Color(0x000000), transparent ? 0 : 1);
                    // Handle WebGL context loss gracefully
                    const canvas = gl.domElement;
                    canvas.addEventListener('webglcontextlost', (e) => {
                        e.preventDefault();
                        console.warn('Lanyard: WebGL context lost');
                    });
                    canvas.addEventListener('webglcontextrestored', () => {
                        console.log('Lanyard: WebGL context restored');
                    });
                }}
            >
                {/* <ambientLight intensity={Math.PI} /> */}
                <Physics gravity={gravity} timeStep={1 / 60}>
                    <Band isMobile={isMobile} />
                </Physics>
                <Environment blur={0.}>
                    <Lightformer intensity={1} color="white" position={[0, -1, 5]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
                    <Lightformer intensity={0.5} color="white" position={[-1, -1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
                    <Lightformer intensity={5} color="white" position={[-10, 1, 10]} rotation={[0, Math.PI / 2, Math.PI / 3]} scale={[100, 9, 1]} />
                </Environment>
            </Canvas>
        </div>
    );
}

function Band({ maxSpeed = 50, minSpeed = 0 }) {
    const band = useRef(), fixed = useRef(), j1 = useRef(), j2 = useRef(), j3 = useRef(), card = useRef();
    const vec = new THREE.Vector3(), ang = new THREE.Vector3(), rot = new THREE.Vector3(), dir = new THREE.Vector3();
    const segmentProps = { type: 'dynamic', canSleep: true, colliders: false, angularDamping: 4, linearDamping: 4 };

    // Load Textures
    const [texFront, texBack] = useTexture([idFront, idBack]);

    // Dynamic Canvas Texture for Marquee Strap (owned and disposed by this component)
    const strapTexture = useMemo(() => {
        if (typeof document === 'undefined') return null;
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');

        // Background
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, 1024, 64);

        // Text
        ctx.fillStyle = 'white';
        ctx.font = 'bold 32px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ABHINIVESH   •   DEVELOPER   •   CREATIVE   •   DESIGNER   •   ', 512, 32);

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(4, 1);
        return tex;
    }, []);

    // Configure ID Card Textures on cloned instances so shared cached hook textures remain immutable.
    const [configuredFront, configuredBack] = useMemo(() => {
        const configureTexture = (sourceTex) => {
            if (!sourceTex) return null;
            const cloned = sourceTex.clone();
            cloned.center.set(0.5, 0.5);
            cloned.rotation = 0;
            cloned.colorSpace = THREE.SRGBColorSpace;
            cloned.needsUpdate = true;
            return cloned;
        };
        return [configureTexture(texFront), configureTexture(texBack)];
    }, [texFront, texBack]);

    useEffect(() => {
        return () => {
            configuredFront?.dispose();
            configuredBack?.dispose();
        };
    }, [configuredFront, configuredBack]);

    useEffect(() => {
        return () => {
            strapTexture?.dispose();
        };
    }, [strapTexture]);

    const [curve] = useState(() => new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]));
    const [dragged, drag] = useState(false);
    const [hovered, hover] = useState(false);

    useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1]);
    useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1]);
    useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1]);
    useSphericalJoint(j3, card, [[0, 0, 0], [0, 1.45, 0]]);

    useEffect(() => {
        if (hovered) {
            document.body.style.cursor = dragged ? 'grabbing' : 'grab';
            return () => void (document.body.style.cursor = 'auto');
        }
    }, [hovered, dragged]);

    useFrame((state, delta) => {
        // Safety check for physics interval
        const dt = Math.min(delta, 0.1);

        if (dragged) {
            vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
            dir.copy(vec).sub(state.camera.position).normalize();
            vec.add(dir.multiplyScalar(state.camera.position.length()));
            [card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());

            // NaN Check for Dragging
            if (!isNaN(vec.x) && !isNaN(vec.y) && !isNaN(vec.z)) {
                card.current?.setNextKinematicTranslation({ x: vec.x - dragged.x, y: vec.y - dragged.y, z: vec.z - dragged.z });
            }
        }
        if (fixed.current && card.current) {
            [j1, j2].forEach((ref) => {
                if (ref.current) {
                    if (!ref.current.lerped) ref.current.lerped = new THREE.Vector3().copy(ref.current.translation());

                    const translation = ref.current.translation();
                    // Safety check for translation NaN
                    if (isNaN(translation.x) || isNaN(translation.y) || isNaN(translation.z)) return;

                    const clampedDistance = Math.max(0.1, Math.min(1, ref.current.lerped.distanceTo(translation)));
                    ref.current.lerped.lerp(translation, dt * (minSpeed + clampedDistance * (maxSpeed - minSpeed)));
                }
            });

            // Ensure points are valid before setting
            const p0 = j3.current.translation();
            const p1 = j2.current.lerped;
            const p2 = j1.current.lerped;
            const p3 = fixed.current.translation();

            if (
                !isNaN(p0.x) && !isNaN(p1.x) && !isNaN(p2.x) && !isNaN(p3.x)
            ) {
                curve.points[0].copy(p0);
                curve.points[1].copy(p1);
                curve.points[2].copy(p2);
                curve.points[3].copy(p3);

                if (band.current && band.current.geometry) {
                    band.current.geometry.setPoints(curve.getPoints(32));
                }
            }

            ang.copy(card.current.angvel());
            rot.copy(card.current.rotation());
            if (!isNaN(ang.x) && !isNaN(rot.y)) {
                card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z });
            }
        }
    });

    return (
        <>
            <group position={[0, 4, 0]}>
                <RigidBody ref={fixed} {...segmentProps} type="fixed" />
                <RigidBody position={[0.5, 0, 0]} ref={j1} {...segmentProps}>
                    <BallCollider args={[0.1]} />
                </RigidBody>
                <RigidBody position={[1, 0, 0]} ref={j2} {...segmentProps}>
                    <BallCollider args={[0.1]} />
                </RigidBody>
                <RigidBody position={[1.5, 0, 0]} ref={j3} {...segmentProps}>
                    <BallCollider args={[0.1]} />
                </RigidBody>
                <RigidBody position={[2, 0, 0]} ref={card} {...segmentProps} type={dragged ? 'kinematicPosition' : 'dynamic'}>
                    <CuboidCollider args={[0.8, 1.125, 0.01]} />
                    <group
                        scale={2.25}
                        position={[0, -1.2, -0.05]}
                        onPointerOver={() => hover(true)}
                        onPointerOut={() => hover(false)}
                        onPointerUp={(e) => (e.target.releasePointerCapture(e.pointerId), drag(false))}
                        onPointerDown={(e) => (
                            e.target.setPointerCapture(e.pointerId),
                            drag(new THREE.Vector3().copy(e.point).sub(vec.copy(card.current.translation())))
                        )}
                    >
                        {/* White Border / Card Body */}
                        <mesh>
                            <boxGeometry args={[1.0, 1.5, 0.01]} />
                            <meshStandardMaterial color="white" roughness={0.5} />
                        </mesh>

                        {/* Inner Dark Card */}
                        <mesh position={[0, 0, 0.001]}>
                            <boxGeometry args={[0.92, 1.42, 0.041]} />
                            <meshStandardMaterial color="#111" />
                        </mesh>

                        {/* Front Image */}
                        <mesh position={[0, 0, 0.022]}>
                            <planeGeometry args={[0.9, 1.4]} />
                            <meshStandardMaterial map={configuredFront} transparent />
                        </mesh>

                        {/* Back Image */}
                        <mesh position={[0, 0, -0.022]} rotation={[0, Math.PI, 0]}>
                            <planeGeometry args={[0.9, 1.4]} />
                            <meshStandardMaterial map={configuredBack} transparent />
                        </mesh>

                        {/* Clip */}
                        <mesh position={[0, 0.8, 0]}>
                            <boxGeometry args={[0.3, 0.15, 0.06]} />
                            <meshStandardMaterial color="#ffffff" metalness={1} roughness={0.2} />
                        </mesh>

                    </group>
                </RigidBody>
            </group>
            {strapTexture && (
                <mesh ref={band}>
                    <meshLineGeometry />
                    <meshLineMaterial
                        color="white"
                        depthTest={false}
                        resolution={[1000, 1000]}
                        lineWidth={0.6}
                        useMap
                        map={strapTexture}
                        repeat={[-5, 1]}
                    />
                </mesh>
            )}
        </>
    );
}
