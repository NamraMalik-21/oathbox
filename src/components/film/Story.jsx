import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { C, T, ease, seg, Card, STAGES } from './shared'

/* ---------- Scene 1: the metal logo ---------- */

const FONT = {
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
}
const TEXT = 'OATH BOX'
const U = 0.17
const D = 0.4

function buildPixels() {
  const px = []
  let col = 0
  for (const ch of TEXT) {
    if (ch === ' ') {
      col += 3
      continue
    }
    FONT[ch].forEach((row, r) => {
      ;[...row].forEach((c, x) => {
        if (c === '1') px.push({ col: col + x, row: r })
      })

    })
    col += 6
  }
  return { px, total: col - 1 }
}

export function Logo3D() {
  const { px, total } = useMemo(buildPixels, [])
  const mesh = useRef()
  const group = useRef()
  const sweep = useRef()
  const mat = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const size = useThree((s) => s.size)
  const small = size.width / size.height < 1

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const out = ease(seg(t, T.logoOut, T.logoOut + 1.2))
    group.current.visible = out < 1
    group.current.scale.setScalar(Math.max(1 - out, 0.0001) * (small ? 0.55 : 1))
    group.current.position.set(0, 0.4 + out * 1.5, -out * 3)

    px.forEach((p, i) => {
      const s0 = 1.2 + p.col * 0.025 + p.row * 0.01
      const a = ease(seg(t, s0, s0 + 1.0))
      dummy.position.set((p.col - (total - 1) / 2) * U, (3 - p.row) * U, -(1 - a) * 6)
      dummy.rotation.set((1 - a) * 2.2, (1 - a) * 2.2, 0)
      dummy.scale.setScalar(Math.max(a, 0.0001))
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    })

    mesh.current.instanceMatrix.needsUpdate = true

    const sw = seg(t, 3.0, 4.6)
    sweep.current.position.x = -5 + sw * 10
    sweep.current.intensity = Math.sin(Math.PI * sw) * 120
    mat.current.emissiveIntensity = 0.15 + 0.2 * Math.sin(t * 2)
  })

  return (
    <group ref={group} position={[0, 0.4, 0]}>
      <instancedMesh ref={mesh} args={[null, null, px.length]} frustumCulled={false}>
        <boxGeometry args={[U * 0.92, U * 0.92, D]} />
        <meshStandardMaterial ref={mat} color="#cfd6ff" metalness={1} roughness={0.18} emissive={C.cyan} emissiveIntensity={0.15} />
      </instancedMesh>
      <pointLight ref={sweep} position={[-5, 0.5, 2.5]} color={C.magenta} intensity={0} distance={14} />
      <pointLight position={[3.5, 2.5, 4]} color={C.cyan} intensity={40} distance={16} />
    </group>
  )
}

/* ---------- Scene 2: a life, as a journey ---------- */

const CARD_POS = STAGES.map((_, i) => [i % 2 === 0 ? -2.5 : 2.5, Math.sin(i * 1.3) * 0.5, -7 - i * 4.6])

export function LifeJourney() {
  const refs = useRef([])
  const path = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -1.4, 2),
        ...CARD_POS.map((p) => new THREE.Vector3(p[0] * 0.3, -1.4, p[2])),
        new THREE.Vector3(0, -1.4, -38),

      ]).getPoints(120),
    []
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    refs.current.forEach((g, i) => {
      if (!g) return
      const a = ease(seg(t, T.lifeStart + i * 0.55, T.lifeStart + i * 0.55 + 1.2))
      g.scale.setScalar(Math.max(a, 0.0001))
      g.position.y = CARD_POS[i][1] + Math.sin(t * 0.9 + i) * 0.15
      g.rotation.y = (i % 2 === 0 ? 0.4 : -0.4) + Math.sin(t * 0.5 + i) * 0.08
    })
  })

  return (
    <group>
      <Line points={path} color={C.cyan} lineWidth={1.5} transparent opacity={0.55} />
      {STAGES.map((_, i) => (
        <Card key={i} i={i} ref={(el) => (refs.current[i] = el)} position={CARD_POS[i]} scale={0.0001} />
      ))}
    </group>
  )
}

/* ---------- Scene 3: the digital legacy ---------- */

const TYPES = ['doc', 'card', 'coin', 'ring', 'octa', 'ico', 'knot', 'dodeca', 'cone']
const COLORS = [C.cyan, C.magenta, C.violet, C.mint, C.amber]
const N = 18
const INSIDE = new THREE.Vector3(0, 0, -63.5)
const rand = (n) => Math.abs(Math.sin(n * 12.9898 + 4.1) * 43758.5453) % 1


function Shape({ type }) {
  switch (type) {
    case 'doc': return <boxGeometry args={[0.9, 1.2, 0.06]} />
    case 'card': return <boxGeometry args={[1.4, 0.9, 0.06]} />
    case 'coin': return <cylinderGeometry args={[0.55, 0.55, 0.14, 28]} />
    case 'ring': return <torusGeometry args={[0.5, 0.14, 12, 28]} />
    case 'octa': return <octahedronGeometry args={[0.65]} />
    case 'ico': return <icosahedronGeometry args={[0.6]} />
    case 'knot': return <torusKnotGeometry args={[0.38, 0.12, 64, 8]} />
    case 'dodeca': return <dodecahedronGeometry args={[0.6]} />
    default: return <coneGeometry args={[0.5, 1, 5]} />
  }
}

export function DigitalObjects() {
  const refs = useRef([])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const items = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => {
        const a = (i / N) * Math.PI * 2
        const side = rand(i + 7) > 0.5 ? 1 : -1
        return {
          type: TYPES[i % TYPES.length],
          color: COLORS[i % COLORS.length],
          size: 0.5 + rand(i + 9) * 0.35,
          base: new THREE.Vector3(side * (1.8 + rand(i + 1) * 5.5), (rand(i + 2) - 0.5) * 5.5 + 0.2, -36 - rand(i + 3) * 16),
          gather: new THREE.Vector3(Math.cos(a) * 4.2, Math.sin(a) * 3.0, -55.5),
        }
      }),
    []

  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    items.forEach((it, i) => {
      const m = refs.current[i]
      if (!m) return
      const appear = ease(seg(t, T.digitalStart + i * 0.12, T.digitalStart + i * 0.12 + 0.8))
      const g = ease(seg(t, 13.6 + i * 0.04, 15.6))
      const e0 = T.enterStart + i * T.enterGap
      const e = ease(seg(t, e0, e0 + 1.4))
      tmp.copy(it.base).lerp(it.gather, g)
      tmp.y += Math.sin(t * 1.1 + i) * 0.25 * (1 - e)
      tmp.lerp(INSIDE, e)
      m.position.copy(tmp)
      m.rotation.set(t * 0.7 + i, t * 0.5 + i * 0.3, 0)
      m.scale.setScalar(e >= 1 ? 0.0001 : Math.max(it.size * appear * (1 - 0.75 * e), 0.0001))
    })
  })

  return (
    <group>
      {items.map((it, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} scale={0.0001}>
          <Shape type={it.type} />
          <meshStandardMaterial color="#10142a" emissive={it.color} emissiveIntensity={1.4} metalness={0.5} roughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}