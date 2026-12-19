import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldAlert, Users, Database, Activity, ShieldCheck, 
  Search, Bell, Home, Lock, Settings, BarChart2, Zap, Shield, 
  Trash2, Ban, Key, LogOut, PieChart, FileText, Sun, Moon
} from 'lucide-react';
import { getAdminData, adminAction, adminDeleteVaultItem } from '../lib/api';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState({ users: [], logs: [], vault_items: [] });
  const [loading, setLoading] = useState(true);
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  
  // UI States
  const [searchQuery, setSearchQuery] = useState('');
  const [timeFilter, setTimeFilter] = useState('Last 30 Days');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAllEvents, setShowAllEvents] = useState(false);
  const [theme, setTheme] = useState('dark'); // 'dark' or 'light'
  
  // Settings State
  const [settings, setSettings] = useState({
    maintenance: false,
    demoMode: true,
    strictLogging: true,
    emailAlerts: false
  });

  const fetchData = async () => {
    try {
      const res = await getAdminData();
      setData({
        users: Array.isArray(res.users) ? res.users : [],
        logs: Array.isArray(res.logs) ? res.logs : [],
        vault_items: Array.isArray(res.vault_items) ? res.vault_items : []
      });
    } catch (err) {
      console.error("Failed to load Admin Data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('oathbox_user');
    if (!savedUser) { navigate('/login'); return; }
    const parsed = JSON.parse(savedUser);
    if (parsed.role !== 'admin') { navigate('/dashboard'); return; }
    
    fetchData();

    // AUTO-REFRESH: Polling every 10 seconds
    const interval = setInterval(() => {
      fetchData();
    }, 10000);

    return () => clearInterval(interval);
  }, [navigate]);

  const handleAction = async (action, userId) => {
    if (action === 'delete' && !window.confirm("WARNING: Delete user and ALL data?")) return;
    try {
      const res = await adminAction(action, userId);
      if (action === 'reset_password') alert(`✅ Password Reset!\nTemp Password: ${res.temp_password}`);
      else alert(`✅ ${res.message}`);
      fetchData(); 
    } catch (err) { alert("Error: " + err.message); }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm("As Admin, delete this vault item permanently?")) return;
    try {
      await adminDeleteVaultItem(itemId);
      alert("Vault item deleted.");
      fetchData();
    } catch (e) { alert("Error deleting item."); }
  };

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleLogout = () => { localStorage.removeItem('oathbox_user'); navigate('/login'); };

  const filteredUsers = data.users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const chartPaths = {
    'Last 30 Days': { line: 'M0,180 C100,150 150,50 250,100 C350,150 400,50 500,80 C600,110 700,40 800,80', xAxis: ['Jan 1', 'Jan 7', 'Jan 14', 'Jan 21', 'Jan 30'] },
    'Last 7 Days': { line: 'M0,100 C100,80 150,180 250,120 C350,60 400,100 500,50 C600,150 700,80 800,100', xAxis: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] },
    'Last 24 Hours': { line: 'M0,150 L100,50 L200,150 L300,50 L400,150 L500,50 L600,150 L700,50 L800,150', xAxis: ['00:00', '06:00', '12:00', '18:00', '24:00'] }
  };

  // Theme Helpers
  const isDark = theme === 'dark';
  const bgMain = isDark ? 'bg-[#0B091C]' : 'bg-gray-100';
  const textMain = isDark ? 'text-[#E8EAF5]' : 'text-gray-900';
  const bgSidebar = isDark ? 'bg-[#0B091C]/90' : 'bg-white shadow-xl';
  const bgCard = isDark ? 'bg-[#121426]' : 'bg-white shadow-lg border border-gray-200';
  const textMuted = isDark ? 'text-white/50' : 'text-gray-500';
  const borderCol = isDark ? 'border-white/5' : 'border-gray-200';
  const bgTopbar = isDark ? 'bg-[#0B091C]/50' : 'bg-white/80';

  if (loading) return <div className={`min-h-screen ${bgMain} ${textMain} flex items-center justify-center`}>Loading Command Center...</div>;

  return (
    <div className={`min-h-screen ${bgMain} ${textMain} font-sans flex overflow-hidden transition-colors duration-500`}>
      
      {/* SIDEBAR */}
      <aside className={`w-64 ${bgSidebar} border-r ${borderCol} flex flex-col z-20 transition-colors duration-500`}>
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-[#8057FF] rotate-45 flex items-center justify-center rounded shadow-[0_0_15px_rgba(128,87,255,0.5)]">
            <Lock size={16} className="text-white -rotate-45" />
          </div>
          <div>
            <h1 className={`font-display font-bold text-xl tracking-widest ${isDark ? 'text-white' : 'text-gray-900'}`}>OATHBOX</h1>
            <p className="text-[8px] text-[#8057FF] tracking-[0.2em] uppercase">Admin Portal</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {[
            { name: 'Dashboard', icon: Home },
            { name: 'User Management', icon: Users },
            { name: 'Vault Overview', icon: Database },
            { name: 'Security Logs', icon: ShieldAlert },
            { name: 'Analytics', icon: PieChart },
            { name: 'System Settings', icon: Settings },
          ].map((item) => (
            <button 
              key={item.name}
              onClick={() => setActiveMenu(item.name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeMenu === item.name ? 'bg-[#8057FF]/20 text-[#8057FF] border-l-4 border-[#8057FF]' : `${textMuted} hover:bg-black/5 hover:text-[#8057FF]`}`}
            >
              <item.icon size={18} /> <span className="font-semibold text-sm">{item.name}</span>
            </button>
          ))}
        </nav>

        <button onClick={handleLogout} className="flex items-center gap-3 px-8 py-4 text-[#FF5D73] hover:bg-[#FF5D73]/10 transition-colors border-t border-gray-500/20">
          <LogOut size={18} /> <span className="font-bold text-sm">Log Out</span>
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto relative z-10 flex flex-col">
        
        {/* TOP NAVBAR */}
        <header className={`h-20 flex items-center justify-between px-8 border-b ${borderCol} ${bgTopbar} backdrop-blur-md sticky top-0 z-30 transition-colors duration-500`}>
          <div className="flex-1 max-w-md relative">
            <Search className={`absolute left-4 top-1/2 -translate-y-1/2 ${textMuted}`} size={18} />
            <input 
              type="text" 
              placeholder="Search users..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full ${isDark ? 'bg-white/5 border-white/10' : 'bg-gray-100 border-gray-300'} border rounded-full py-2 pl-12 pr-4 text-sm focus:outline-none focus:border-[#8057FF] transition`} 
            />
          </div>
          <div className="flex items-center gap-6 relative">
            
            {/* THEME TOGGLE */}
            <button onClick={() => setTheme(isDark ? 'light' : 'dark')} className={`${textMuted} hover:text-[#8057FF] transition`}>
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* NOTIFICATIONS */}
            <button onClick={() => setShowNotifications(!showNotifications)} className={`relative ${textMuted} hover:text-[#8057FF] transition`}>
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#FF5D73] rounded-full"></span>
            </button>
            
            <AnimatePresence>
              {showNotifications && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className={`absolute top-10 right-12 w-80 ${bgCard} border ${borderCol} rounded-xl shadow-2xl overflow-hidden z-50`}>
                  <div className={`p-4 border-b ${borderCol} ${isDark ? 'bg-white/5' : 'bg-gray-50'} font-bold text-sm`}>Recent Notifications</div>
                  <div className="max-h-64 overflow-y-auto p-2">
                    {data.logs.slice(0, 5).map((log, i) => (
                      <div key={i} className={`p-3 hover:bg-black/5 rounded-lg border-b ${borderCol} last:border-0`}>
                        <p className="text-xs font-bold text-[#27E2B1] uppercase">{log.action}</p>
                        <p className={`text-xs ${textMuted} mt-1`}>{log.details || log.target}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="w-10 h-10 bg-gradient-to-br from-[#8057FF] to-[#D52ACB] rounded-full flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(128,87,255,0.5)]">A</div>
          </div>
        </header>

        <div className="p-8">
          
          {/* ==================== 1. DASHBOARD VIEW ==================== */}
          {activeMenu === 'Dashboard' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-2xl bg-[#27E2B1]/10 border border-[#27E2B1]/30 flex items-center justify-center shadow-[0_0_30px_rgba(39,226,177,0.2)]">
                  <Shield className="text-[#27E2B1]" size={32} />
                </div>
                <div>
                  <h2 className={`text-3xl font-display font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Welcome, Admin.</h2>
                  <p className={`${textMuted} text-sm`}>Manage the Oathbox ecosystem with confidence.</p>
                </div>
              </div>

              {/* Stat Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
                {[
                  { label: 'Total Users', value: data.users.length, icon: Users, color: 'text-[#27E2B1]', bg: 'bg-[#27E2B1]/10', spark: 'M0,20 Q10,15 20,18 T40,5 T60,10 T80,0 T100,5' },
                  { label: 'Active Vaults', value: data.users.filter(u => u.status === 'Active' || !u.status).length, icon: Lock, color: 'text-[#8057FF]', bg: 'bg-[#8057FF]/10', spark: 'M0,15 Q15,5 30,18 T60,10 T90,2 T100,8' },
                  { label: 'Vault Items', value: data.vault_items.length, icon: Database, color: 'text-[#D52ACB]', bg: 'bg-[#D52ACB]/10', spark: 'M0,10 Q20,20 40,5 T70,15 T100,2' },
                  { label: 'System Health', value: '99.9%', icon: ShieldCheck, color: 'text-[#FFB84D]', bg: 'bg-[#FFB84D]/10', spark: 'M0,15 Q25,18 50,10 T80,15 T100,0' },
                ].map((stat, i) => (
                  <div key={i} className={`${bgCard} p-6 rounded-2xl relative overflow-hidden group transition-colors duration-500`}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className={`${textMuted} text-xs font-bold uppercase tracking-widest mb-1`}>{stat.label}</p>
                        <p className={`text-4xl font-display font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{stat.value}</p>
                      </div>
                      <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}><stat.icon size={24} /></div>
                    </div>
                    <svg viewBox="0 0 100 25" className="absolute bottom-0 left-0 w-full h-12 opacity-30 group-hover:opacity-100 transition-opacity" preserveAspectRatio="none">
                      <path d={stat.spark} fill="none" stroke="currentColor" strokeWidth="2" className={stat.color} />
                    </svg>
                  </div>
                ))}
              </div>

              {/* Chart & Events */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <div className={`lg:col-span-2 ${bgCard} p-6 rounded-2xl transition-colors duration-500`}>
                  <div className="flex justify-between items-center mb-8">
                    <h3 className={`font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}><BarChart2 className="text-[#8057FF]" /> Platform Overview</h3>
                    <select value={timeFilter} onChange={(e) => setTimeFilter(e.target.value)} className={`${isDark ? 'bg-[#0B091C] border-white/10 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'} border rounded-lg text-xs px-3 py-2 outline-none cursor-pointer`}>
                      <option value="Last 30 Days">Last 30 Days</option>
                      <option value="Last 7 Days">Last 7 Days</option>
                      <option value="Last 24 Hours">Last 24 Hours</option>
                    </select>
                  </div>
                  <div className="relative h-64 w-full">
                    <svg className="w-full h-full" viewBox="0 0 800 200" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8057FF" stopOpacity="0.5" />
                          <stop offset="100%" stopColor="#8057FF" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      {[0, 50, 100, 150, 200].map(y => <line key={y} x1="0" y1={y} x2="800" y2={y} stroke={isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"} strokeWidth="1" />)}
                      <path d={`${chartPaths[timeFilter].line} L800,200 L0,200 Z`} fill="url(#lineGrad)" />
                      <path d={chartPaths[timeFilter].line} fill="none" stroke="#27E2B1" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                    <div className={`flex justify-between mt-2 text-[10px] ${textMuted} uppercase font-bold tracking-widest`}>
                      {chartPaths[timeFilter].xAxis.map(label => <span key={label}>{label}</span>)}
                    </div>
                  </div>
                </div>

                <div className={`${bgCard} p-6 rounded-2xl flex flex-col transition-colors duration-500`}>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className={`font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}><Zap className="text-[#FFB84D]" /> Recent Events</h3>
                    <button onClick={() => setShowAllEvents(!showAllEvents)} className="text-xs text-[#8057FF] hover:underline font-bold">
                      {showAllEvents ? 'Show Less' : 'View All'}
                    </button>
                  </div>
                  <div className={`space-y-4 overflow-y-auto ${showAllEvents ? 'max-h-[400px]' : 'max-h-[250px]'} pr-2 custom-scrollbar transition-all`}>
                    {data.logs.slice(0, showAllEvents ? 20 : 4).map((log, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="mt-1 w-2 h-2 rounded-full bg-[#27E2B1] ring-4 ring-[#27E2B1]/20"></div>
                        <div>
                          <p className={`text-sm font-semibold ${isDark ? 'text-white/90' : 'text-gray-900'} capitalize`}>{log.action}</p>
                          <p className={`text-xs ${textMuted} line-clamp-2`}>{log.details || log.target}</p>
                        </div>
                      </div>
                    ))}
                    {data.logs.length === 0 && <p className={`text-sm ${textMuted}`}>No recent events.</p>}
                  </div>
                </div>
              </div>

              {/* BOTTOM ROW RESTORED */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className={`${bgCard} p-6 rounded-2xl flex flex-col justify-between transition-colors duration-500`}>
                  <h3 className={`font-bold mb-4 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}><PieChart className="text-[#8057FF]" size={18}/> Vault Distribution</h3>
                  <div className="flex items-center justify-center relative w-32 h-32 mx-auto mb-4">
                    <div className="absolute inset-0 rounded-full" style={{ background: 'conic-gradient(#8057FF 0% 62%, #27E2B1 62% 86%, #D52ACB 86% 100%)' }}></div>
                    <div className={`absolute inset-3 ${isDark ? 'bg-[#121426]' : 'bg-white'} rounded-full flex flex-col items-center justify-center transition-colors duration-500`}>
                      <span className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{data.vault_items.length}</span>
                      <span className={`text-[8px] ${textMuted} uppercase`}>Total Items</span>
                    </div>
                  </div>
                  <div className={`space-y-2 text-xs ${textMuted}`}>
                    <div className="flex justify-between items-center"><span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#8057FF]"></div> Documents</span> <span className="font-bold">62%</span></div>
                    <div className="flex justify-between items-center"><span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#27E2B1]"></div> Accounts</span> <span className="font-bold">24%</span></div>
                    <div className="flex justify-between items-center"><span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#D52ACB]"></div> Other</span> <span className="font-bold">14%</span></div>
                  </div>
                </div>

                <div className={`${bgCard} p-6 rounded-2xl md:col-span-2 transition-colors duration-500`}>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className={`font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}><ShieldCheck className="text-[#27E2B1]" /> Security Insights</h3>
                    <span className="bg-[#27E2B1]/10 text-[#27E2B1] text-xs px-2 py-1 rounded border border-[#27E2B1]/30 font-bold">All Secure</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Biometric Enabled', val: 'Active', icon: Users, color: 'text-[#27E2B1]' },
                      { label: '2FA Active', val: 'Enabled', icon: Lock, color: 'text-[#8057FF]' },
                      { label: 'Threats Blocked', val: '12.4K', icon: ShieldAlert, color: 'text-[#FF5D73]' },
                      { label: 'Global Protection', val: '100%', icon: Shield, color: 'text-[#FFB84D]' },
                    ].map((insight, i) => (
                      <div key={i} className={`${isDark ? 'bg-white/5' : 'bg-gray-50'} border ${borderCol} rounded-xl p-4 text-center hover:bg-black/5 transition`}>
                        <insight.icon size={24} className={`mx-auto mb-2 ${insight.color}`} />
                        <p className={`text-[10px] ${textMuted} uppercase mb-1`}>{insight.label}</p>
                        <p className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{insight.val}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ==================== 2. USER MANAGEMENT ==================== */}
          {activeMenu === 'User Management' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <h2 className={`text-3xl font-display font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-6`}>Entity Management</h2>
              <div className={`${bgCard} rounded-2xl overflow-hidden transition-colors duration-500`}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className={`${isDark ? 'bg-[#0B091C] text-white/50' : 'bg-gray-100 text-gray-500'} uppercase text-[10px] tracking-widest border-b ${borderCol}`}>
                      <tr>
                        <th className="px-6 py-4">Name</th>
                        <th className="px-6 py-4">Email</th>
                        <th className="px-6 py-4">Role</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${borderCol}`}>
                      {filteredUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-black/5 transition-colors">
                          <td className={`px-6 py-4 font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{u.name}</td>
                          <td className={`px-6 py-4 ${textMuted}`}>{u.email}</td>
                          <td className="px-6 py-4"><span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest ${u.role === 'admin' ? 'bg-[#FF5D73]/20 text-[#FF5D73]' : 'bg-[#8057FF]/20 text-[#8057FF]'}`}>{u.role}</span></td>
                          <td className="px-6 py-4"><span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest ${u.status === 'Banned' ? 'bg-[#FF5D73]/20 text-[#FF5D73]' : 'bg-[#27E2B1]/20 text-[#27E2B1]'}`}>{u.status || 'Active'}</span></td>
                          <td className="px-6 py-4 flex justify-end gap-2">
                            <button onClick={() => handleAction('reset_password', u.id)} className="p-2 bg-[#FFB84D]/10 text-[#FFB84D] hover:bg-[#FFB84D]/20 rounded-lg transition" title="Reset Password"><Key size={16} /></button>
                            <button onClick={() => handleAction(u.status === 'Banned' ? 'unban' : 'ban', u.id)} className="p-2 bg-[#8057FF]/10 text-[#8057FF] hover:bg-[#8057FF]/20 rounded-lg transition" title="Ban/Unban"><Ban size={16} /></button>
                            <button onClick={() => handleAction('delete', u.id)} className="p-2 bg-[#FF5D73]/10 text-[#FF5D73] hover:bg-[#FF5D73]/20 rounded-lg transition" title="Delete"><Trash2 size={16} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredUsers.length === 0 && <div className={`p-8 text-center ${textMuted}`}>No users found matching your search.</div>}
                </div>
              </div>
            </motion.div>
          )}

          {/* ==================== 3. VAULT OVERVIEW (UPDATED TO SHOW CONTENT & DELETE) ==================== */}
          {activeMenu === 'Vault Overview' && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <h2 className={`text-3xl font-display font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-6`}>Global Vault Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {data.vault_items.map((item, i) => (
                  <div key={i} className="p-px rounded-2xl bg-gradient-to-br from-[#8057FF]/40 to-transparent hover:from-[#27E2B1]/40 transition-all duration-300 group">
                    <div className={`${isDark ? 'bg-[#121426]' : 'bg-white'} p-6 rounded-[calc(1rem-1px)] h-full relative overflow-hidden flex flex-col transition-colors duration-500`}>
                      <div className="absolute -right-4 -top-4 w-16 h-16 bg-[#8057FF]/10 rounded-full blur-xl group-hover:bg-[#27E2B1]/20 transition-all"></div>
                      
                      <div className="flex justify-between items-start mb-4 relative z-10">
                        <FileText className="text-[#8057FF]" size={24} />
                        <div className="flex gap-2 items-center">
                          <span className={`text-[10px] ${isDark ? 'bg-white/5' : 'bg-gray-100'} px-2 py-1 rounded uppercase tracking-widest ${textMuted}`}>{item.category}</span>
                          <button 
                            onClick={() => handleDeleteItem(item.id)} 
                            className="text-[#FF5D73]/50 hover:text-[#FF5D73] transition"
                            title="Delete Item"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      
                      <h4 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'} text-lg mb-1 relative z-10`}>{item.title}</h4>
                      <p className={`text-xs ${textMuted} mb-3 relative z-10`}>Owner ID: {item.user_id}</p>

                      {/* ACTUAL CONTENT */}
                      <div className={`mt-auto p-3 rounded-lg ${isDark ? 'bg-black/30 border border-white/5' : 'bg-gray-50 border border-gray-200'} relative z-10`}>
                        <p className={`text-xs font-mono break-all line-clamp-4 ${isDark ? 'text-white/70' : 'text-gray-600'}`}>
                          {item.content || 'No text content.'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                {data.vault_items.length === 0 && <div className={`col-span-full ${textMuted} text-center py-10`}>No vault items found in the system.</div>}
              </div>
            </motion.div>
          )}

          {/* ==================== 4. SECURITY LOGS ==================== */}
          {activeMenu === 'Security Logs' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <h2 className={`text-3xl font-display font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-6`}>System Security Logs</h2>
              <div className={`${bgCard} p-8 rounded-2xl transition-colors duration-500`}>
                <div className={`relative border-l-2 border-[#8057FF]/30 ml-4 space-y-8`}>
                  {data.logs.map((log, i) => (
                    <div key={i} className="relative pl-8">
                      <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full ${isDark ? 'bg-[#0B091C]' : 'bg-white'} border-2 border-[#27E2B1] shadow-[0_0_10px_#27E2B1]`}></div>
                      <div className={`${isDark ? 'bg-[#0B091C]' : 'bg-gray-50'} p-4 rounded-xl border ${borderCol}`}>
                        <p className="text-sm font-bold text-[#27E2B1] uppercase">{log.action}</p>
                        <p className={`${isDark ? 'text-white/70' : 'text-gray-700'} text-sm mt-1`}>{log.details || log.target}</p>
                        <p className={`text-[10px] ${textMuted} mt-2 font-mono`}>{log.created_at || log.timestamp || 'Recently'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* ==================== 5. ANALYTICS ==================== */}
          {activeMenu === 'Analytics' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 className={`text-3xl font-display font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-6`}>System Analytics</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className={`${bgCard} p-8 rounded-2xl flex flex-col items-center justify-center h-80 transition-colors duration-500`}>
                  <h3 className={`font-bold mb-6 text-xl ${isDark ? 'text-white' : 'text-gray-900'}`}>Vault Status Breakdown</h3>
                  <div className="relative w-48 h-48">
                    <div className="absolute inset-0 rounded-full animate-[spin_10s_linear_infinite]" style={{ background: 'conic-gradient(#27E2B1 0% 75%, #FF5D73 75% 100%)' }}></div>
                    <div className={`absolute inset-4 ${isDark ? 'bg-[#121426]' : 'bg-white'} rounded-full flex flex-col items-center justify-center transition-colors duration-500`}>
                      <span className="text-3xl font-bold text-[#27E2B1]">75%</span>
                      <span className={`text-xs ${textMuted}`}>Active</span>
                    </div>
                  </div>
                </div>
                <div className={`${bgCard} p-8 rounded-2xl flex flex-col justify-center h-80 transition-colors duration-500`}>
                   <h3 className={`font-bold mb-6 text-xl ${isDark ? 'text-white' : 'text-gray-900'}`}>System Usage</h3>
                   <div className="space-y-6">
                     <div>
                       <div className={`flex justify-between text-sm mb-2 ${isDark ? 'text-white' : 'text-gray-700'}`}><span>CPU Usage</span><span className="text-[#27E2B1]">12%</span></div>
                       <div className={`w-full ${isDark ? 'bg-[#0B091C]' : 'bg-gray-200'} rounded-full h-3`}><div className="bg-[#27E2B1] h-3 rounded-full w-[12%] shadow-[0_0_10px_#27E2B1]"></div></div>
                     </div>
                     <div>
                       <div className={`flex justify-between text-sm mb-2 ${isDark ? 'text-white' : 'text-gray-700'}`}><span>Database Load</span><span className="text-[#8057FF]">45%</span></div>
                       <div className={`w-full ${isDark ? 'bg-[#0B091C]' : 'bg-gray-200'} rounded-full h-3`}><div className="bg-[#8057FF] h-3 rounded-full w-[45%] shadow-[0_0_10px_#8057FF]"></div></div>
                     </div>
                     <div>
                       <div className={`flex justify-between text-sm mb-2 ${isDark ? 'text-white' : 'text-gray-700'}`}><span>Network Traffic</span><span className="text-[#D52ACB]">68%</span></div>
                       <div className={`w-full ${isDark ? 'bg-[#0B091C]' : 'bg-gray-200'} rounded-full h-3`}><div className="bg-[#D52ACB] h-3 rounded-full w-[68%] shadow-[0_0_10px_#D52ACB]"></div></div>
                     </div>
                   </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ==================== 6. SYSTEM SETTINGS ==================== */}
          {activeMenu === 'System Settings' && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <h2 className={`text-3xl font-display font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-6`}>System Settings</h2>
              <div className={`${bgCard} p-8 rounded-2xl max-w-2xl transition-colors duration-500`}>
                <div className="space-y-6">
                  
                  {/* Theme Toggle Setting */}
                  <div className={`flex justify-between items-center border-b ${borderCol} pb-4`}>
                    <div>
                      <p className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Display Theme</p>
                      <p className={`text-xs ${textMuted}`}>Switch between Day and Night mode.</p>
                    </div>
                    <button onClick={() => setTheme(isDark ? 'light' : 'dark')} className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-2 ${isDark ? 'bg-[#8057FF] text-white' : 'bg-gray-200 text-gray-800'}`}>
                      {isDark ? <><Sun size={16}/> Light Mode</> : <><Moon size={16}/> Dark Mode</>}
                    </button>
                  </div>

                  {/* Other Toggles */}
                  {[
                    { key: 'maintenance', label: 'Maintenance Mode', desc: 'Temporarily disable user access to the vault.' },
                    { key: 'demoMode', label: 'Demo Mode', desc: 'Enable fast-forwarding of system clocks for presentations.' },
                    { key: 'strictLogging', label: 'Strict Audit Logging', desc: 'Log every single click and database query.' },
                    { key: 'emailAlerts', label: 'Admin Email Alerts', desc: 'Receive emails when a release drill is triggered.' },
                  ].map((setting) => (
                    <div key={setting.key} className={`flex justify-between items-center border-b ${borderCol} pb-4 last:border-0 last:pb-0`}>
                      <div>
                        <p className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{setting.label}</p>
                        <p className={`text-xs ${textMuted}`}>{setting.desc}</p>
                      </div>
                      <div 
                        onClick={() => toggleSetting(setting.key)}
                        className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${settings[setting.key] ? 'bg-[#27E2B1]' : (isDark ? 'bg-white/10' : 'bg-gray-300')}`}
                      >
                        <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${settings[setting.key] ? 'translate-x-6' : 'translate-x-0'}`}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

        </div>
      </main>
    </div>
  );
}