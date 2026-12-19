import { motion } from 'framer-motion'
import LegacyFilmScene from './LegacyFilmScene'
import { T } from './shared'

// [start second, duration, text]
const CAPTIONS = [
  [0.6, 3.4, 'Every life leaves something behind.'],
  [5.6, 2.6, 'Memories. Friendships. A lifetime of work.'],
  [8.2, 2.2, 'Years of effort, savings and love.'],
  [11.0, 2.6, 'And now, a second life — digital.'],
  [13.4, 2.4, 'Passwords. Money. Messages. Proof of who you are.'],
  [16.2, 3.2, 'Everything that matters, gathered in one place.'],
  [20.0, 3.0, 'Sealed. Locked. Protected.'],
  [24.0, 2.6, 'You choose who receives it.'],
  [26.6, 2.6, 'And when it should be released.'],
  [29.6, 2.2, 'Years later...'],
  [32.0, 2.6, 'Only the one you trust can open it.'],
  [34.8, 2.4, 'Your story reaches the people you love.'],
]

function Caption({ at, dur, text }) {
  return (
    <motion.p
      className="pointer-events-none absolute inset-x-0 top-[11%] px-6 text-center font-display text-2xl tracking-wide text-ink md:text-3xl"
      style={{ textShadow: '0 0 18px rgba(0,229,255,0.45)' }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: [0, 1, 1, 0], y: [12, 0, 0, -8] }}
      transition={{ delay: at, duration: dur, times: [0, 0.18, 0.82, 1] }}
    >
      {text}
    </motion.p>
  )
}

export default function LegacyFilmIntro({ onDone }) {
  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-hidden bg-black"
      exit={{ opacity: 0, scale: 1.1 }}
      transition={{ duration: 0.9 }}
    >
      <div className="absolute inset-0">
        <LegacyFilmScene />
      </div>

      {CAPTIONS.map(([at, dur, text]) => (
        <Caption key={text} at={at} dur={dur} text={text} />
      ))}

      <div className="pointer-events-none absolute inset-x-0 top-[8%] text-center">
        <motion.h1
          className="font-display text-6xl font-bold md:text-7xl"
          style={{
            backgroundImage: 'linear-gradient(90deg, #00E5FF, #ffffff, #FF2BD6)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
          initial={{ opacity: 0, y: 20, letterSpacing: '0.5em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '0.08em' }}
          transition={{ delay: 37.6, duration: 1.6 }}
        >
          OATH BOX
        </motion.h1>
        <motion.p
          className="mt-3 text-lg text-mint md:text-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 38.6, duration: 1 }}
        >
          Your digital life. Their future.
        </motion.p>
      </div>

      <div className="absolute inset-x-0 bottom-[7%] text-center">
        <motion.button
          onClick={onDone}
          className="rounded-full bg-brand px-10 py-3 font-semibold shadow-[0_0_30px_#7C5CFF]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 39.4, duration: 1 }}
          whileHover={{ scale: 1.08 }}
        >
          Begin the journey
        </motion.button>
      </div>

      <motion.div
        className="absolute bottom-0 left-0 h-[3px] w-full origin-left"
        style={{ background: 'linear-gradient(90deg, #00E5FF, #FF2BD6)' }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: T.end, ease: 'linear' }}
      />

      <button onClick={onDone} className="absolute right-6 top-6 z-10 text-sm text-ink opacity-50 hover:opacity-100">
        Skip
      </button>

      <motion.div
        className="pointer-events-none absolute inset-0 bg-black"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 1.4 }}
      />
    </motion.div>
  )
}