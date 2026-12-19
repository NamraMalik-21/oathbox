import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Edges, Sparkles } from '@react-three/drei'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ShieldCheck, Users, HeartPulse } from 'lucide-react'

function MiniVault() {
  const g = useRef()
  const core = useRef()
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime
    g.current.rotation.y += dt * 0.35
    g.current.rotation.x += (s.pointer.y * -0.4 - g.current.rotation.x) * 0.05
    g.current.position.x += (s.pointer.x * 0.6 - g.current.position.x) * 0.05
    const p = t % 1.2
    const beat = Math.exp(-Math.pow((p - 0.1) * 18, 2)) + 0.6 * Math.exp(-Math.pow((p - 0.35) * 18, 2))
    core.current.scale.setScalar(0.28 + 0.14 * beat)
  })
  return (
    <group ref={g}>
      <mesh>
        <boxGeometry args={[1.8, 1.8, 1.8]} />
        <meshStandardMaterial color="#141B2D" transparent opacity={0.35} metalness={0.8} roughness={0.2} />
        <Edges color="#00E5FF" />
      </mesh>
      <mesh>
        <boxGeometry args={[2.3, 2.3, 2.3]} />
        <meshBasicMaterial visible={false} />
        <Edges color="#FF2BD6" />
      </mesh>
      <mesh ref={core}>

        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color="#2DE2B0" />
      </mesh>
      <pointLight color="#2DE2B0" intensity={6} distance={6} />
    </group>
  )
}

const POINTS = [
  { icon: ShieldCheck, text: 'Encrypted vault for your accounts, files and messages' },
  { icon: Users, text: 'Trusted contacts who receive it only when needed' },
  { icon: HeartPulse, text: 'A check-in switch that keeps it locked while you are active' },
]

export default function AuthLayout({ children }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-bg text-ink lg:grid lg:grid-cols-2">
      {/* left: 3D panel */}
      <div
        className="relative hidden lg:block"
        style={{ background: 'radial-gradient(ellipse at 30% 20%, #1a1440 0%, #04050d 70%)' }}
      >
        <div className="absolute inset-0">
          <Canvas camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 1.5]}>
            <ambientLight intensity={0.5} />
            <pointLight position={[4, 4, 4]} color="#7C5CFF" intensity={40} />
            <MiniVault />
            <Sparkles count={70} scale={[10, 8, 6]} size={3} speed={0.3} color="#9fb4ff" />
          </Canvas>
        </div>

        <div className="absolute inset-x-0 top-0 p-10">

          <Link to="/" className="font-display text-2xl font-bold tracking-[0.15em]">
            OATH BOX
          </Link>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-10">
          <h2 className="font-display text-4xl font-bold leading-tight">
            Your digital life.
            <br />
            <span className="text-mint">Their future.</span>
          </h2>
          <ul className="mt-6 space-y-3">
            {POINTS.map(({ icon: Icon, text }, i) => (
              <motion.li
                key={text}
                className="flex items-center gap-3 text-ink/80"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.2 }}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/20 text-brand">
                  <Icon size={18} />
                </span>
                {text}
              </motion.li>
            ))}
          </ul>
        </div>
      </div>

      {/* right: form */}
      <div className="relative flex min-h-screen items-center justify-center px-5 py-10">

        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brand/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-mint/15 blur-3xl" />
        <div className="relative w-full max-w-md">
          <Link to="/" className="mb-6 block text-center font-display text-xl font-bold tracking-[0.15em] lg:hidden">
            OATH BOX
          </Link>
          {children}
        </div>
      </div>
    </div>
  )
}