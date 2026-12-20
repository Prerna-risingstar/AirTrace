import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Luggage,
  QrCode,
  AlertTriangle,
  FileSpreadsheet,
  Activity,
  Cpu,
  Sliders,
  ShieldCheck,
  Search,
  FileSearch,
  PhoneCall,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user } = useAuth();
  if (!user) return null;

  const role = user.role;

  const passengerLinks = [
    { to: '/passenger/dashboard', label: 'My Journey', icon: LayoutDashboard },
    { to: '/passenger/baggage', label: 'Track Baggage', icon: Luggage },
    { to: '/passenger/report-missing', label: 'Report Missing', icon: AlertTriangle },
    { to: '/passenger/airport-contacts', label: 'Airport Authorities', icon: PhoneCall },
  ];

  const staffLinks = [
    { to: '/staff/dashboard', label: 'Staff Overview', icon: LayoutDashboard },
    { to: '/staff/scanner', label: 'Scanner Simulator', icon: QrCode },
    { to: '/staff/baggage', label: 'Baggage History', icon: Search },
    { to: '/staff/anomalies', label: 'Anomalies', icon: AlertTriangle },
    { to: '/staff/incidents', label: 'Incidents', icon: FileSpreadsheet },
    { to: '/passenger/airport-contacts', label: 'Airport Authorities', icon: PhoneCall },
  ];

  const opsLinks = [
    { to: '/operations/dashboard', label: 'Ops Dashboard', icon: LayoutDashboard },
    { to: '/operations/digital-twin', label: '2D Digital Twin', icon: Cpu },
    { to: '/operations/simulation', label: 'Simulation Lab', icon: Activity },
    { to: '/operations/bottlenecks', label: 'Bottlenecks', icon: Sliders },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'System Admin', icon: ShieldCheck },
    { to: '/admin/audit-logs', label: 'Tamper Audit Logs', icon: FileSearch },
  ];

  let links = passengerLinks;
  if (role === 'ROLE_ADMIN') {
    links = [...passengerLinks, ...staffLinks, ...opsLinks, ...adminLinks];
  } else if (role === 'ROLE_OPERATIONS_MANAGER') {
    links = [...staffLinks, ...opsLinks];
  } else if (role === 'ROLE_STAFF') {
    links = staffLinks;
  }

  // Deduplicate links by 'to'
  const uniqueLinks = Array.from(new Map(links.map((item) => [item.to, item])).values());

  return (
    <aside className="w-64 bg-[#0F172A] border-r border-slate-800 shrink-0 hidden md:block min-h-[calc(100vh-4rem)] p-4">
      <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-3 px-3">
        Workspace Mode: <span className="text-cyan-400 font-semibold">{role.replace('ROLE_', '')}</span>
      </div>

      <nav className="space-y-1">
        {uniqueLinks.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-md shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};
