import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Cpu, Activity, User, ArrowRight, Plane, PhoneCall, QrCode, Luggage } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [quickLoginError, setQuickLoginError] = useState<string | null>(null);
  const [loadingRole, setLoadingRole] = useState<string | null>(null);

  const handleQuickLogin = async (username: string, rolePath: string) => {
    setQuickLoginError(null);
    setLoadingRole(username);
    try {
      const res = await authApi.login({ username, password: 'password123' });
      login(res.data.token, {
        id: res.data.id,
        username: res.data.username,
        email: res.data.email,
        fullName: res.data.fullName,
        role: res.data.role,
      });
      navigate(rolePath);
    } catch (err: any) {
      console.error('Quick login failed', err);
      setQuickLoginError(err?.response?.data?.message || err?.message || 'Demo login failed.');
    } finally {
      setLoadingRole(null);
    }
  };

  const roles = [
    {
      username: 'passenger1',
      path: '/passenger/dashboard',
      title: 'Passenger',
      desc: 'Track your bags, report missing luggage, and call or email airport officers.',
      buttonText: 'Open Passenger',
      icon: User,
      accent: 'border-slate-800 hover:border-cyan-500/60',
      iconStyle: 'bg-cyan-500/15 text-cyan-400',
      btnStyle: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950',
    },
    {
      username: 'staff1',
      path: '/staff/dashboard',
      title: 'Ground Staff',
      desc: 'Scan bag tags at checkpoints, review routing alerts, and resolve incidents.',
      buttonText: 'Open Ground Staff',
      icon: Activity,
      accent: 'border-slate-800 hover:border-emerald-500/60',
      iconStyle: 'bg-emerald-500/15 text-emerald-400',
      btnStyle: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950',
    },
    {
      username: 'opsmanager',
      path: '/operations/dashboard',
      title: 'Operations Lead',
      desc: 'Watch live conveyor load, spot bottlenecks, and test delay scenarios.',
      buttonText: 'Open Operations',
      icon: Cpu,
      accent: 'border-slate-800 hover:border-indigo-500/60',
      iconStyle: 'bg-indigo-500/15 text-indigo-400',
      btnStyle: 'bg-indigo-500 hover:bg-indigo-400 text-white',
    },
    {
      username: 'admin',
      path: '/admin/dashboard',
      title: 'Administrator',
      desc: 'Manage airport authority contacts and inspect the audit log.',
      buttonText: 'Open Admin',
      icon: ShieldCheck,
      accent: 'border-slate-800 hover:border-rose-500/60',
      iconStyle: 'bg-rose-500/15 text-rose-400',
      btnStyle: 'bg-rose-500 hover:bg-rose-400 text-white',
    },
  ];

  return (
    <div className="space-y-10 pb-12 max-w-6xl mx-auto">
      {/* Clean Hero Header */}
      <section className="rounded-2xl bg-[#0F172A] border border-slate-800 p-7 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-cyan-400">
            <Plane className="w-4 h-4" />
            <span>Airport Baggage Tracking &amp; Recovery</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
            Track every bag. Catch delays early.
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Follow luggage from check-in to claim, spot missed connections before departure, and reach the right airport duty officer if a bag goes missing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {isAuthenticated && user ? (
            <button
              type="button"
              onClick={() => {
                if (user.role === 'ROLE_PASSENGER') navigate('/passenger/dashboard');
                else if (user.role === 'ROLE_STAFF') navigate('/staff/dashboard');
                else if (user.role === 'ROLE_OPERATIONS_MANAGER') navigate('/operations/dashboard');
                else navigate('/admin/dashboard');
              }}
              className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-xs"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
              >
                Create Account
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Role Picker */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Try by Role</h2>
            <p className="text-xs text-slate-400">One-click demo access — pick a position to explore.</p>
          </div>
        </div>

        {quickLoginError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
            {quickLoginError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {roles.map((r) => {
            const Icon = r.icon;
            return (
              <div
                key={r.username}
                className={`bg-slate-900/80 border ${r.accent} rounded-2xl p-5 flex flex-col justify-between gap-5 transition-colors`}
              >
                <div>
                  <div className={`w-9 h-9 rounded-xl ${r.iconStyle} flex items-center justify-center mb-3`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-white">{r.title}</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{r.desc}</p>
                </div>

                <button
                  type="button"
                  disabled={loadingRole !== null}
                  onClick={() => handleQuickLogin(r.username, r.path)}
                  className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-between transition-colors ${r.btnStyle}`}
                >
                  <span>{loadingRole === r.username ? 'Opening...' : r.buttonText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Simple How It Works */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
            <Luggage className="w-4 h-4" />
            <span>1. Track Every Step</span>
          </div>
          <p className="text-xs text-slate-400">
            Bags follow a strict check-in to claim sequence so skipped or wrong-airport scans are flagged right away.
          </p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
            <QrCode className="w-4 h-4" />
            <span>2. Spot Risks Early</span>
          </div>
          <p className="text-xs text-slate-400">
            Ground staff and ops leads see tight transfer windows, overloaded belts, and open incidents in one place.
          </p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
            <PhoneCall className="w-4 h-4" />
            <span>3. Direct Airport Help</span>
          </div>
          <p className="text-xs text-slate-400">
            If a bag does not arrive, passengers can call, email, or escalate straight to that airport&apos;s duty officer.
          </p>
        </div>
      </section>
    </div>
  );
};
