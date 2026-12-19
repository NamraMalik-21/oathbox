import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FolderLock, Users, HeartPulse, ArrowRight } from 'lucide-react';
import SiteNav from '../components/SiteNav';

const HIGHLIGHTS = [
  { icon: FolderLock, title: 'A vault for what matters', text: 'Documents, accounts, memories and messages, all in one protected place.' },
  { icon: Users, title: 'People you trust', text: 'Choose exactly who receives your vault when the time comes.' },
  { icon: HeartPulse, title: 'You stay in control', text: 'A simple check-in keeps everything locked while you are active.' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0B091C] text-[#E8EAF5] font-sans relative overflow-hidden flex flex-col">
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: 'linear-gradient(90deg, #8057FF 1px, transparent 1px), linear-gradient(#8057FF 1px, transparent 1px)', backgroundSize: '80px 80px' }}
      ></div>
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#8057FF]/25 blur-3xl"></div>
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-[#27E2B1]/10 blur-3xl"></div>

      <SiteNav />

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-6 md:px-12 py-16 md:py-24">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-3xl">
          <p className="text-xs text-[#8057FF] tracking-[0.3em] uppercase mb-4">A First Class Digital Vault</p>
          <h2 className="font-display text-5xl md:text-6xl font-bold leading-tight">
            Your digital life.
            <br />
            <span className="text-[#27E2B1]">Their future.</span>
          </h2>
          <p className="mt-6 text-lg text-[#E8EAF5]/70 leading-relaxed max-w-2xl">
            OathBox keeps your most important files, accounts and messages safe, and passes them on to the people you trust, only when it is needed.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/login" className="px-8 py-4 border border-[#8057FF] font-bold tracking-[0.2em] text-sm hover:bg-[#8057FF]/10 hover:shadow-[0_0_20px_rgba(128,87,255,0.3)] transition-all">
              SIGN IN
            </Link>
            <Link to="/register" className="px-8 py-4 bg-[#27E2B1] text-[#0B091C] font-bold tracking-[0.2em] text-sm hover:brightness-110 transition-all">
              GET STARTED
            </Link>
          </div>
        </motion.div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
          {HIGHLIGHTS.map(({ icon: Icon, title, text }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 + i * 0.1 }}
              className="p-6 bg-[#12192A]/60 border border-[#8057FF]/20 rounded-2xl hover:border-[#8057FF]/60 hover:shadow-[0_0_25px_rgba(128,87,255,0.15)] transition-all"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8057FF]/15 text-[#8057FF] mb-4">
                <Icon size={22} />
              </span>
              <h4 className="font-display text-lg font-bold mb-2">{title}</h4>
              <p className="text-sm text-[#E8EAF5]/60 leading-relaxed">{text}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-8 text-xs font-bold tracking-[0.2em]">
          <Link to="/about" className="flex items-center gap-2 text-[#E8EAF5]/60 hover:text-[#27E2B1] transition-colors">
            ABOUT US <ArrowRight size={14} />
          </Link>
          <Link to="/services" className="flex items-center gap-2 text-[#E8EAF5]/60 hover:text-[#27E2B1] transition-colors">
            OUR SERVICES <ArrowRight size={14} />
          </Link>
        </div>
      </main>
    </div>
  );
}
