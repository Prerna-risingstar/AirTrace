import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  QrCode,
  AlertTriangle,
  FileSpreadsheet,
  Activity,
  Cpu,
  Sliders,
  ShieldCheck,
  FileSearch,
  PhoneCall,
} from 'lucide-react';

export const useRoleLinks = () => {
  const { user } = useAuth();
  if (!user) return { role: null, links: [] as { to: string; label: string; icon: any }[] };

  const role = user.role;

  const passengerLinks = [
    { to: '/passenger/dashboard', label: 'My Bags', icon: LayoutDashboard },
    { to: '/passenger/report-missing', label: 'Report Missing', icon: AlertTriangle },
    { to: '/passenger/airport-contacts', label: 'Airport Help', icon: PhoneCall },
  ];

  const staffLinks = [
    { to: '/staff/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/staff/scanner', label: 'Scanner', icon: QrCode },
    { to: '/staff/anomalies', label: 'Alerts', icon: AlertTriangle },
    { to: '/staff/incidents', label: 'Incidents', icon: FileSpreadsheet },
    { to: '/passenger/airport-contacts', label: 'Airport Help', icon: PhoneCall },
  ];

  const opsLinks = [
    { to: '/operations/dashboard', label: 'Operations', icon: LayoutDashboard },
    { to: '/operations/digital-twin', label: 'Conveyor Map', icon: Cpu },
    { to: '/operations/simulation', label: 'Simulator', icon: Activity },
    { to: '/operations/bottlenecks', label: 'Bottlenecks', icon: Sliders },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Admin', icon: ShieldCheck },
    { to: '/admin/audit-logs', label: 'Audit Log', icon: FileSearch },
  ];

  let links = passengerLinks;
  if (role === 'ROLE_ADMIN') {
    links = [...passengerLinks, ...staffLinks, ...opsLinks, ...adminLinks];
  } else if (role === 'ROLE_OPERATIONS_MANAGER') {
    links = [...staffLinks, ...opsLinks];
  } else if (role === 'ROLE_STAFF') {
    links = staffLinks;
  }

  return {
    role,
    links: Array.from(new Map(links.map((item) => [item.to, item])).values()),
  };
};

export const MobileNav: React.FC = () => {
  const { role, links } = useRoleLinks();
  if (!role) return null;

  return (
    <div className="md:hidden border-b border-slate-800 bg-[#0F172A] px-4 py-2.5 flex items-center gap-2 overflow-x-auto">
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200 bg-slate-900/70'
              }`
            }
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{link.label}</span>
          </NavLink>
        );
      })}
    </div>
  );
};

export const Sidebar: React.FC = () => {
  const { role, links: uniqueLinks } = useRoleLinks();
  if (!role) return null;

  return (
    <>
      <aside className="w-56 bg-[#0F172A] border-r border-slate-800 shrink-0 hidden md:block min-h-[calc(100vh-4rem)] p-4">
        <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500 mb-3 px-3">
          {role.replace('ROLE_', '').replace('_', ' ')}
        </div>

        <nav className="space-y-1">
          {uniqueLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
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
    </>
  );
};
