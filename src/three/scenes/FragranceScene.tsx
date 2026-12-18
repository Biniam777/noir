import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Mesh, Group } from 'three'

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
        <torusGeometry args={[1.12, 0.008, 16, 120]} />
        <meshStandardMaterial
          color="#c3a36e"
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      <mesh rotation={[0.5, 0.2, 0.35]}>
        <torusGeometry args={[1.3, 0.005, 16, 120]} />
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
        color="#100e0b"
        metalness={0.45}
        roughness={0.35}
      />
    </mesh>
  )
}

function StudioScene() {
  return (
    <>
      <color attach="background" args={['#100e0b']} />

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

      <pointLight
        position={[0, 0, 3]}
        intensity={18}
        color="#d7b77e"
      />

      <group position={[0, 0.15, 0]}>
        <RotatingRings />
      </group>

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
      camera={{ position: [0, 0.2, 6.5], fov: 38 }}
      gl={{ antialias: true, alpha: false }}
    >
      <StudioScene />
    </Canvas>
  )
}
