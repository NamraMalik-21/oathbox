import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FolderLock, Users, HeartPulse, Send, Lock, Activity, Play, User } from 'lucide-react';
import SiteNav from '../components/SiteNav';

const SERVICES = [
  {
    icon: FolderLock,
    title: 'Secure Vault',
    text: 'One organised place for documents, account details, memories and personal messages, sorted into clear categories.',
  },
  {
    icon: Users,
    title: 'Trusted Contacts',
    text: 'Name the people who should receive your vault, along with how they are related to you.',
  },
  {
    icon: HeartPulse,
    title: 'Check-in Switch',
    text: 'Check in with a single click to show you are active. Reminders are sent by email so you never miss one.',
  },
  {
    icon: Send,
    title: 'Controlled Release',
    text: 'If check-ins stop, your trusted contacts are notified and can open the vault through the Contact Portal using your passphrase.',
  },
  {
    icon: Lock,
    title: 'Advanced Security',
    text: 'Set a contact passphrase and a duress (panic) PIN for extra protection when it matters.',
  },
  {
    icon: Activity,
    title: 'Audit Log',
    text: 'A clear, time-stamped record of important actions on your account, so you always know what happened and when.',
  },
  {
    icon: Play,
    title: 'Release Drill',
    text: 'Rehearse the release process safely, so you can be confident it will work as you intend.',
  },
  {
    icon: User,
    title: 'Account Management',
    text: 'Change your password, export your data, or delete your account whenever you choose.',
  },
];

export default function Services() {
  return (
    <div className="min-h-screen bg-[#0B091C] text-[#E8EAF5] font-sans relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: 'linear-gradient(90deg, #27E2B1 1px, transparent 1px), linear-gradient(#27E2B1 1px, transparent 1px)', backgroundSize: '60px 60px' }}
      ></div>

      <SiteNav />

      <main className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 py-16">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-3xl">
          <p className="text-xs text-[#8057FF] tracking-[0.3em] uppercase mb-4">Our Services</p>
          <h2 className="font-display text-4xl md:text-5xl font-bold leading-tight">
            Everything you need to
            <br />
            <span className="text-[#27E2B1]">pass things on safely.</span>
          </h2>
          <p className="mt-6 text-[#E8EAF5]/70 leading-relaxed">
            OathBox brings storage, trusted people and timing together in one place, with the controls to keep you in charge at every step.
          </p>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SERVICES.map(({ icon: Icon, title, text }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + i * 0.06 }}
              className="p-6 bg-[#12192A]/60 border border-[#8057FF]/20 rounded-2xl hover:border-[#27E2B1]/50 hover:shadow-[0_0_25px_rgba(39,226,177,0.12)] transition-all"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8057FF]/15 text-[#8057FF] mb-4">
                <Icon size={22} />
              </span>
              <h4 className="font-display text-lg font-bold mb-2">{title}</h4>
              <p className="text-sm text-[#E8EAF5]/60 leading-relaxed">{text}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap gap-4">
          <Link to="/register" className="px-8 py-4 border border-[#8057FF] font-bold tracking-[0.2em] text-sm hover:bg-[#8057FF]/10 hover:shadow-[0_0_20px_rgba(128,87,255,0.3)] transition-all">
            GET STARTED
          </Link>
          <Link to="/about" className="px-8 py-4 border border-white/10 font-bold tracking-[0.2em] text-sm text-[#E8EAF5]/70 hover:text-[#27E2B1] hover:border-[#27E2B1]/40 transition-all">
            LEARN MORE ABOUT US
          </Link>
        </div>
      </main>
    </div>
  );
}
