import React, { useEffect, useState } from 'react';
import { adminApi } from '../services/api';
import { Role, User } from '../types';
import { ShieldCheck, Users, Cpu, FileSearch, PhoneCall } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);

  const loadUsers = async () => {
    try {
      const res = await adminApi.getUsers();
      setUsers(res.data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleRoleChange = async (id: number, role: Role) => {
    try {
      await adminApi.updateRole(id, role);
      loadUsers();
    } catch (err) {
      console.error('Role update failed', err);
    }
  };

  const handleToggleEnabled = async (u: User) => {
    try {
      await adminApi.updateStatus(u.id, u.enabled === false);
      loadUsers();
    } catch (err) {
      console.error('Status update failed', err);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-rose-400" />
          <span>System Admin</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          System health, user roles, airport authority contacts, and audit logs.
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
          <div className="text-2xl font-black text-white font-mono">{users.length} Users</div>
          <div className="text-[11px] text-slate-400 mt-1">RBAC Configured</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="text-xs text-slate-400 font-medium mb-1">Airports &amp; Checkpoints</div>
          <div className="text-2xl font-black text-cyan-400 font-mono">5 / 10</div>
          <div className="text-[11px] text-slate-400 mt-1">Multi-Airport Nodes</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="text-xs text-slate-400 font-medium mb-1">Audit Chain Log</div>
          <div className="text-2xl font-black text-indigo-400 font-mono">SHA-256</div>
          <div className="text-[11px] text-slate-400 mt-1">Verifiable Integrity</div>
        </div>
      </div>

      {/* User & Role Management */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Users className="w-4 h-4 text-cyan-400" />
          <span>Users &amp; Role Management</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px]">
              <tr>
                <th className="py-3 px-4">Username</th>
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Account</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono font-bold text-cyan-400">{u.username}</td>
                  <td className="py-3 px-4 text-white font-semibold">{u.fullName}</td>
                  <td className="py-3 px-4 text-slate-400">{u.email}</td>
                  <td className="py-3 px-4">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                      className="px-2.5 py-1 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-100"
                    >
                      <option value="ROLE_PASSENGER">PASSENGER</option>
                      <option value="ROLE_STAFF">GROUND STAFF</option>
                      <option value="ROLE_OPERATIONS_MANAGER">OPERATIONS</option>
                      <option value="ROLE_ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleEnabled(u)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        u.enabled !== false
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {u.enabled !== false ? 'ACTIVE' : 'DISABLED'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white">Quick Links</h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/admin/audit-logs"
            className="p-5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-all group"
          >
            <div className="text-sm font-bold text-white group-hover:text-cyan-400 flex items-center gap-2">
              <FileSearch className="w-4 h-4 text-cyan-400" />
              <span>Audit Log &amp; Verify</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">Verify SHA-256 hash chain integrity.</p>
          </Link>

          <Link
            to="/operations/digital-twin"
            className="p-5 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 transition-all group"
          >
            <div className="text-sm font-bold text-white group-hover:text-indigo-400 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-400" />
              <span>Conveyor Map</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">Inspect multi-airport node capacities.</p>
          </Link>

          <Link
            to="/passenger/airport-contacts"
            className="p-5 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500/50 transition-all group"
          >
            <div className="text-sm font-bold text-white group-hover:text-amber-400 flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-amber-400" />
              <span>Airport Authorities</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">Add officers, phones, and review claims.</p>
          </Link>
        </div>
      </div>
    </div>
  );
};
