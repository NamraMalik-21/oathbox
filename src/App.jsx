import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { AnimatePresence } from 'framer-motion';

// Component Imports
import Intro from './components/film/LegacyFilmIntro'; 
import Register from './pages/Register'; 
import Login from "./pages/Login"; 
import Dashboard from "./pages/Dashboard"; 
import AdminDashboard from './pages/AdminDashboard'; 
import ForgotPassword from './pages/ForgotPassword'; 
import ResetPassword from './pages/ResetPassword'; 
import ContactPortal from './pages/ContactPortal'; // NEW IMPORT
import About from './pages/About';
import Home from './pages/Home';
import Services from './pages/Services';

// Lives only until the page is reloaded, so the intro plays on every fresh open.
let introAlreadyPlayed = false;

function AppContent() {
  // Check if the intro was already played in this session
  const [showIntro, setShowIntro] = useState(() => {
    const p = window.location.pathname.replace(import.meta.env.BASE_URL.replace(/\/$/, ''), '').replace(/\/$/, '') || '/';
    return !introAlreadyPlayed && (p === '/' || p === '/login'); // intro only on the start pages
  });
  
  const navigate = useNavigate();

  const handleIntroDone = () => {
    introAlreadyPlayed = true; // do not replay while clicking around the site
    setShowIntro(false);
    navigate('/'); // Send to Home after intro
  };

  return (
    <>
      <AnimatePresence>
        {showIntro && <Intro key="intro" onDone={handleIntroDone} />}
      </AnimatePresence>

      {!showIntro && (
        <Routes>
          {/* Auth Routes */}
          <Route path="/register" element={<Register />} />
          <Route path="/signup" element={<Navigate to="/register" />} />
          <Route path="/login" element={<Login />} />
          
          {/* Password Reset Routes */}
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          
          {/* Main App Routes */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          
          {/* Contact Portal Route (NEW) */}
          <Route path="/contact-portal" element={<ContactPortal />} />
          
          {/* Public info pages */}
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />

          {/* Default Route */}
          <Route path="/" element={<Home />} />
        </Routes>
      )}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || undefined}>
      <AppContent />
    </BrowserRouter>
  );
}