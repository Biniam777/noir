import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import type { Mesh, Group } from 'three'
import PerfumeBottle from '../components/PerfumeBottle'

function RotatingRings() {
  const group = useRef<Group>(null)

  useFrame((state, delta) => {
    if (!group.current) return

    group.current.rotation.y += delta * 0.18
    group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.3) * 0.08
  })

  return (
    <group ref={group}>
      <mesh>
        <torusGeometry args={[0.91, 0.007, 16, 160]} />
        <meshStandardMaterial
          color="#c3a36e"
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      <mesh rotation={[0.5, 0.2, 0.35]}>
        <torusGeometry args={[1.02, 0.005, 16, 160]} />
        <meshStandardMaterial
          color="#8c7046"
          metalness={0.85}
          roughness={0.3}
        />
      </mesh>
    </group>
  )
}

function Pedestal() {
  const pedestal = useRef<Mesh>(null)

  useFrame((state) => {
    if (!pedestal.current) return

    pedestal.current.rotation.y =
      Math.sin(state.clock.elapsedTime * 0.25) * 0.035
  })

  return (
    <group position={[0, -1.05, 0]}>
      <mesh ref={pedestal} castShadow receiveShadow>
        <cylinderGeometry args={[0.95, 1.05, 0.48, 96]} />
        <meshStandardMaterial
          color="#24201a"
          metalness={0.75}
          roughness={0.27}
        />
      </mesh>

      <mesh position={[0, 0.245, 0]}>
        <cylinderGeometry args={[0.94, 0.94, 0.025, 96]} />
        <meshStandardMaterial
          color="#b69a69"
          metalness={0.95}
          roughness={0.2}
        />
      </mesh>
    </group>
  )
}

function StudioFloor() {
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -1.31, 0]}
      receiveShadow
    >
      <planeGeometry args={[200, 200]} />
      <meshStandardMaterial
        color="#15120e"
        metalness={0.18}
        roughness={0.6}
      />
    </mesh>
  )
}

function StudioScene() {
  return (
    <>
      <color attach="background" args={['#100e0b']} />
      <fog attach="fog" args={['#100e0b', 5, 18]} />

      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={4}
          color="#fff1d8"
          position={[-3, 2, 2]}
          scale={[2, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={5}
          color="#ffffff"
          position={[3, 1, 1]}
          scale={[1.5, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3}
          color="#d9b77e"
          position={[0, 3, -3]}
          scale={[4, 2, 1]}
        />
      </Environment>

      <ambientLight intensity={0.55} />

      <spotLight
        position={[3, 5, 4]}
        angle={0.42}
        penumbra={1}
        intensity={85}
        color="#f3d5a0"
        castShadow
      />

      <spotLight
        position={[-4, 2, -2]}
        angle={0.55}
        penumbra={1}
        intensity={55}
        color="#a7834d"
      />

      <spotLight
        position={[-3, 1.5, 3]}
        angle={0.3}
        penumbra={1}
        intensity={45}
        color="#fff0d8"
      />

      <spotLight
        position={[3, 2, 2]}
        angle={0.35}
        penumbra={1}
        intensity={60}
        color="#d8b77e"
      />

      <pointLight
        position={[0, 0, 3]}
        intensity={18}
        color="#d7b77e"
      />

      <group position={[0, 0.33, -0.15]}>
        <RotatingRings />
      </group>

      <PerfumeBottle />
      <Pedestal />
      <StudioFloor />
    </>
  )
}

export default function FragranceScene() {
  return (
    <Canvas
      className="scene-canvas"
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.45, 6.5], fov: 38 }}
      gl={{ antialias: true, alpha: false }}
    >
      <StudioScene />

      <OrbitControls
        makeDefault
        target={[0, 0.45, 0]}
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        enableZoom
        minDistance={2.8}
        maxDistance={9}
        minPolarAngle={0.05}
        maxPolarAngle={Math.PI - 0.05}
        rotateSpeed={0.85}
        zoomSpeed={0.8}
      />
    </Canvas>
  )
}
