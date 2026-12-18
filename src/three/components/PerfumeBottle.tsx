import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { DoubleSide, PlaneGeometry } from 'three'
import type { Group, Mesh } from 'three'

const MODEL_PATH = '/models/noir-perfume-bottle.glb'

function LiquidSurface() {
  const surface = useRef<Mesh>(null)

  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(1.08, 0.46, 48, 24)
    plane.rotateX(-Math.PI / 2)
    return plane
  }, [])

  useFrame(({ clock }) => {
    const mesh = surface.current
    if (!mesh) return

    const animatedGeometry = mesh.geometry as PlaneGeometry
    const positions = animatedGeometry.attributes.position
    const time = clock.elapsedTime

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i)
      const z = positions.getZ(i)

      const waveA = Math.sin(x * 5.5 + time * 1.15) * 0.004
      const waveB = Math.cos(z * 8 + time * 0.85) * 0.003
      const waveC = Math.sin((x + z) * 7 - time * 0.7) * 0.002

      positions.setY(i, waveA + waveB + waveC)
    }

    positions.needsUpdate = true
    animatedGeometry.computeVertexNormals()
  })

  return (
    <mesh
      ref={surface}
      geometry={geometry}
      position={[0, 1.505, 0]}
      renderOrder={2}
    >
      <meshPhysicalMaterial
        color="#d88a32"
        roughness={0.16}
        metalness={0.04}
        clearcoat={0.95}
        clearcoatRoughness={0.1}
        side={DoubleSide}
      />
    </mesh>
  )
}

export default function PerfumeBottle() {
  const bottle = useRef<Group>(null)

  const { scene } = useGLTF(MODEL_PATH)

  const model = useMemo(() => {
    const clone = scene.clone(true)

    clone.traverse((object) => {
      const mesh = object as Mesh

      if (mesh.isMesh) {
        mesh.castShadow = true
        mesh.receiveShadow = true
      }
    })

    return clone
  }, [scene])

  useFrame(({ clock }) => {
    if (!bottle.current) return

    const time = clock.elapsedTime

    bottle.current.position.y =
      -0.81 + Math.sin(time * 1.05) * 0.055

    bottle.current.rotation.y =
      Math.sin(time * 0.18) * 0.045
  })

  return (
    <group ref={bottle} position={[0, -0.81, 0.25]}>
      <primitive object={model} scale={0.85} />
      <LiquidSurface />
    </group>
  )
}

useGLTF.preload(MODEL_PATH)
