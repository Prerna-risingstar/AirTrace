import React from 'react';
import { ShieldCheck, Users, Luggage, Plane, Cpu, Activity, FileSearch, PhoneCall } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminDashboard: React.FC = () => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <ShieldCheck className="w-7 h-7 text-rose-400" />
          <span>System Administration Command</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          System health monitoring, role management, airport data, and SHA-256 tamper-evident audit logs.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="text-xs text-slate-400 font-medium mb-1">System Health</div>
          <div className="text-2xl font-black text-emerald-400 font-mono">100% HEALTHY</div>
          <div className="text-[11px] text-slate-400 mt-1">All APIs Operational</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="text-xs text-slate-400 font-medium mb-1">Total Users</div>
          <div className="text-2xl font-black text-white font-mono">4 Active</div>
          <div className="text-[11px] text-slate-400 mt-1">RBAC Configured</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="text-xs text-slate-400 font-medium mb-1">Airports &amp; Checkpoints</div>
          <div className="text-2xl font-black text-cyan-400 font-mono">5 / 6</div>
          <div className="text-[11px] text-slate-400 mt-1">Nodes Active</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="text-xs text-slate-400 font-medium mb-1">Audit Chain Log</div>
          <div className="text-2xl font-black text-indigo-400 font-mono">SHA-256</div>
          <div className="text-[11px] text-slate-400 mt-1">Tamper Evident</div>
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white">Administrative Actions</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/admin/audit-logs"
            className="p-5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-all flex items-center justify-between group"
          >
            <div>
              <div className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors flex items-center gap-2">
                <FileSearch className="w-4 h-4 text-cyan-400" />
                <span>Inspect Cryptographic Audit Chain</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">Verify SHA-256 hash chains for all scanner and user actions.</p>
            </div>
          </Link>

          <Link
            to="/operations/digital-twin"
            className="p-5 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 transition-all flex items-center justify-between group"
          >
            <div>
              <div className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors flex items-center gap-2">
                <Cpu className="w-4 h-4 text-indigo-400" />
                <span>2D Digital Twin Node Health</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">Inspect capacity utilization and bottleneck node states.</p>
            </div>
          </Link>

          <Link
            to="/passenger/airport-contacts"
            className="p-5 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500/50 transition-all flex items-center justify-between group"
          >
            <div>
              <div className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-amber-400" />
                <span>Manage Airport Authority Contacts</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">Add airport duty officers, direct phone numbers, and emails.</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};
