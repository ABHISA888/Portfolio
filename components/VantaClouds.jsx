// import React, { useState, useEffect, useRef } from 'react'
// import * as THREE from 'three'

// const VantaClouds = () => {
//     const [vantaEffect, setVantaEffect] = useState(null)
//     const myRef = useRef(null)

//     useEffect(() => {
//         let effect = null;
//         const initVanta = async () => {
//             if (typeof window !== 'undefined' && myRef.current) {
//                 try {
//                     const CLOUDS = (await import('vanta/dist/vanta.clouds.min')).default

//                     if (!vantaEffect) {
//                         effect = CLOUDS({
//                             el: myRef.current,
//                             THREE: THREE,
//                             mouseControls: true,
//                             touchControls: true,
//                             gyroControls: false,
//                             minHeight: 200.00,
//                             minWidth: 200.00,
//                             skyColor: 0x050510, // Dark midnight blue for depth
//                             cloudColor: 0xbf88ff, // Brighter cloud color
//                             cloudShadowColor: 0x18003a,
//                             sunColor: 0xffffff,
//                             sunGlareColor: 0x3d1a6f,
//                             sunlightColor: 0x240b4c,
//                             speed: 2.0, // Increased speed
//                         })
//                         setVantaEffect(effect)
//                     }
//                 } catch (err) {
//                     console.error("Vanta initialization failed:", err)
//                 }
//             }
//         }

//         initVanta();

//         return () => {
//             if (effect) effect.destroy()
//         }
//     }, [])

//     return <div ref={myRef} className="absolute inset-0 w-full h-full opacity-90" />
// }

// export default VantaClouds;
