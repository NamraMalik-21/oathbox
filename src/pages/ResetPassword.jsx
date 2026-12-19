import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Lock, Key } from 'lucide-react';
import { resetPassword } from '../lib/api';

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  
  const [email, setEmail] = useState(queryParams.get('email') || '');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await resetPassword({ email, token, newPassword });
      alert("✅ Password reset successfully! You can now log in.");
      navigate('/login');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B091C] text-white flex items-center justify-center p-4">
      <div className="bg-[#121426] border border-white/10 p-8 rounded-3xl w-full max-w-md shadow-2xl">
        <h2 className="text-3xl font-bold mb-2">Create New Password</h2>
        <p className="text-white/50 text-sm mb-6">Enter the 6-digit code and your new password.</p>
        
        {error && <div className="p-3 bg-[#FF5D73]/10 text-[#FF5D73] rounded-lg mb-4 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center bg-[#0B091C] border border-white/10 rounded-xl px-4 py-3 focus-within:border-[#8057FF]">
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="bg-transparent outline-none w-full text-white" placeholder="Email address" />
          </div>
          <div className="flex items-center bg-[#0B091C] border border-white/10 rounded-xl px-4 py-3 focus-within:border-[#27E2B1]">
            <Key className="text-white/30 mr-3" size={18}/>
            <input type="text" required value={token} onChange={e => setToken(e.target.value)} className="bg-transparent outline-none w-full text-[#27E2B1] tracking-widest font-bold" placeholder="6-digit code" />
          </div>
          <div className="flex items-center bg-[#0B091C] border border-white/10 rounded-xl px-4 py-3 focus-within:border-[#8057FF]">
            <Lock className="text-white/30 mr-3" size={18}/>
            <input type="password" required value={newPassword} onChange={e => setNewPassword(e.target.value)} className="bg-transparent outline-none w-full text-white" placeholder="New Password (min 8 chars)" />
          </div>
          <button type="submit" className="w-full bg-[#27E2B1] text-black font-bold py-3 rounded-xl hover:bg-[#27E2B1]/90 transition">Reset Password</button>
        </form>
      </div>
    </div>
  );
}