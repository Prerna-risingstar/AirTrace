import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Plane, LogOut, User as UserIcon, Bell, Shield } from 'lucide-react';
import { isDemoModeActive } from '../../services/demoFallback';

export const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0F172A]/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 p-2 text-white shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform flex items-center justify-center">
            <Plane className="w-6 h-6 transform rotate-45" />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight text-white flex items-center gap-1">
              AIR<span className="text-cyan-400">TRACE</span>
            </span>
            <span className="block text-[10px] font-mono tracking-widest text-slate-400 -mt-1 uppercase">
              Baggage Intelligence
            </span>
          </div>
        </Link>

        {/* Right User Actions */}
        <div className="flex items-center gap-4">
          {isDemoModeActive() && (
            <span
              title="Running with interactive browser demo engine (connect VITE_API_BASE_URL to use remote Spring Boot backend)"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-mono uppercase tracking-wider"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              Cloud Demo Engine
            </span>
          )}
          {isAuthenticated && user ? (
            <>
              <div className="hidden sm:flex items-center gap-3 bg-slate-800/60 border border-slate-700/60 rounded-full py-1.5 px-3">
                <div className="w-7 h-7 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-400 flex items-center justify-center text-xs font-bold">
                  {user.fullName ? user.fullName.charAt(0) : 'U'}
                </div>
                <div className="text-left">
                  <div className="text-xs font-semibold text-slate-100">{user.fullName}</div>
                  <div className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider">
                    {user.role.replace('ROLE_', '')}
                  </div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-2 rounded-lg transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-4 py-2 rounded-lg shadow-md shadow-cyan-500/20 transition-all"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
