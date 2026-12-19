import { Link, useLocation } from 'react-router-dom';

const LINKS = [
  { to: '/', label: 'HOME' },
  { to: '/about', label: 'ABOUT' },
  { to: '/services', label: 'SERVICES' },
];

export default function SiteNav() {
  const { pathname } = useLocation();

  return (
    <nav className="relative z-10 flex flex-wrap justify-between items-center gap-4 px-6 md:px-12 py-6 border-b border-[#8057FF]/20 bg-[#0B091C]/50 backdrop-blur-md">
      <Link to="/" className="flex items-center gap-4">
        <div className="w-10 h-10 border-2 border-[#8057FF] rounded flex items-center justify-center rotate-45 relative">
          <div className="w-4 h-4 bg-[#27E2B1] absolute"></div>
          <div className="absolute text-[10px] font-bold text-[#0B091C] rotate-[-45deg]">O</div>
        </div>
        <div>
          <h1 className="font-display text-xl font-bold tracking-[0.2em] text-[#E8EAF5]">OATHBOX</h1>
          <p className="text-[9px] text-[#8057FF] tracking-[0.3em] uppercase mt-1">Digital Legacy Vault</p>
        </div>
      </Link>

      <div className="flex gap-6 md:gap-12 text-xs font-bold tracking-[0.2em]">
        {LINKS.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className={
              'pb-1 border-b-2 transition-colors hover:text-[#27E2B1] hover:border-[#27E2B1] ' +
              (pathname === l.to ? 'text-[#27E2B1] border-[#27E2B1]' : 'text-[#E8EAF5]/60 border-transparent')
            }
          >
            {l.label}
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-3 text-xs font-bold tracking-[0.2em] text-[#E8EAF5]/60">
        <Link to="/login" className={pathname === '/login' ? 'text-[#27E2B1]' : 'hover:text-white transition-colors'}>SIGN IN</Link>
        <Link to="/register" className="hover:text-white transition-colors">GET IN TOUCH</Link>
        <div className="w-3 h-3 rounded-full bg-[#FF5D73] shadow-[0_0_10px_#FF5D73]"></div>
      </div>
    </nav>
  );
}
