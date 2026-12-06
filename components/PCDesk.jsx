/**
 * @deprecated Legacy 3D PC desk model detached from startup path in Issue #8.
 * Retained temporarily pending asset cleanup approval in Issue #11.
 */
import React from 'react'
import { useGLTF, Html } from '@react-three/drei'

export default function PCDesk(props) {
  const { nodes, materials } = useGLTF('/assets/pc_desk_intro.glb')
  return (
    <group {...props} dispose={null}>
      <mesh geometry={nodes.Table_White_Wood_0.geometry} material={materials.White_Wood} position={[0.639, 75.69, -0.175]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Metalic_Legs_Metal_0.geometry} material={materials.Metal} position={[0.639, 81.134, -22.939]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Table_Top_White_Wood_0.geometry} material={materials.White_Wood} position={[0.639, 90.089, -22.432]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Table_Desk_Wooden_Stand_0.geometry} material={materials.Wooden_Stand} position={[0.639, 82.002, 11.643]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Cap_Stand_Wooden_Stand_0.geometry} material={materials.Wooden_Stand} position={[45.701, 81.134, 1.479]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Cup_Cup_0.geometry} material={materials.material} position={[45.701, 81.464, 1.479]} rotation={[-Math.PI / 2, 0, 0]} />

      {/* Monitor Display with Portal */}
      <mesh geometry={nodes.Display_Display_0.geometry} material={materials.Display} position={[0.639, 92.189, -15.493]} rotation={[-Math.PI / 2, 0, 0]}>
        <Html
          transform
          occlude
          distanceFactor={12}
          position={[0, 0, 0.1]}
          style={{
            width: '1280px',
            height: '720px',
            background: 'black',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            userSelect: 'none'
          }}
        >
          <div className="portfolio-screen-content text-center">
            <h1 style={{ color: 'white', fontSize: '100px', fontWeight: '900', letterSpacing: '0.1em' }}>ABHINIVESH</h1>
            <p style={{ color: '#aaa', fontSize: '24px', marginTop: '10px' }}>FULL STACK DEVELOPER</p>
          </div>
        </Html>
      </mesh>

      <mesh geometry={nodes.Keyboard_Keyboard_0.geometry} material={materials.Keyboard} position={[-4.212, 81.175, 15.826]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Organizer_Wooden_Organizer_0.geometry} material={materials.Wooden_Organizer} position={[0.639, 81.705, 3.618]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Plastic_Organizer_02_White_Plastic_0.geometry} material={materials.White_Plastic} position={[-13.888, 82.067, 3.618]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Plastic_Organizer_01_White_Plastic_0.geometry} material={materials.White_Plastic} position={[15.165, 82.067, 3.618]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Pen_Stand_White_Plastic_0.geometry} material={materials.White_Plastic} position={[-2.453, 83.756, 3.618]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Smartphone_Smartphone_0.geometry} material={materials.Smartphone} position={[0.631, 82.067, 5.366]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Book_02_Book_02_0.geometry} material={materials.Book_02} position={[-47.441, 81.134, 12.453]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Book_03_Book_03_0.geometry} material={materials.Book_03} position={[-47.332, 82.863, 12.689]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Book_01_Book_01_0.geometry} material={materials.Book_01} position={[41.685, 81.134, 14.994]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Speaker_01_Speaker_0.geometry} material={materials.Speaker} position={[46.928, 92.204, -21.663]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Golden_Pen_Pens_0.geometry} material={materials.Pens} position={[0.623, 83.009, 1.558]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Pen_02_Pens_0.geometry} material={materials.Pens} position={[14.469, 82.316, 1.763]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Pen_01_Pens_0.geometry} material={materials.Pens} position={[14.934, 82.316, 1.665]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Chair_Chair_0.geometry} material={materials.Chair} position={[3.154, 0, 47.713]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Mouse_Mouse_0.geometry} material={materials.Mouse} position={[18.844, 81.705, 15.421]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Phone_Stand_White_Plastic_0.geometry} material={materials.White_Plastic} position={[0.631, 82.067, 5.366]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={nodes.Speaker_02_Speaker_0.geometry} material={materials.Speaker} position={[-45.436, 92.204, -21.663]} rotation={[-Math.PI / 2, 0, 0]} />
    </group>
  )
}
