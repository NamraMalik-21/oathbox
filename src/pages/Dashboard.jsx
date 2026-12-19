import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, FolderLock, Users, Clock, Plus, Loader2, Activity, Lock, FileText, Key, Image, MessageSquare, Database, CheckCircle, UserPlus, Upload, Play, Trash2, FastForward, Settings, Download, UserX, User } from 'lucide-react';
import { getVaultItems, addVaultItem, deleteVaultItem, getContacts, addContact, performCheckin, getAuditLog, saveSecuritySettings, runReleaseDrill, logoutUser, accountAction } from '../lib/api';

const SecurityScanner = () => (
  <div className="relative w-72 h-72 flex items-center justify-center perspective-1000">
    <div className="absolute inset-0 rounded-full border border-[#8057FF]/20 bg-[#8057FF]/5 shadow-[inset_0_0_50px_rgba(128,87,255,0.1)]"></div>
    <div className="absolute inset-2 rounded-full animate-[spin_4s_linear_infinite] opacity-40" style={{ background: 'conic-gradient(from 0deg, transparent 0%, transparent 70%, rgba(39,226,177,0.6) 100%)' }}></div>
    <div className="relative z-10 flex items-center justify-center w-24 h-24 rounded-full bg-[#121426] border-2 border-[#27E2B1]/50 shadow-[0_0_40px_rgba(39,226,177,0.3)]">
      <div className="absolute inset-0 rounded-full border border-[#27E2B1] opacity-20 animate-ping"></div>
      <Lock size={32} className="text-[#27E2B1] drop-shadow-[0_0_10px_#27E2B1]" />
    </div>
  </div>
);

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState({ name: 'User', email: '', id: 0, status: 'Active' });
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const [vaultItems, setVaultItems] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  
  // Vault states
  const [activeCategory, setActiveCategory] = useState('All');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [accountType, setAccountType] = useState('Gmail');
  const [gmailEmail, setGmailEmail] = useState('');
  const [gmailPassword, setGmailPassword] = useState('');
  const [bankName, setBankName] = useState('HBL');
  const [bankAccountId, setBankAccountId] = useState('');
  const [bankPin, setBankPin] = useState('');

  // Contact states
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cRelation, setCRelation] = useState('');

  // Security states
  const [passphrase, setPassphrase] = useState('');
  const [duressPin, setDuressPin] = useState('');
  const [drillStatus, setDrillStatus] = useState('idle');

  // Account states
  const [newPassword, setNewPassword] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [systemStatus, setSystemStatus] = useState('Active');

  useEffect(() => {
    const savedUser = localStorage.getItem('oathbox_user');
    if (!savedUser) { 
      navigate('/login'); 
    } else {
      const parsed = JSON.parse(savedUser);
      if (parsed.role === 'admin') { navigate('/admin'); return; }
      setUser(parsed);
      if (parsed.id) {
        loadData(parsed.id);
        const interval = setInterval(() => loadData(parsed.id), 10000);
        return () => clearInterval(interval);
      }
    }
  }, [navigate]);

  const loadData = async (userId) => {
    const items = await getVaultItems(userId);
    setVaultItems(Array.isArray(items) ? items : []);
    const cts = await getContacts(userId);
    setContacts(Array.isArray(cts) ? cts : []);
    const logs = await getAuditLog(userId);
    setAuditLogs(Array.isArray(logs) ? logs : []);
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm("Delete this item?")) return;
    try {
      await deleteVaultItem({ userId: user.id, itemId });
      await loadData(user.id);
    } catch (err) { alert("Failed to delete"); }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    let finalTitle = newTitle;
    let finalContent = newContent;
    let finalType = activeCategory === 'All' ? 'General' : activeCategory;

    try {
      if (activeCategory === 'Documents') finalContent = `File Uploaded: ${selectedFile || 'None'}`;
      else if (activeCategory === 'Memories') finalContent = `Photo/File: ${selectedFile || 'None'} | Description: ${newContent}`;
      else if (activeCategory === 'Accounts') {
        if (accountType === 'Gmail') {
          finalTitle = `Gmail Account - ${gmailEmail}`;
          finalContent = `Email: ${gmailEmail} | Password: ${gmailPassword}`;
        } else {
          finalTitle = `${bankName} Bank Account`;
          finalContent = `Account ID: ${bankAccountId} | PIN: ${bankPin}`;
        }
      }
      await addVaultItem({ userId: user.id, title: finalTitle, content: finalContent, type: finalType });
      await loadData(user.id);
      setNewTitle(''); setNewContent(''); setSelectedFile(null); setGmailEmail(''); setGmailPassword(''); setBankAccountId(''); setBankPin('');
      alert(`Saved!`);
    } catch (err) { alert("Error: " + err.message); } finally { setIsSaving(false); }
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await addContact({ userId: user.id, name: cName, email: cEmail, relationship: cRelation });
      await loadData(user.id);
      setCName(''); setCEmail(''); setCRelation('');
      alert("Contact added!");
    } catch (err) { alert("Error: " + err.message); } finally { setIsSaving(false); }
  };

  const handleCheckIn = async () => {
    if (systemStatus !== 'Active') return alert("System is in release mode.");
    setIsCheckingIn(true);
    try {
      await performCheckin(user.id);
      await loadData(user.id); 
      alert("✅ Check-in successful!");
    } catch (err) { alert("Check-in failed."); } finally { setIsCheckingIn(false); }
  };

  const handleSaveSecurity = async (e) => {
    e.preventDefault();
    if (!passphrase && !duressPin) return alert("Enter a passphrase or PIN.");
    setIsSaving(true);
    try {
      await saveSecuritySettings({ userId: user.id, passphrase, duressPin });
      alert("✅ Security Settings Saved!");
      setPassphrase(''); setDuressPin('');
    } catch (err) { alert("Error: " + err.message); } finally { setIsSaving(false); }
  };

  const handleStartDrill = async () => {
    setDrillStatus('running');
    try {
      await runReleaseDrill(user.id);
      await loadData(user.id);
      setDrillStatus('completed');
      alert("✅ Release Drill Completed!");
    } catch (err) { setDrillStatus('idle'); alert("Drill failed."); }
  };

  const handleFastForward = () => {
    if (systemStatus === 'Active') { setSystemStatus('Grace Period'); alert("Status: GRACE PERIOD."); }
    else if (systemStatus === 'Grace Period') { setSystemStatus('Release Pending'); alert("Status: RELEASE PENDING."); }
    else if (systemStatus === 'Release Pending') { setSystemStatus('Released'); alert("Status: RELEASED."); }
    else { setSystemStatus('Active'); alert("Status: ACTIVE."); }
  };

  // --- ACCOUNT MANAGEMENT ---
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) return alert("Password must be at least 8 characters.");
    setIsSaving(true);
    try {
      await accountAction('change_password', user.id, newPassword);
      alert("✅ Password changed successfully.");
      setNewPassword('');
    } catch (err) { alert("Error: " + err.message); } finally { setIsSaving(false); }
  };

  const handleExportData = () => {
    const dataToExport = { user, vaultItems, contacts, auditLogs };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dataToExport, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", "oathbox_backup.json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleDeleteAccount = async () => {
    const confirmText = window.prompt("WARNING: This will permanently delete your account and ALL vault items. Type 'DELETE' to confirm.");
    if (confirmText !== 'DELETE') return;
    try {
      await accountAction('delete_account', user.id);
      alert("Account deleted. You will now be logged out.");
      localStorage.removeItem('oathbox_user');
      navigate('/login');
    } catch (err) { alert("Error: " + err.message); }
  };

  const handleLogout = async () => { 
    if (user.id) await logoutUser(user.id);
    localStorage.removeItem('oathbox_user'); 
    navigate('/login'); 
  };

  const safeItems = Array.isArray(vaultItems) ? vaultItems : [];
  const filteredItems = activeCategory === 'All' ? safeItems : safeItems.filter(item => item.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#0B091C] text-[#E8EAF5] flex font-sans">
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#121426] border-r border-white/5 p-6 hidden md:flex flex-col relative z-20">
        <div className="mb-10">
          <h1 className="font-display text-2xl font-bold text-[#8057FF] flex items-center gap-2">◈ OATHBOX</h1>
          <p className="text-[10px] tracking-widest text-white/40 uppercase mt-1 font-bold">Your Digital Legacy</p>
        </div>
        <nav className="flex-1 space-y-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: ShieldCheck },
            { id: 'vault', label: 'My Vault', icon: FolderLock },
            { id: 'contacts', label: 'Trusted Contacts', icon: Users },
            { id: 'security', label: 'Security Settings', icon: Lock },
            { id: 'audit', label: 'Audit Log', icon: Activity },
            { id: 'account', label: 'Account Management', icon: User }, // NEW TAB
          ].map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-3 text-left px-4 py-3 rounded-xl font-semibold transition-all duration-300 ${activeTab === item.id ? 'bg-[#8057FF]/10 text-[#8057FF] border border-[#8057FF]/30 shadow-[inset_4px_0_0_#8057FF]' : 'hover:bg-white/5 text-[#E8EAF5]/60 hover:text-white hover:border hover:border-[#D52ACB]/30 border border-transparent'}`}>
              <item.icon size={18} /> {item.label}
            </button>
          ))}
        </nav>
        <button onClick={handleLogout} className="text-danger text-left px-4 py-3 hover:bg-danger/10 rounded-xl transition mt-auto font-semibold">Log Out</button>
      </aside>

      <main className="flex-1 p-8 overflow-y-auto relative z-10">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-display font-bold text-white">Welcome back, {user.name ? user.name.split(' ')[0] : 'User'}.</h2>
            <div className="flex items-center gap-2 mt-1">
               <p className={`text-sm font-bold ${systemStatus === 'Released' ? 'text-danger' : systemStatus === 'Grace Period' ? 'text-warn' : 'text-[#27E2B1]'}`}>SYSTEM STATUS: {systemStatus.toUpperCase()}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-linear-to-br from-[#8057FF] to-[#D52ACB] rounded-full flex items-center justify-center font-bold text-xl text-white shadow-[0_0_20px_rgba(128,87,255,0.4)]">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
          </div>
        </header>

        {/* 1. DASHBOARD */}
        {activeTab === 'dashboard' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
              {[
                { label: 'Vault Status', value: systemStatus, icon: ShieldCheck, color: systemStatus === 'Active' ? 'text-[#27E2B1]' : 'text-danger' },
                { label: 'Stored Items', value: safeItems.length, icon: FolderLock, color: 'text-white' },
                { label: 'Trusted Contacts', value: contacts.length, icon: Users, color: 'text-white' },
                { label: 'Next Check-in', value: systemStatus === 'Active' ? '30 Days' : 'MISSED', icon: Clock, color: systemStatus === 'Active' ? 'text-[#8057FF]' : 'text-danger' }
              ].map((card, i) => (
                <div key={i} className="p-px rounded-2xl bg-linear-to-b from-white/10 to-transparent">
                  <div className="bg-[#121426] p-5 rounded-[calc(1rem-1px)] h-full flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-[10px] tracking-widest text-white/50 uppercase font-bold">{card.label}</p>
                      <card.icon size={16} className="text-white/20" />
                    </div>
                    <p className={`text-xl font-display font-bold ${card.color}`}>{card.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-px rounded-3xl bg-linear-to-r from-[#8057FF]/40 via-[#D52ACB]/20 to-transparent mb-6">
              <div className="bg-[#121426] p-8 lg:p-12 rounded-[calc(1.5rem-1px)] relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-12 min-h-[400px]">
                <div className="flex-1 z-10">
                  <div className="flex items-center gap-2 mb-3 text-xs font-bold tracking-widest text-[#D52ACB] uppercase"><Activity size={14} /> Your Digital Vault</div>
                  <h3 className="text-3xl font-display font-bold mb-2">Vault Protected</h3>
                  <p className="text-white/60 mb-8 text-sm max-w-md">Keep your vault active by confirming you are still here.</p>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <button onClick={handleCheckIn} disabled={isCheckingIn || systemStatus !== 'Active'} className="bg-[#8057FF] hover:bg-[#6c46f5] text-white font-bold py-4 px-8 rounded-xl transition shadow-[0_0_20px_rgba(128,87,255,0.4)] disabled:opacity-50 flex items-center gap-2">
                      {isCheckingIn ? <Loader2 className="animate-spin" size={18}/> : <CheckCircle size={18}/>} I Am Still Here
                    </button>
                    <button onClick={handleFastForward} className="bg-warn/20 border border-warn text-warn hover:bg-warn hover:text-black font-bold py-4 px-6 rounded-xl transition flex items-center gap-2">
                      <FastForward size={18}/> Demo Clock: {systemStatus}
                    </button>
                  </div>
                </div>
                <div className="relative z-10 hidden lg:flex items-center justify-center w-80 h-80"><SecurityScanner /></div>
              </div>
            </div>
          </>
        )}

        {/* 2. VAULT */}
        {activeTab === 'vault' && (
          <div className="max-w-6xl mx-auto">
             <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
              {[
                { id: 'All', label: 'All Items', icon: Database }, { id: 'Documents', label: 'Documents', icon: FileText },
                { id: 'Accounts', label: 'Accounts', icon: Key }, { id: 'Memories', label: 'Memories', icon: Image }, { id: 'Messages', label: 'Messages', icon: MessageSquare },
              ].map((cat) => (
                <button key={cat.id} onClick={() => setActiveCategory(cat.id)} className={`p-px rounded-xl transition-all duration-300 ${activeCategory === cat.id ? 'bg-linear-to-b from-[#8057FF] to-[#27E2B1] shadow-[0_0_20px_rgba(128,87,255,0.4)]' : 'bg-linear-to-b from-white/10 to-transparent hover:from-[#8057FF]/50'}`}>
                  <div className="bg-[#121426] p-4 rounded-[calc(0.75rem-1px)] h-full flex flex-col items-center justify-center gap-2">
                    <cat.icon size={24} className={activeCategory === cat.id ? 'text-[#27E2B1]' : 'text-white/50'} />
                    <span className={`text-xs font-bold tracking-widest uppercase ${activeCategory === cat.id ? 'text-white' : 'text-white/60'}`}>{cat.label}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="p-px rounded-2xl bg-linear-to-b from-[#8057FF]/30 to-transparent h-fit">
                <div className="bg-[#121426] p-6 rounded-[calc(1rem-1px)]">
                  {activeCategory === 'All' && (
                    <form onSubmit={handleAddItem} className="space-y-4">
                      <h3 className="text-lg font-bold flex items-center gap-2 text-[#27E2B1]"><Plus size={18}/> Add General Item</h3>
                      <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-[#27E2B1] outline-none" placeholder="Item Title" required />
                      <textarea value={newContent} onChange={(e) => setNewContent(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none h-24" placeholder="Enter custom notes..." required />
                      <button type="submit" disabled={isSaving} className="w-full bg-[#8057FF]/20 border border-[#8057FF] text-[#8057FF] font-bold py-3 rounded-lg hover:bg-[#8057FF] hover:text-white transition">Save Item</button>
                    </form>
                  )}
                  {activeCategory === 'Documents' && (
                    <form onSubmit={handleAddItem} className="space-y-4">
                      <h3 className="text-lg font-bold flex items-center gap-2 text-[#27E2B1]"><FileText size={18}/> Upload Document</h3>
                      <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-[#27E2B1] outline-none" placeholder="Document Name" required />
                      <div className="border-2 border-dashed border-[#8057FF]/30 rounded-xl p-6 flex flex-col items-center justify-center text-center hover:bg-[#8057FF]/5 transition cursor-pointer relative">
                        <Upload className="text-[#8057FF] mb-2" size={24}/>
                        <p className="text-xs text-white/60">Click to select a file</p>
                        <input type="file" onChange={(e) => setSelectedFile(e.target.files[0]?.name)} className="absolute inset-0 opacity-0 cursor-pointer" />
                        {selectedFile && <div className="mt-2 text-xs text-[#27E2B1] font-bold flex items-center gap-1"><CheckCircle size={12}/> {selectedFile}</div>}
                      </div>
                      <button type="submit" disabled={isSaving} className="w-full bg-[#8057FF]/20 border border-[#8057FF] text-[#8057FF] font-bold py-3 rounded-lg hover:bg-[#8057FF] hover:text-white transition">Save Document</button>
                    </form>
                  )}
                  {activeCategory === 'Accounts' && (
                    <form onSubmit={handleAddItem} className="space-y-4">
                      <h3 className="text-lg font-bold flex items-center gap-2 text-[#27E2B1]"><Key size={18}/> Add Account</h3>
                      <select value={accountType} onChange={(e) => setAccountType(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-[#8057FF] font-bold outline-none">
                        <option value="Gmail">Gmail / Email</option><option value="Bank">Bank Account</option>
                      </select>
                      {accountType === 'Gmail' ? (
                        <>
                          <input type="email" value={gmailEmail} onChange={(e) => setGmailEmail(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none" placeholder="Email ID" required />
                          <input type="text" value={gmailPassword} onChange={(e) => setGmailPassword(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none" placeholder="Credential / Password" required />
                        </>
                      ) : (
                        <>
                          <select value={bankName} onChange={(e) => setBankName(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none">
                            <option value="HBL">HBL</option><option value="UBL">UBL</option><option value="Meezan">Meezan Bank</option><option value="JazzCash">Jazz Cash</option><option value="EasyPaisa">Easy Pesa</option><option value="SadaPay">Sada Pay</option><option value="NayaPay">Naya Pay</option>
                          </select>
                          <input type="text" value={bankAccountId} onChange={(e) => setBankAccountId(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none" placeholder="Account ID / Number" required />
                          <input type="text" value={bankPin} onChange={(e) => setBankPin(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none" placeholder="PIN / Password" required />
                        </>
                      )}
                      <button type="submit" disabled={isSaving} className="w-full bg-[#8057FF]/20 border border-[#8057FF] text-[#8057FF] font-bold py-3 rounded-lg hover:bg-[#8057FF] hover:text-white transition">Save Account</button>
                    </form>
                  )}
                  {activeCategory === 'Memories' && (
                    <form onSubmit={handleAddItem} className="space-y-4">
                      <h3 className="text-lg font-bold flex items-center gap-2 text-[#27E2B1]"><Image size={18}/> Add Memory</h3>
                      <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-[#27E2B1] outline-none" placeholder="Memory Title" required />
                      <div className="border-2 border-dashed border-[#8057FF]/30 rounded-xl p-4 flex flex-col items-center justify-center text-center hover:bg-[#8057FF]/5 transition cursor-pointer relative">
                        <Image className="text-[#8057FF] mb-2" size={24}/>
                        <p className="text-xs text-white/60">Click to upload a photo</p>
                        <input type="file" onChange={(e) => setSelectedFile(e.target.files[0]?.name)} className="absolute inset-0 opacity-0 cursor-pointer" />
                        {selectedFile && <div className="mt-2 text-xs text-[#27E2B1] font-bold flex items-center gap-1"><CheckCircle size={12}/> {selectedFile}</div>}
                      </div>
                      <textarea value={newContent} onChange={(e) => setNewContent(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none h-24" placeholder="Describe this memory..." />
                      <button type="submit" disabled={isSaving} className="w-full bg-[#8057FF]/20 border border-[#8057FF] text-[#8057FF] font-bold py-3 rounded-lg hover:bg-[#8057FF] hover:text-white transition">Save Memory</button>
                    </form>
                  )}
                  {activeCategory === 'Messages' && (
                    <form onSubmit={handleAddItem} className="space-y-4">
                      <h3 className="text-lg font-bold flex items-center gap-2 text-[#27E2B1]"><MessageSquare size={18}/> Write Message</h3>
                      <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-[#27E2B1] outline-none" placeholder="Message Title" required />
                      <textarea value={newContent} onChange={(e) => setNewContent(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none h-24" placeholder="Type your message..." required />
                      <button type="submit" disabled={isSaving} className="w-full bg-[#8057FF]/20 border border-[#8057FF] text-[#8057FF] font-bold py-3 rounded-lg hover:bg-[#8057FF] hover:text-white transition">Save Message</button>
                    </form>
                  )}
                </div>
              </div>
              <div className="lg:col-span-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredItems.map((item, index) => (
                    <div key={item.id || index} className="p-px rounded-xl bg-linear-to-br from-[#8057FF]/40 to-transparent relative group">
                      <div className="bg-[#121426] p-5 rounded-[calc(0.75rem-1px)] h-full">
                        <div className="flex justify-between items-start">
                          <h4 className="font-bold text-md text-white">{item.title}</h4>
                          <button onClick={() => handleDeleteItem(item.id)} className="text-white/20 hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity">
                             <Trash2 size={16} />
                          </button>
                        </div>
                        <p className="text-white/60 mt-2 text-xs font-mono break-words">{item.content}</p>
                        <div className="mt-4 pt-3 border-t border-white/5 flex justify-between text-[10px] text-white/30 uppercase">
                          <span className="text-[#27E2B1]">{item.category || 'General'}</span>
                          <Lock size={12}/>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. CONTACTS */}
        {activeTab === 'contacts' && (
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-px rounded-2xl bg-linear-to-b from-[#27E2B1]/30 to-transparent h-fit">
              <div className="bg-[#121426] p-6 rounded-[calc(1rem-1px)]">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-[#27E2B1]"><UserPlus size={18}/> Add Contact</h3>
                <form onSubmit={handleAddContact} className="space-y-4">
                  <input type="text" value={cName} onChange={(e) => setCName(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none" placeholder="Full Name" required />
                  <input type="email" value={cEmail} onChange={(e) => setCEmail(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none" placeholder="Email Address" required />
                  <input type="text" value={cRelation} onChange={(e) => setCRelation(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none" placeholder="Relationship" />
                  <button type="submit" disabled={isSaving} className="w-full bg-[#27E2B1]/20 border border-[#27E2B1] text-[#27E2B1] font-bold py-3 rounded-lg hover:bg-[#27E2B1] hover:text-black transition">Save Contact</button>
                </form>
              </div>
            </div>
            <div className="md:col-span-2">
               <div className="space-y-4">
                 {contacts.map((c, i) => (
                    <div key={c.id || i} className="p-px rounded-xl bg-linear-to-r from-[#27E2B1]/30 to-transparent">
                      <div className="bg-[#121426] p-5 rounded-[calc(0.75rem-1px)] flex justify-between items-center">
                        <div>
                          <h4 className="font-bold text-white">{c.name}</h4>
                          <p className="text-xs text-white/50">{c.email} • {c.relation || c.relationship}</p>
                        </div>
                        <Users className="text-[#27E2B1]" />
                      </div>
                    </div>
                 ))}
               </div>
            </div>
          </div>
        )}

        {/* 4. SECURITY SETTINGS */}
        {activeTab === 'security' && (
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-px rounded-2xl bg-linear-to-b from-[#8057FF]/30 to-transparent">
              <div className="bg-[#121426] p-6 rounded-[calc(1rem-1px)] h-full">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-[#8057FF]"><Lock size={20}/> Advanced Security</h3>
                <form onSubmit={handleSaveSecurity} className="space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Contact Passphrase</label>
                    <input type="text" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-[#8057FF] outline-none" placeholder="Enter a secret phrase..." />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">Duress (Panic) PIN</label>
                    <input type="text" value={duressPin} onChange={(e) => setDuressPin(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-[#FF5D73] focus:border-[#FF5D73] outline-none" placeholder="Enter a 4-digit PIN..." />
                  </div>
                  <button type="submit" disabled={isSaving} className="w-full bg-[#8057FF]/20 border border-[#8057FF] text-[#8057FF] font-bold py-3 rounded-lg hover:bg-[#8057FF] hover:text-white transition">Save Settings</button>
                </form>
              </div>
            </div>
            <div className="p-px rounded-2xl bg-linear-to-b from-[#27E2B1]/30 to-transparent">
              <div className="bg-[#121426] p-6 rounded-[calc(1rem-1px)] h-full flex flex-col justify-center text-center">
                <h3 className="text-xl font-bold mb-2 flex items-center justify-center gap-2 text-[#27E2B1]"><Play size={20}/> Release Drill</h3>
                <div className="p-6 border border-white/5 rounded-xl bg-[#0B091C] mb-6">
                  <p className={`font-bold ${drillStatus === 'completed' ? 'text-[#27E2B1]' : drillStatus === 'running' ? 'text-[#FFB84D] animate-pulse' : 'text-white/40'}`}>
                    {drillStatus === 'idle' ? 'Ready' : drillStatus === 'running' ? 'Running...' : 'Successful'}
                  </p>
                </div>
                <button onClick={handleStartDrill} disabled={drillStatus === 'running'} className="w-full bg-[#27E2B1] text-black font-bold py-3 rounded-lg hover:bg-[#27E2B1]/90 transition">Start Safe Drill</button>
              </div>
            </div>
          </div>
        )}

        {/* 5. AUDIT LOG */}
        {activeTab === 'audit' && (
          <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-display font-bold mb-6 flex items-center gap-2"><Activity className="text-[#8057FF]"/> System Audit Log</h3>
            <div className="bg-[#121426] rounded-2xl border border-white/5 p-6 space-y-4">
              {auditLogs.map((log, index) => (
                <div key={index} className="flex justify-between items-center border-b border-white/5 pb-4 last:border-0 last:pb-0">
                  <div>
                    <p className="font-bold text-[#27E2B1] uppercase text-sm">{log.action}</p>
                    <p className="text-white/60 text-xs mt-1">{log.details || log.target}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-white/40">{log.created_at || log.timestamp || 'Just now'}</p>
                    <Lock size={12} className="text-[#8057FF] ml-auto mt-1" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. ACCOUNT MANAGEMENT (FR15) */}
        {activeTab === 'account' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-display font-bold text-white mb-6">Account Management</h2>
            
            {/* Change Password */}
            <div className="p-px rounded-2xl bg-linear-to-r from-[#8057FF]/30 to-transparent">
              <div className="bg-[#121426] p-8 rounded-[calc(1rem-1px)]">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-white"><Key size={20} className="text-[#8057FF]"/> Change Password</h3>
                <form onSubmit={handleChangePassword} className="flex gap-4 items-end">
                  <div className="flex-1">
                    <label className="block text-[10px] uppercase tracking-widest text-white/50 mb-1">New Password (min 8 chars)</label>
                    <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full bg-[#0B091C] border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:border-[#8057FF] outline-none" placeholder="Enter new password..." required />
                  </div>
                  <button type="submit" disabled={isSaving} className="bg-[#8057FF] text-white font-bold py-3 px-6 rounded-lg hover:bg-[#6c46f5] transition disabled:opacity-50">Update</button>
                </form>
              </div>
            </div>

            {/* Export Data */}
            <div className="p-px rounded-2xl bg-linear-to-r from-[#27E2B1]/30 to-transparent">
              <div className="bg-[#121426] p-8 rounded-[calc(1rem-1px)] flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold mb-1 flex items-center gap-2 text-white"><Download size={20} className="text-[#27E2B1]"/> Export Data</h3>
                  <p className="text-xs text-white/50">Download a JSON file of your entire vault, contacts, and audit log.</p>
                </div>
                <button onClick={handleExportData} className="bg-[#27E2B1]/20 border border-[#27E2B1] text-[#27E2B1] font-bold py-3 px-6 rounded-lg hover:bg-[#27E2B1] hover:text-black transition">Download JSON</button>
              </div>
            </div>

            {/* Delete Account */}
            <div className="p-px rounded-2xl bg-linear-to-r from-[#FF5D73]/30 to-transparent">
              <div className="bg-[#121426] p-8 rounded-[calc(1rem-1px)] flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold mb-1 flex items-center gap-2 text-white"><UserX size={20} className="text-[#FF5D73]"/> Delete Account</h3>
                  <p className="text-xs text-white/50">Permanently delete your account and all associated vault data. This cannot be undone.</p>
                </div>
                <button onClick={handleDeleteAccount} className="bg-[#FF5D73]/10 border border-[#FF5D73] text-[#FF5D73] font-bold py-3 px-6 rounded-lg hover:bg-[#FF5D73] hover:text-white transition">Delete Account</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}