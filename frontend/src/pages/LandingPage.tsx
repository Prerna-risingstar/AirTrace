import React from 'react';
import { useNavigate } from 'react-router-dom';
import { DarkCloudsHero } from '../components/common/DarkCloudsHero';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Cpu, Activity, User, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [quickLoginError, setQuickLoginError] = React.useState<string | null>(null);
  const [loadingRole, setLoadingRole] = React.useState<string | null>(null);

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

  return (
    <div className="space-y-12 pb-16">
      {/* Dark Clouds Flight Hero Element */}
      <DarkCloudsHero
        title="AIRTRACE OPERATIONS COMMAND"
        subtitle="Intelligent Baggage Journey Engine, Deterministic Anomaly Scorer & Digital Twin Airport Simulator"
        showActions={true}
      />

      {/* Quick Demo Role Login Cards */}
      <div>
        <div className="flex items-center gap-3 mb-6">
          <Zap className="w-5 h-5 text-amber-400" />
          <h2 className="text-xl font-bold text-white tracking-tight">Interactive Role Demo Access</h2>
          <span className="text-xs bg-amber-400/10 text-amber-400 border border-amber-400/20 px-2.5 py-0.5 rounded-full font-mono">Instant One-Click Login</span>
        </div>

        {quickLoginError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
            {quickLoginError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Passenger Role */}
          <div className="bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-5 transition-all group relative overflow-hidden flex flex-col justify-between">
            <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-cyan-500/10 rounded-full blur-xl group-hover:bg-cyan-500/20 transition-all pointer-events-none" />
            <div>
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4">
                <User className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">Passenger Workspace</h3>
              <p className="text-xs text-slate-400 mb-4">
                View flight progress, registered bags, live status timeline, and report missing baggage.
              </p>
            </div>
            <button
              type="button"
              disabled={loadingRole !== null}
              onClick={() => handleQuickLogin('passenger1', '/passenger/dashboard')}
              className="relative z-10 w-full flex items-center justify-between text-xs font-semibold bg-cyan-500/10 hover:bg-cyan-500 text-cyan-400 hover:text-slate-950 px-4 py-2.5 rounded-xl border border-cyan-500/30 transition-all"
            >
              <span>{loadingRole === 'passenger1' ? 'Signing in...' : 'Login as Passenger'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Ground Staff Role */}
          <div className="bg-slate-900/80 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-5 transition-all group relative overflow-hidden flex flex-col justify-between">
            <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-all pointer-events-none" />
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
                <Activity className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">Ground Staff Workspace</h3>
              <p className="text-xs text-slate-400 mb-4">
                Simulate barcode scans, validate state transitions, acknowledge anomalies, and resolve incidents.
              </p>
            </div>
            <button
              type="button"
              disabled={loadingRole !== null}
              onClick={() => handleQuickLogin('staff1', '/staff/dashboard')}
              className="relative z-10 w-full flex items-center justify-between text-xs font-semibold bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 px-4 py-2.5 rounded-xl border border-emerald-500/30 transition-all"
            >
              <span>{loadingRole === 'staff1' ? 'Signing in...' : 'Login as Ground Staff'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Operations Manager Role */}
          <div className="bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-5 transition-all group relative overflow-hidden flex flex-col justify-between">
            <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-indigo-500/10 rounded-full blur-xl group-hover:bg-indigo-500/20 transition-all pointer-events-none" />
            <div>
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">Operations Lead</h3>
              <p className="text-xs text-slate-400 mb-4">
                Monitor 2D Digital Twin, bottleneck conveyors, run disruption what-if scenarios &amp; forecasts.
              </p>
            </div>
            <button
              type="button"
              disabled={loadingRole !== null}
              onClick={() => handleQuickLogin('opsmanager', '/operations/dashboard')}
              className="relative z-10 w-full flex items-center justify-between text-xs font-semibold bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white px-4 py-2.5 rounded-xl border border-indigo-500/30 transition-all"
            >
              <span>{loadingRole === 'opsmanager' ? 'Signing in...' : 'Login as Ops Lead'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Admin Role */}
          <div className="bg-slate-900/80 border border-slate-800 hover:border-rose-500/50 rounded-2xl p-5 transition-all group relative overflow-hidden flex flex-col justify-between">
            <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-rose-500/10 rounded-full blur-xl group-hover:bg-rose-500/20 transition-all pointer-events-none" />
            <div>
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">System Administrator</h3>
              <p className="text-xs text-slate-400 mb-4">
                Full system control, manage users, airports, checkpoints, and inspect SHA-256 tamper audit logs.
              </p>
            </div>
            <button
              type="button"
              disabled={loadingRole !== null}
              onClick={() => handleQuickLogin('admin', '/admin/dashboard')}
              className="relative z-10 w-full flex items-center justify-between text-xs font-semibold bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white px-4 py-2.5 rounded-xl border border-rose-500/30 transition-all"
            >
              <span>{loadingRole === 'admin' ? 'Signing in...' : 'Login as Admin'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Key Architectural Differentiators Grid */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>Technical Architecture Capabilities</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-cyan-400">Deterministic Risk Scoring (0–100)</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Explains exact risk math: Wrong airport (+50), Missing checkpoint (+25), Missed connection (+60). Fully explainable without black-box ML claims.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-emerald-400">Strict State Transition Engine</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Enforces valid sequence: CREATED ➔ CHECKED_IN ➔ SECURITY ➔ SORTED ➔ LOADED ➔ IN_TRANSIT ➔ ARRIVED ➔ CLAIMED in backend Java code.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-amber-400">2D Digital Twin &amp; Disruption Sim</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Models baggage flow through airport node graphs and simulates conveyor failures or volume surges via real Spring Boot REST APIs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
