import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Edges, Html, Line } from '@react-three/drei'
import * as THREE from 'three'
import { C, T, ease, seg, clamp, Card, STAGES } from './shared'

const VZ = -62
const OPEN = 1.9
const HOLO = new THREE.Vector3(6.8, 0.5, -56.5)
const HANDLE = new THREE.Vector3(0, 0, VZ + 0.7)

const CYAN = new THREE.Color(C.cyan)
const MAGENTA = new THREE.Color(C.magenta)
const MINT = new THREE.Color(C.mint)
const AMBER = new THREE.Color(C.amber)

/* ---------- Scene 4: the vault ---------- */

export function Vault() {
  const root = useRef()
  const hinge = useRef()
  const handle = useRef()
  const bolts = useRef([])
  const rimMat = useRef()
  const rimLight = useRef()
  const innerLight = useRef()
  const backMat = useRef()
  const statusMat = useRef()
  const beamMat = useRef()
  const ringMat = useRef()

  useFrame((state) => {

    const t = state.clock.elapsedTime
    root.current.scale.setScalar(Math.max(ease(seg(t, 12.5, 14.5)), 0.0001))

    const close = ease(seg(t, T.doorClose[0], T.doorClose[1]))
    const open = ease(seg(t, T.doorOpen[0], T.doorOpen[1]))
    hinge.current.rotation.y = t < T.doorOpen[0] ? -OPEN * (1 - close) : -OPEN * open

    const ext = ease(seg(t, T.boltsOut[0], T.boltsOut[1]))
    const ret = ease(seg(t, T.unlock[0] + 0.6, T.unlock[1]))
    const b = ext - ret
    bolts.current.forEach((m, i) => {
      if (!m) return
      const a = (i / 8) * Math.PI * 2
      const r = 2.7 + 0.55 * b
      m.position.set(Math.cos(a) * r, Math.sin(a) * r, 0)
      m.rotation.z = a
    })

    const spinIn = ease(seg(t, T.doorClose[1], T.boltsOut[1] + 0.2))
    const spinOut = ease(seg(t, T.unlock[0], T.unlock[1]))
    handle.current.rotation.z = (spinIn - spinOut) * Math.PI * 2

    const lock = ease(seg(t, T.boltsOut[1], T.boltsOut[1] + 0.3))
    const unl = ease(seg(t, T.unlock[1] - 0.3, T.unlock[1] + 0.5))
    statusMat.current.emissive.copy(CYAN).lerp(MAGENTA, lock).lerp(MINT, unl)
    ringMat.current.color.copy(CYAN).lerp(MAGENTA, lock).lerp(MINT, unl)

    const f1 = t > T.lockFlash ? Math.exp(-(t - T.lockFlash) * 3) : 0
    const f2 = t > T.unlock[1] ? Math.exp(-(t - T.unlock[1]) * 2.5) : 0
    rimLight.current.intensity = 10 + (f1 + f2) * 90
    rimMat.current.emissiveIntensity = 1 + (f1 + f2) * 4


    const pre = t < T.doorOpen[0] ? 1 - close : 0
    innerLight.current.intensity = pre * 10 + open * 90
    innerLight.current.color.copy(CYAN).lerp(AMBER, open)
    backMat.current.emissive.copy(CYAN).lerp(AMBER, open)
    backMat.current.emissiveIntensity = pre * 0.8 + open * 2.5
    beamMat.current.opacity = 0.5 * open
  })

  return (
    <group ref={root} position={[0, 0, VZ]} scale={0.0001}>
      {/* outer body */}
      <mesh position={[0, 0, -1.3]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[3.75, 3.75, 2.6, 64, 1, true]} />
        <meshStandardMaterial color="#171d36" metalness={0.9} roughness={0.28} />
      </mesh>
      {/* inner wall */}
      <mesh position={[0, 0, -1.3]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[3, 3, 2.6, 64, 1, true]} />
        <meshStandardMaterial color="#0a0e1f" side={THREE.BackSide} emissive={C.cyan} emissiveIntensity={0.05} metalness={0.8} roughness={0.4} />
      </mesh>
      {/* front plate */}
      <mesh>
        <ringGeometry args={[3, 3.75, 64]} />
        <meshStandardMaterial color="#1b2240" metalness={0.95} roughness={0.25} side={THREE.DoubleSide} />
      </mesh>
      {/* neon rim */}
      <mesh position={[0, 0, 0.03]}>
        <torusGeometry args={[3.15, 0.1, 16, 96]} />
        <meshStandardMaterial ref={rimMat} color="#111" emissive={C.cyan} emissiveIntensity={1} />
      </mesh>
      {/* back wall */}
      <mesh position={[0, 0, -2.55]}>

        <circleGeometry args={[3, 48]} />
        <meshStandardMaterial ref={backMat} color="#06070f" emissive={C.cyan} emissiveIntensity={0} />
      </mesh>

      {/* the heavy door, hinged on the left */}
      <group ref={hinge} position={[-3.3, 0, 0.15]}>
        <group position={[3.3, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[3.05, 3.05, 0.6, 64]} />
            <meshStandardMaterial color="#1d2444" metalness={0.95} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0, 0.31]}>
            <torusGeometry args={[2.35, 0.05, 12, 96]} />
            <meshStandardMaterial color="#111" emissive={C.violet} emissiveIntensity={2} />
          </mesh>
          <mesh position={[0, 0, 0.31]}>
            <torusGeometry args={[1.4, 0.04, 12, 96]} />
            <meshStandardMaterial color="#111" emissive={C.cyan} emissiveIntensity={2} />
          </mesh>

          {Array.from({ length: 8 }).map((_, i) => (
            <mesh key={i} ref={(el) => (bolts.current[i] = el)}>
              <boxGeometry args={[0.9, 0.34, 0.3]} />
              <meshStandardMaterial color="#8a93c4" metalness={1} roughness={0.2} />
            </mesh>
          ))}

          <group ref={handle} position={[0, 0, 0.55]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.5, 0.5, 0.5, 32]} />
              <meshStandardMaterial color="#aab3e6" metalness={1} roughness={0.18} />
            </mesh>

            {Array.from({ length: 6 }).map((_, k) => {
              const a = (k * Math.PI) / 3
              return (
                <group key={k}>
                  <mesh position={[Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0]} rotation={[0, 0, a]}>
                    <boxGeometry args={[1.4, 0.16, 0.16]} />
                    <meshStandardMaterial color="#aab3e6" metalness={1} roughness={0.18} />
                  </mesh>
                  <mesh position={[Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0]}>
                    <sphereGeometry args={[0.15, 16, 16]} />
                    <meshStandardMaterial color="#aab3e6" metalness={1} roughness={0.18} />
                  </mesh>
                </group>
              )
            })}
          </group>

          <mesh position={[0, 0, 0.85]}>
            <sphereGeometry args={[0.3, 24, 24]} />
            <meshStandardMaterial ref={statusMat} color="#111" emissive={C.cyan} emissiveIntensity={3} />
          </mesh>
        </group>
      </group>

      {/* light beam when the vault opens */}
      <mesh position={[0, 0, 3.4]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[3.2, 0.9, 6.8, 48, 1, true]} />
        <meshBasicMaterial ref={beamMat} color={C.amber} transparent opacity={0} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* floor ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.78, -1]}>

        <ringGeometry args={[4.3, 4.5, 96]} />
        <meshBasicMaterial ref={ringMat} color={C.cyan} toneMapped={false} />
      </mesh>

      <pointLight ref={innerLight} position={[0, 0, -1.2]} color={C.cyan} intensity={0} distance={14} />
      <pointLight ref={rimLight} position={[0, 0, 4]} color={C.violet} intensity={10} distance={14} />
    </group>
  )
}

/* ---------- Scene 5: choosing the recipient (hologram) ---------- */

const TICKS = 28

export function Recipient() {
  const group = useRef()
  const scan = useRef()
  const fill = useRef()
  const ticks = useRef()
  const pulse = useRef()
  const pulseMat = useRef()
  const flags = useRef({ show: false, link: false })
  const [show, setShow] = useState(false)
  const [link, setLink] = useState(false)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const color = useMemo(() => new THREE.Color(), [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const a = ease(seg(t, T.holo[0], T.holo[0] + 1.2)) * (1 - ease(seg(t, 31, 32.2)))
    group.current.scale.setScalar(Math.max(a, 0.0001))
    scan.current.position.y = Math.sin(t * 1.6) * 2.1

    fill.current.scale.x = Math.max(ease(seg(t, 25, 28.8)), 0.0001)

    const remaining = 1 - seg(t, 25, 29.2)
    for (let i = 0; i < TICKS; i++) {
      const ang = Math.PI / 2 - (i / TICKS) * Math.PI * 2
      dummy.position.set(Math.cos(ang) * 1.75, Math.sin(ang) * 1.75, 0)
      dummy.rotation.set(0, 0, ang - Math.PI / 2)
      dummy.updateMatrix()
      ticks.current.setMatrixAt(i, dummy.matrix)
      const active = i / TICKS < remaining
      color.set(active ? (remaining > 0.35 ? C.cyan : C.amber) : '#1c2540')
      ticks.current.setColorAt(i, color)
    }
    ticks.current.instanceMatrix.needsUpdate = true
    if (ticks.current.instanceColor) ticks.current.instanceColor.needsUpdate = true

    const p = seg(t, 26.2, 27.4)
    pulse.current.scale.setScalar(1 + p * 1.8)
    pulseMat.current.opacity = t > 26.2 ? (1 - p) * 0.9 : 0

    const s = t > T.holo[0] + 0.8 && t < 31.6
    const l = t > 26.4 && t < 31
    if (s !== flags.current.show) {
      flags.current.show = s
      setShow(s)
    }
    if (l !== flags.current.link) {
      flags.current.link = l
      setLink(l)
    }
  })


  const labelStyle = {
    color: C.cyan,
    fontFamily: 'Space Grotesk, sans-serif',
    fontSize: 11,
    letterSpacing: '0.3em',
    whiteSpace: 'nowrap',
    textShadow: '0 0 8px #00E5FF',
    pointerEvents: 'none',
  }

  return (
    <>
      <group ref={group} position={HOLO.toArray()} rotation={[0, -0.5, 0]} scale={0.0001}>
        <mesh>
          <boxGeometry args={[4.2, 5.2, 0.02]} />
          <meshBasicMaterial color={C.cyan} transparent opacity={0.08} depthWrite={false} />
          <Edges color={C.cyan} />
        </mesh>

        <group position={[0, 0.25, 0.06]}>
          <mesh position={[0, -0.5, 0]}>
            <capsuleGeometry args={[0.45, 1.3, 8, 16]} />
            <meshBasicMaterial color={C.cyan} wireframe transparent opacity={0.7} />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <sphereGeometry args={[0.4, 16, 16]} />
            <meshBasicMaterial color={C.cyan} wireframe transparent opacity={0.7} />
          </mesh>
          <instancedMesh ref={ticks} args={[null, null, TICKS]} frustumCulled={false}>
            <boxGeometry args={[0.05, 0.22, 0.03]} />
            <meshBasicMaterial toneMapped={false} />
          </instancedMesh>

          <mesh ref={pulse}>
            <ringGeometry args={[1.2, 1.25, 64]} />
            <meshBasicMaterial ref={pulseMat} color={C.magenta} transparent opacity={0} toneMapped={false} />
          </mesh>
        </group>

        <mesh ref={scan} position={[0, 0, 0.04]}>
          <planeGeometry args={[3.8, 0.04]} />
          <meshBasicMaterial color={C.cyan} transparent opacity={0.6} toneMapped={false} />
        </mesh>

        <mesh position={[0, -2.2, 0.03]}>
          <boxGeometry args={[3.4, 0.07, 0.02]} />
          <meshBasicMaterial color="#27305a" />
        </mesh>
        <group ref={fill} position={[-1.7, -2.2, 0.05]}>
          <mesh position={[1.7, 0, 0]}>
            <boxGeometry args={[3.4, 0.07, 0.02]} />
            <meshBasicMaterial color={C.cyan} toneMapped={false} />
          </mesh>
        </group>

        {show && (
          <>
            <Html center position={[0, 2.95, 0.05]} style={labelStyle}>TRUSTED RECIPIENT</Html>
            <Html center position={[0, -2.55, 0.05]} style={{ ...labelStyle, color: C.amber, textShadow: '0 0 8px #FFB84D' }}>RELEASE IN 25 YEARS</Html>
          </>
        )}
      </group>

      {link && <Line points={[HOLO.toArray(), HANDLE.toArray()]} color={C.magenta} lineWidth={1.5} transparent opacity={0.6} />}
    </>

  )
}

/* ---------- Scene 6: the key, the unlock, the reveal ---------- */

const CURVE = new THREE.QuadraticBezierCurve3(
  new THREE.Vector3(6.4, 0.4, -56.2),
  new THREE.Vector3(3.2, 3.2, -54.5),
  new THREE.Vector3(0.2, 0, -61.3)
)
const TR = 18

export function DigitalKey() {
  const key = useRef()
  const trail = useRef()
  const burst = useRef()
  const burstMat = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const p = useMemo(() => new THREE.Vector3(), [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const u = ease(seg(t, T.keyFly[0], T.keyFly[1]))
    const vis = clamp(seg(t, T.keyFly[0] - 0.4, T.keyFly[0]) * (1 - seg(t, T.keyFly[1] - 0.1, T.keyFly[1] + 0.2)))

    CURVE.getPoint(u, p)
    key.current.position.copy(p)
    key.current.rotation.set(0.5, t * 3, 0.4)
    key.current.scale.setScalar(Math.max(vis * 1.4, 0.0001))

    for (let k = 0; k < TR; k++) {
      CURVE.getPoint(Math.max(u - k * 0.04, 0), p)

      dummy.position.copy(p)
      dummy.scale.setScalar(Math.max((1 - k / TR) * 0.09 * vis, 0.0001))
      dummy.updateMatrix()
      trail.current.setMatrixAt(k, dummy.matrix)
    }
    trail.current.instanceMatrix.needsUpdate = true

    const b = seg(t, T.keyFly[1], T.keyFly[1] + 1.2)
    burst.current.scale.setScalar(1 + b * 6)
    burstMat.current.opacity = t > T.keyFly[1] ? (1 - b) * 0.9 : 0
  })

  const mat = <meshStandardMaterial color="#220018" emissive={C.magenta} emissiveIntensity={3} metalness={0.6} roughness={0.3} />

  return (
    <>
      <group ref={key} scale={0.0001}>
        <mesh position={[-0.5, 0, 0]}>
          <torusGeometry args={[0.22, 0.06, 12, 24]} />
          {mat}
        </mesh>
        <mesh>
          <boxGeometry args={[0.9, 0.09, 0.09]} />
          {mat}
        </mesh>
        <mesh position={[0.25, -0.14, 0]}>
          <boxGeometry args={[0.08, 0.22, 0.08]} />
          {mat}
        </mesh>
        <mesh position={[0.4, -0.14, 0]}>
          <boxGeometry args={[0.08, 0.22, 0.08]} />
          {mat}

        </mesh>
        <pointLight color={C.magenta} intensity={6} distance={8} />
      </group>

      <instancedMesh ref={trail} args={[null, null, TR]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial color={C.magenta} toneMapped={false} />
      </instancedMesh>

      <mesh ref={burst} position={[0, 0, -61.2]}>
        <ringGeometry args={[0.9, 1, 64]} />
        <meshBasicMaterial ref={burstMat} color="#ffffff" transparent opacity={0} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </>
  )
}

const START = new THREE.Vector3(0, 0, -63)

export function Reveal() {
  const refs = useRef([])
  const pos = useMemo(() => new THREE.Vector3(), [])
  const ends = useMemo(
    () => STAGES.map((_, i) => new THREE.Vector3((i % 3 - 1) * 2.4, i < 3 ? 1.2 : -1.2, -59 + (i % 2) * 0.6)),
    []
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    refs.current.forEach((m, i) => {
      if (!m) return
      const s0 = T.doorOpen[0] + 0.5 + i * 0.25

      const e = ease(seg(t, s0, s0 + 1.6))
      pos.lerpVectors(START, ends[i], e)
      pos.y += Math.sin(t * 1.1 + i) * 0.08 * e
      m.position.copy(pos)
      m.rotation.y = Math.sin(t * 0.6 + i) * 0.25 * e
      m.scale.setScalar(Math.max(0.6 * e, 0.0001))
    })
  })

  return (
    <group>
      {STAGES.map((_, i) => (
        <Card key={i} i={i} ref={(el) => (refs.current[i] = el)} position={[0, 0, -63]} scale={0.0001} />
      ))}
    </group>
  )
}