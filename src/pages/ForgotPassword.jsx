import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import { requestPasswordReset } from '../lib/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await requestPasswordReset(email);
      if (res.demo_token) {
        alert(`📧 DEMO EMAIL SENT!\n\nYour 6-digit reset code is: ${res.demo_token}\n\nClick OK to enter the code.`);
        // Navigate to reset page with email pre-filled
        window.location.href = `/reset-password?email=${encodeURIComponent(email)}`;
      } else {
        setMsg(res.message);
      }
    } catch (err) { setMsg("Error sending code."); }
  };

  return (
    <div className="min-h-screen bg-[#0B091C] text-white flex items-center justify-center p-4">
      <div className="bg-[#121426] border border-white/10 p-8 rounded-3xl w-full max-w-md shadow-2xl">
        <Link to="/login" className="text-[#8057FF] flex items-center gap-2 mb-6 hover:underline text-sm"><ArrowLeft size={16}/> Back to Login</Link>
        <h2 className="text-3xl font-bold mb-2">Forgot Password?</h2>
        <p className="text-white/50 text-sm mb-6">Enter your email and we'll generate a secure reset code.</p>
        
        {msg && <div className="p-3 bg-[#27E2B1]/10 text-[#27E2B1] rounded-lg mb-4 text-sm">{msg}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center bg-[#0B091C] border border-white/10 rounded-xl px-4 py-3 focus-within:border-[#8057FF]">
            <Mail className="text-white/30 mr-3" size={18}/>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="bg-transparent outline-none w-full text-white" placeholder="Enter your email" />
          </div>
          <button type="submit" className="w-full bg-[#8057FF] text-white font-bold py-3 rounded-xl hover:bg-[#6c46f5] transition">Send Reset Code</button>
        </form>
      </div>
    </div>
  );
}