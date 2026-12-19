import { forwardRef } from 'react'
import * as THREE from 'three'

export const C = {
  cyan: '#00E5FF',
  magenta: '#FF2BD6',
  violet: '#7C5CFF',
  mint: '#2DE2B0',
  amber: '#FFB84D',
  ink: '#E8ECF8',
}

// All timings in seconds. Change these to speed up or slow down the film.
export const T = {
  lifeStart: 4.2,
  logoOut: 4.8,
  digitalStart: 10.5,
  enterStart: 15.8,
  enterGap: 0.12,
  doorClose: [19.8, 21.8],
  boltsOut: [22.0, 22.9],
  lockFlash: 23.0,
  holo: [23.6, 29.4],
  keyFly: [29.8, 32.2],
  unlock: [32.2, 33.4],
  doorOpen: [33.6, 36.2],
  end: 40,
}

export const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b)
export const ease = (v) => 1 - Math.pow(1 - v, 3)
export const seg = (t, a, b) => clamp((t - a) / (b - a))

// Camera path: time, position (p), look-at target (l)
export const KEYS = [
  { t: 0, p: [0, 0.6, 14], l: [0, 0.4, 0] },
  { t: 2.5, p: [0, 0.5, 10], l: [0, 0.4, 0] },
  { t: 4.8, p: [0, 0.4, 7], l: [0, 0.3, 0] },
  { t: 6.2, p: [0.6, 0.3, -3], l: [0, 0, -14] },
  { t: 7.8, p: [-0.6, 0.2, -11], l: [0, 0, -22] },
  { t: 9.4, p: [0.5, 0.3, -19], l: [0, 0, -30] },
  { t: 10.8, p: [0, 0.2, -27], l: [0, 0, -40] },
  { t: 13, p: [0, 0.1, -36], l: [0, 0, -52] },
  { t: 15.5, p: [0, 0.2, -44], l: [0, 0, -62] },
  { t: 17.5, p: [-1.8, 0.5, -47], l: [0, 0, -62] },
  { t: 20, p: [0, 0.2, -49], l: [0, 0, -62] },
  { t: 22.3, p: [2.2, 0.6, -50], l: [0, 0, -62] },
  { t: 23.8, p: [2.5, 0.4, -50], l: [3, 0.4, -58] },
  { t: 26.5, p: [4, 0.5, -50], l: [5.4, 0.6, -57] },
  { t: 28.6, p: [3.5, 0.4, -50], l: [4.5, 0.5, -58] },
  { t: 30.2, p: [0, 0.3, -50], l: [0, 0, -62] },
  { t: 33, p: [0.4, 0.2, -51.5], l: [0, 0, -62] },
  { t: 35.5, p: [0, 0.2, -53], l: [0, 0, -62] },
  { t: 38, p: [0, 0.2, -54.5], l: [0, 0, -62.5] },
  { t: 40, p: [0, 0.2, -55.2], l: [0, 0, -62.5] },
]

// Smooth (Hermite) path through the keys
export function sampleKeys(keys, prop, t, out) {
  const n = keys.length
  if (t <= keys[0].t) return out.set(...keys[0][prop])
  if (t >= keys[n - 1].t) return out.set(...keys[n - 1][prop])
  let i = 0
  while (t > keys[i + 1].t) i++
  const k0 = keys[i]
  const k1 = keys[i + 1]
  const dt = k1.t - k0.t
  const s = (t - k0.t) / dt
  const s2 = s * s
  const s3 = s2 * s
  const h00 = 2 * s3 - 3 * s2 + 1
  const h10 = s3 - 2 * s2 + s
  const h01 = -2 * s3 + 3 * s2
  const h11 = s3 - s2
  const r = [0, 0, 0]
  for (let a = 0; a < 3; a++) {
    const p0 = k0[prop][a]
    const p1 = k1[prop][a]
    const m0 = i > 0 ? (p1 - keys[i - 1][prop][a]) / (k1.t - keys[i - 1].t) : 0
    const m1 = i + 2 < n ? (keys[i + 2][prop][a] - p0) / (keys[i + 2].t - k0.t) : 0
    r[a] = h00 * p0 + h10 * dt * m0 + h01 * p1 + h11 * dt * m1
  }
  return out.set(r[0], r[1], r[2])
}

export const STAGES = [
  { emoji: '🧸', label: 'Childhood', a: '#FF2BD6', b: '#7C5CFF' },
  { emoji: '🎓', label: 'Education', a: '#00E5FF', b: '#7C5CFF' },
  { emoji: '🤝', label: 'Friendships', a: '#2DE2B0', b: '#00E5FF' },
  { emoji: '💼', label: 'Career', a: '#7C5CFF', b: '#FF2BD6' },
  { emoji: '💰', label: 'Savings', a: '#FFB84D', b: '#FF2BD6' },
  { emoji: '🏡', label: 'Family', a: '#2DE2B0', b: '#FFB84D' },
]

function makeCardTexture(s) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 320
  const g = c.getContext('2d')
  const grad = g.createLinearGradient(0, 0, 256, 320)
  grad.addColorStop(0, s.a)
  grad.addColorStop(1, s.b)
  g.fillStyle = grad
  g.fillRect(0, 0, 256, 320)
  g.fillStyle = 'rgba(5,6,15,0.45)'
  g.fillRect(0, 236, 256, 84)
  g.font = '130px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(s.emoji, 128, 120)
  g.font = 'bold 34px sans-serif'
  g.fillStyle = '#ffffff'
  g.fillText(s.label, 128, 278)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

let cache = null
export function getCardTextures() {
  if (!cache) cache = STAGES.map(makeCardTexture)
  return cache
}

export const Card = forwardRef(function Card({ i, ...props }, ref) {
  const tex = getCardTextures()[i]
  return (
    <group ref={ref} {...props}>
      <mesh>
        <boxGeometry args={[2.5, 3.1, 0.08]} />
        <meshStandardMaterial color="#0b0f24" emissive={STAGES[i].a} emissiveIntensity={0.9} metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <planeGeometry args={[2.3, 2.9]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  )
})