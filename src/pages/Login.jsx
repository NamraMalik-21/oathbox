import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { loginUser } from '../lib/api';

const CyberVault = () => (
  <div className="relative flex flex-col items-center justify-center">
    <div className="absolute left-[-40px] top-1/2 -translate-y-1/2 flex flex-col gap-2">
      <div className="w-6 h-[2px] bg-[#8057FF]"></div>
      <div className="w-2 h-8 border-l-2 border-y-2 border-[#8057FF]"></div>
      <div className="w-6 h-[2px] bg-[#8057FF]"></div>
    </div>
    <div className="absolute right-[-40px] top-1/2 -translate-y-1/2 flex flex-col gap-2 items-end">
      <div className="w-6 h-[2px] bg-[#8057FF]"></div>
      <div className="w-2 h-8 border-r-2 border-y-2 border-[#8057FF]"></div>
      <div className="w-6 h-[2px] bg-[#8057FF]"></div>
    </div>

    <svg width="360" height="360" viewBox="0 0 200 200" className="drop-shadow-[0_0_40px_rgba(128,87,255,0.2)]">
      <polygon points="100,5 160,25 195,80 195,120 160,175 100,195 40,175 5,120 5,80 40,25" fill="none" stroke="#8057FF" strokeWidth="1" className="opacity-50" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
        <polygon key={i} points="100,100 100,30 130,40" fill={i % 2 === 0 ? "#1A1635" : "#12192A"} stroke="#8057FF" strokeWidth="1.5" transform={`rotate(${angle} 100 100)`} className="hover:fill-[#8057FF]/20 transition-all duration-500" />
      ))}
      <polygon points="100,20 135,30 160,70 160,130 135,170 100,180 65,170 40,130 40,70 65,30" fill="none" stroke="#8057FF" strokeWidth="4" />
      <circle cx="100" cy="100" r="22" fill="#0B091C" stroke="#8057FF" strokeWidth="2" />
      <circle cx="100" cy="100" r="12" fill="#27E2B1" className="animate-pulse drop-shadow-[0_0_15px_#27E2B1]" />
      <rect x="95" y="98" width="10" height="8" rx="1" fill="#0B091C" />
      <path d="M 97 98 L 97 94 A 3 3 0 0 1 103 94 L 103 98" fill="none" stroke="#0B091C" strokeWidth="1.5" />
      <polygon points="100,25 105,35 95,35" fill="#E8EAF5" className="animate-bounce" />
      <polygon points="100,175 105,165 95,165" fill="#E8EAF5" className="animate-bounce" />
      <text x="100" y="50" textAnchor="middle" fill="#E8EAF5" fontSize="8" letterSpacing="1" className="font-bold opacity-80">DIGITAL</text>
      <text x="100" y="60" textAnchor="middle" fill="#E8EAF5" fontSize="8" letterSpacing="1" className="font-bold opacity-80">LEGACY</text>
      <text x="100" y="70" textAnchor="middle" fill="#E8EAF5" fontSize="8" letterSpacing="1" className="font-bold opacity-80">VAULT</text>
    </svg>

    <div className="mt-8 flex flex-col items-center gap-2">
      <div className="w-48 h-[3px] bg-[#12192A] rounded-full overflow-hidden">
        <motion.div className="h-full bg-[#27E2B1]" animate={{ x: ['-100%', '100%'] }} transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }} />
      </div>
      <span className="text-[9px] tracking-[0.4em] text-[#27E2B1] uppercase animate-pulse">Scanning...</span>
    </div>
  </div>
);

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await loginUser({ email, password });
      
      // BULLETPROOF REDIRECT LOGIC
      const userRole = data.user?.role?.toLowerCase() || 'owner';
      
      if (userRole === 'admin') {
        navigate('/admin'); 
      } else {
        navigate('/dashboard'); 
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B091C] text-[#E8EAF5] font-sans relative overflow-hidden flex flex-col">
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(90deg, #8057FF 1px, transparent 1px), linear-gradient(#8057FF 1px, transparent 1px)', backgroundSize: '80px 80px' }}></div>
      <div className="absolute inset-0 pointer-events-none opacity-[0.02]" style={{ backgroundImage: 'linear-gradient(90deg, #27E2B1 1px, transparent 1px), linear-gradient(#27E2B1 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

      <nav className="relative z-10 flex justify-between items-center px-12 py-6 border-b border-[#8057FF]/20 bg-[#0B091C]/50 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 border-2 border-[#8057FF] rounded flex items-center justify-center rotate-45 relative">
            <div className="w-4 h-4 bg-[#27E2B1] absolute"></div>
            <div className="absolute text-[10px] font-bold text-[#0B091C] rotate-[-45deg]">O</div>
          </div>
          <div>
            <h1 className="font-display text-xl font-bold tracking-[0.2em] text-[#E8EAF5]">OATHBOX</h1>
            <p className="text-[9px] text-[#8057FF] tracking-[0.3em] uppercase mt-1">Digital Legacy Vault</p>
          </div>
        </div>
        
        <div className="hidden md:flex gap-12 text-xs font-bold tracking-[0.2em] text-[#E8EAF5]/60">
          <a href="/" onClick={() => sessionStorage.removeItem('introPlayed')} className="hover:text-[#27E2B1] transition-colors border-b-2 border-transparent hover:border-[#27E2B1] pb-1">HOME</a>
          <Link to="/about" className="hover:text-[#27E2B1] transition-colors border-b-2 border-transparent hover:border-[#27E2B1] pb-1">ABOUT</Link>
          <Link to="/services" className="hover:text-[#27E2B1] transition-colors border-b-2 border-transparent hover:border-[#27E2B1] pb-1">SERVICES</Link>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold tracking-[0.2em] text-[#E8EAF5]/60">
          <Link to="/register" className="hover:text-white transition-colors">GET IN TOUCH</Link>
          <div className="w-3 h-3 rounded-full bg-[#FF5D73] shadow-[0_0_10px_#FF5D73]"></div>
        </div>
      </nav>

      <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-2 items-center px-8 md:px-24 gap-12">
        <motion.div className="max-w-md w-full" initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
          <div className="absolute -left-10 top-20 w-8 h-8 border-l-2 border-t-2 border-[#8057FF]/40"></div>
          <div className="absolute -right-10 bottom-20 w-8 h-8 border-r-2 border-b-2 border-[#8057FF]/40"></div>

          <h2 className="text-3xl font-display font-bold tracking-[0.15em] text-[#E8EAF5] mb-2">LOGIN DETAILS</h2>
          <p className="text-xs text-[#8057FF] tracking-[0.3em] uppercase mb-10">A First Class Digital Vault</p>

          {error && <div className="mb-6 p-3 bg-[#FF5D73]/10 border border-[#FF5D73]/30 text-[#FF5D73] text-xs tracking-widest">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative group">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-[#12192A]/60 border border-[#8057FF]/20 text-[#E8EAF5] px-5 py-4 text-sm tracking-widest outline-none transition-all focus:border-[#8057FF] focus:bg-[#12192A] placeholder:text-[#E8EAF5]/30" placeholder="USER NAME OR EMAIL" />
            </div>
            <div className="relative group">
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full bg-[#12192A]/60 border border-[#8057FF]/20 text-[#E8EAF5] px-5 py-4 text-sm tracking-widest outline-none transition-all focus:border-[#8057FF] focus:bg-[#12192A] placeholder:text-[#E8EAF5]/30" placeholder="PASSWORD" />
            </div>
            <motion.button type="submit" disabled={loading} whileHover={{ scale: loading ? 1 : 1.02 }} whileTap={{ scale: 0.98 }} className="w-full py-4 mt-2 bg-transparent border border-[#8057FF] text-[#E8EAF5] font-bold tracking-[0.2em] text-sm hover:bg-[#8057FF]/10 hover:shadow-[0_0_20px_rgba(128,87,255,0.3)] transition-all disabled:opacity-50 relative group">
              <span className="relative z-10">{loading ? 'AUTHENTICATING...' : '+ SIGN IN'}</span>
              <div className="absolute inset-0 bg-gradient-to-r from-[#8057FF]/0 via-[#8057FF]/20 to-[#8057FF]/0 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </motion.button>
          </form>

          <div className="mt-8 flex flex-col gap-3 text-xs tracking-[0.15em] text-[#E8EAF5]/50">
            <Link to="/forgot-password" className="hover:text-[#27E2B1] transition">Forgot Password?</Link>
            <Link to="/register" className="hover:text-[#27E2B1] transition">Register Your Account</Link>
          </div>
          
          <div className="w-1/2 h-[2px] bg-gradient-to-r from-[#FF5D73] to-transparent mt-6"></div>

          {/* NEW CONTACT PORTAL LINK */}
          <div className="mt-8 border-t border-white/10 pt-6 text-center">
            <Link to="/contact-portal" className="inline-block px-6 py-3 bg-[#27E2B1]/10 border border-[#27E2B1]/30 text-[#27E2B1] font-bold text-sm tracking-widest uppercase rounded-xl hover:bg-[#27E2B1] hover:text-black transition-colors">
              Access as Trusted Contact →
            </Link>
          </div>

        </motion.div>

        <motion.div className="hidden lg:flex justify-center items-center relative h-full" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }}>
          <CyberVault />
        </motion.div>
      </div>
    </div>
  );
}