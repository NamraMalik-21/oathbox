import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, Users, HeartPulse, Lock, Eye, Scale } from 'lucide-react';
import SiteNav from '../components/SiteNav';

const STEPS = [
  {
    icon: ShieldCheck,
    title: '1. Fill your vault',
    text: 'Store the things that matter: important documents, account details, personal memories and messages for the people you love.',
  },
  {
    icon: Users,
    title: '2. Choose trusted contacts',
    text: 'Nominate the people who should receive your vault, and protect their access with a private passphrase.',
  },
  {
    icon: HeartPulse,
    title: '3. Keep checking in',
    text: 'A simple check-in keeps everything locked while you are active. If check-ins stop, the release process begins.',
  },
];

const VALUES = [
  { icon: Lock, title: 'Privacy first', text: 'Your vault stays closed to everyone but you until a release is actually triggered.' },
  { icon: Eye, title: 'Full transparency', text: 'Every important action is recorded in an audit log that you can review at any time.' },
  { icon: Scale, title: 'You stay in control', text: 'You decide what is stored, who can receive it, and you can export or delete your data whenever you wish.' },
];

const fade = (i = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay: i * 0.1 },
});

export default function About() {
  return (
    <div className="min-h-screen bg-[#0B091C] text-[#E8EAF5] font-sans relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: 'linear-gradient(90deg, #8057FF 1px, transparent 1px), linear-gradient(#8057FF 1px, transparent 1px)', backgroundSize: '80px 80px' }}
      ></div>

      <SiteNav />

      <main className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 py-16">
        <motion.div {...fade()} className="max-w-3xl">
          <p className="text-xs text-[#8057FF] tracking-[0.3em] uppercase mb-4">About OathBox</p>
          <h2 className="font-display text-4xl md:text-5xl font-bold leading-tight">
            Your digital life.
            <br />
            <span className="text-[#27E2B1]">Their future.</span>
          </h2>
          <p className="mt-6 text-[#E8EAF5]/70 leading-relaxed">
            Our lives are spread across accounts, files and messages that the people closest to us often cannot reach when it
            matters most. OathBox is a digital legacy vault that lets you gather what is important, choose who should receive it,
            and make sure it reaches them at the right time, and only then.
          </p>
        </motion.div>

        <h3 className="mt-20 mb-8 text-xs font-bold tracking-[0.3em] uppercase text-[#E8EAF5]/60">How it works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <motion.div
              key={title}
              {...fade(i + 1)}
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

        <h3 className="mt-20 mb-8 text-xs font-bold tracking-[0.3em] uppercase text-[#E8EAF5]/60">What we stand for</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {VALUES.map(({ icon: Icon, title, text }, i) => (
            <motion.div
              key={title}
              {...fade(i + 4)}
              className="p-6 bg-[#12192A]/60 border border-[#27E2B1]/20 rounded-2xl hover:border-[#27E2B1]/60 hover:shadow-[0_0_25px_rgba(39,226,177,0.12)] transition-all"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#27E2B1]/15 text-[#27E2B1] mb-4">
                <Icon size={22} />
              </span>
              <h4 className="font-display text-lg font-bold mb-2">{title}</h4>
              <p className="text-sm text-[#E8EAF5]/60 leading-relaxed">{text}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-20 flex flex-wrap gap-4">
          <Link to="/register" className="px-8 py-4 border border-[#8057FF] font-bold tracking-[0.2em] text-sm hover:bg-[#8057FF]/10 hover:shadow-[0_0_20px_rgba(128,87,255,0.3)] transition-all">
            CREATE YOUR VAULT
          </Link>
          <Link to="/services" className="px-8 py-4 border border-white/10 font-bold tracking-[0.2em] text-sm text-[#E8EAF5]/70 hover:text-[#27E2B1] hover:border-[#27E2B1]/40 transition-all">
            VIEW SERVICES
          </Link>
        </div>
      </main>
    </div>
  );
}
