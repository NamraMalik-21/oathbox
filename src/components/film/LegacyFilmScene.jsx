import { useEffect, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, Sparkles } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { C, KEYS, sampleKeys } from './shared'
import { Logo3D, LifeJourney, DigitalObjects } from './Story'
import { Vault, Recipient, DigitalKey, Reveal } from './Vault'

function Rig() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const pos = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    camera.fov = size.width / size.height < 1 ? 70 : 50
    camera.updateProjectionMatrix()
  }, [camera, size])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    sampleKeys(KEYS, 'p', t, pos)
    sampleKeys(KEYS, 'l', t, look)
    camera.position.set(
      pos.x + state.pointer.x * 0.6,
      pos.y + state.pointer.y * 0.35 + Math.sin(t * 0.6) * 0.04,
      pos.z
    )
    camera.lookAt(look)
  })
  return null

}

function Floor() {
  return (
    <>
      <gridHelper args={[240, 120, '#3b2d9a', '#16163d']} position={[0, -3.8, -60]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.82, -60]}>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color="#05060f" metalness={0.95} roughness={0.2} />
      </mesh>
    </>
  )
}

export default function LegacyFilmScene() {
  return (
    <Canvas
      camera={{ position: [0, 0.6, 14], fov: 50, near: 0.1, far: 200 }}
      dpr={[1, 1.75]}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#04050d']} />
      <fog attach="fog" args={['#04050d', 12, 62]} />
      <ambientLight intensity={0.25} />

      <Environment resolution={256}>
        <Lightformer form="rect" intensity={4} color={C.violet} position={[-5, 3, 4]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={4} color={C.cyan} position={[5, -1, 4]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={3} color={C.magenta} position={[0, 5, -5]} scale={[6, 2, 1]} />
      </Environment>

      <Floor />

      <Logo3D />
      <LifeJourney />
      <DigitalObjects />
      <Vault />
      <Recipient />
      <DigitalKey />
      <Reveal />

      <Sparkles count={260} scale={[26, 9, 90]} position={[0, 0, -30]} size={3} speed={0.25} opacity={0.6} color="#9fb4ff" />
      <Sparkles count={60} scale={[8, 6, 6]} position={[0, 0, -58]} size={5} speed={0.4} color={C.magenta} />

      <Rig />

      {/* If the glow package fails to install, delete this whole block */}
      <EffectComposer multisampling={4}>
        <Bloom intensity={1.1} luminanceThreshold={0.55} luminanceSmoothing={0.4} mipmapBlur />
        <Vignette offset={0.25} darkness={0.9} />
      </EffectComposer>
    </Canvas>
  )
}