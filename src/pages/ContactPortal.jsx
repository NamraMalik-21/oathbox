import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Unlock, ArrowLeft, ShieldCheck, Download } from 'lucide-react';
import { unlockContactPortal } from '../lib/api';
import { motion } from 'framer-motion';

export default function ContactPortal() {
  const [email, setEmail] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [error, setError] = useState('');
  const [vaultData, setVaultData] = useState(null);

  const handleUnlock = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await unlockContactPortal(email, passphrase);
      setVaultData(data);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B091C] text-[#E8EAF5] font-sans flex items-center justify-center p-4">
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(90deg, #8057FF 1px, transparent 1px), linear-gradient(#8057FF 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      
      <div className="relative z-10 w-full max-w-4xl">
        <Link to="/login" className="inline-flex items-center gap-2 text-[#8057FF] hover:text-[#27E2B1] transition mb-8 font-bold text-sm tracking-widest uppercase">
          <ArrowLeft size={16} /> Back to Login
        </Link>

        {!vaultData ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-[#121426] p-8 md:p-12 rounded-3xl border border-white/5 shadow-2xl max-w-md mx-auto">
            <div className="w-16 h-16 bg-[#8057FF]/10 rounded-2xl flex items-center justify-center mb-6 border border-[#8057FF]/30 shadow-[0_0_30px_rgba(128,87,255,0.2)]">
              <Lock className="text-[#8057FF]" size={32} />
            </div>
            <h1 className="text-3xl font-display font-bold text-white mb-2">Trusted Contact Portal</h1>
            <p className="text-sm text-white/50 mb-8">Enter the owner's email and the offline passphrase they shared with you to unlock their legacy.</p>

            {error && <div className="mb-6 p-3 bg-[#FF5D73]/10 border border-[#FF5D73]/30 text-[#FF5D73] text-xs font-bold tracking-widest">{error}</div>}

            <form onSubmit={handleUnlock} className="space-y-4">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="Owner's Email Address" className="w-full bg-[#0B091C] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-[#8057FF] outline-none" />
              <input type="text" value={passphrase} onChange={e => setPassphrase(e.target.value)} required placeholder="Offline Passphrase (Secret)" className="w-full bg-[#0B091C] border border-white/10 rounded-xl px-4 py-3 text-sm text-[#27E2B1] font-mono tracking-widest focus:border-[#27E2B1] outline-none" />
              <button type="submit" className="w-full bg-[#8057FF] hover:bg-[#6c46f5] text-white font-bold py-3 rounded-xl transition shadow-[0_0_20px_rgba(128,87,255,0.4)] flex justify-center items-center gap-2">
                <Unlock size={18} /> Unlock Vault
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="bg-[#121426] p-8 md:p-12 rounded-3xl border border-[#27E2B1]/30 shadow-[0_0_50px_rgba(39,226,177,0.1)] mb-8 text-center">
              <ShieldCheck className="mx-auto text-[#27E2B1] mb-4" size={48} />
              <h2 className="text-3xl font-display font-bold text-white mb-2">Vault Unlocked</h2>
              <p className="text-[#27E2B1] font-bold tracking-widest uppercase text-sm mb-4">Legacy of {vaultData.owner_name}</p>
              <p className="text-white/60">You have successfully verified the offline passphrase. The items below were assigned to you.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {vaultData.items.map((item, i) => (
                <div key={i} className="p-px rounded-2xl bg-linear-to-br from-[#27E2B1]/40 to-transparent">
                  <div className="bg-[#121426] p-6 rounded-[calc(1rem-1px)] h-full relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-bold text-lg text-white">{item.title}</h4>
                      <span className="text-[10px] bg-[#27E2B1]/10 text-[#27E2B1] border border-[#27E2B1]/30 px-2 py-1 rounded uppercase tracking-widest">{item.category}</span>
                    </div>
                    <div className="p-3 bg-[#0B091C] rounded-lg border border-white/5">
                      <p className="text-xs font-mono text-white/70 break-all">{item.content}</p>
                    </div>
                  </div>
                </div>
              ))}
              {vaultData.items.length === 0 && <p className="text-white/50 col-span-2 text-center">No items were stored in this vault.</p>}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}