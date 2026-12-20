import React from 'react';
import { Plane, AlertTriangle, ShieldCheck, Activity, Compass, Wind } from 'lucide-react';
import { Link } from 'react-router-dom';

interface DarkCloudsHeroProps {
  title?: string;
  subtitle?: string;
  showActions?: boolean;
}

export const DarkCloudsHero: React.FC<DarkCloudsHeroProps> = ({
  title = "AirTrace Operations Command",
  subtitle = "Intelligent Airport Baggage Tracking, Real-Time Anomaly Detection & Digital Twin Simulation",
  showActions = true,
}) => {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#0B1120] via-[#0F172A] to-[#1E293B] border border-slate-800 shadow-2xl mb-8 p-8 md:p-12">
      {/* Background Animated Lightning and Storm Glow */}
      <div className="absolute inset-0 bg-cyan-900/10 pointer-events-none blur-3xl animate-pulse-glow" />
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/3 w-80 h-80 bg-rose-600/10 rounded-full blur-3xl pointer-events-none animate-lightning" />

      {/* Layer 1: Animated Dark Storm Clouds Layer Left */}
      <div className="absolute inset-0 opacity-25 pointer-events-none">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="cloud-filter">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="4" seed="5" />
            <feDisplacementMap in="SourceGraphic" scale="40" />
          </filter>
          <rect width="100%" height="100%" filter="url(#cloud-filter)" fill="#1E293B" />
        </svg>
      </div>

      {/* Layer 2: Animated Airplane Flying Between Clouds */}
      <div className="absolute inset-x-0 top-8 bottom-8 overflow-hidden pointer-events-none">
        <div className="w-full h-full relative">
          {/* Animated Flight Path SVG */}
          <div className="absolute top-1/3 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent border-dashed border-b border-cyan-400/30" />
          
          {/* Supersonic Plane SVG */}
          <div 
            className="absolute top-1/4 left-[-10%] flex items-center gap-3 animate-fly-cloud"
            style={{ animationDuration: '22s' }}
          >
            <div className="relative group">
              <div className="absolute -inset-2 rounded-full bg-cyan-400/30 blur-md animate-pulse" />
              <div className="relative bg-slate-900/80 p-3 rounded-full border border-cyan-400/50 shadow-lg shadow-cyan-500/20 text-cyan-400 transform rotate-12">
                <Plane className="w-8 h-8 transform rotate-45" />
              </div>
            </div>
            
            {/* Contrail / Vapor Trail */}
            <div className="h-0.5 w-48 bg-gradient-to-l from-cyan-400/60 via-indigo-500/30 to-transparent blur-[1px] rounded-full" />
            
            {/* Flight Telemetry Pill */}
            <div className="bg-slate-900/90 border border-slate-700/80 rounded-full px-3 py-1 text-[11px] font-mono text-cyan-300 shadow-lg flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>FLIGHT AI302 • DEL ✈ BOM • 34,000 FT</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Container */}
      <div className="relative z-10 max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800/80 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-6 shadow-inner">
          <Activity className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '10s' }} />
          <span>STORM ENVIRONMENT & ANOMALY SIMULATION ACTIVE</span>
        </div>

        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-4 leading-tight">
          {title}
        </h1>

        <p className="text-base md:text-lg text-slate-300 mb-8 max-w-3xl leading-relaxed">
          {subtitle}
        </p>

        {/* Live Operational Metrics Pill Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Route Engine</div>
              <div className="text-xs font-semibold text-slate-100">Deterministic</div>
            </div>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Risk Scorer</div>
              <div className="text-xs font-semibold text-slate-100">0 - 100 Normalized</div>
            </div>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">State Machine</div>
              <div className="text-xs font-semibold text-slate-100">Enforced Transitions</div>
            </div>
          </div>

          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Digital Twin</div>
              <div className="text-xs font-semibold text-slate-100">2D Conveyor Graph</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {showActions && (
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/operations/simulation"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-550 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shadow-cyan-500/25 transition-all hover:scale-[1.02]"
            >
              <Activity className="w-5 h-5" />
              <span>Launch Simulation Lab</span>
            </Link>

            <Link
              to="/staff/scanner"
              className="inline-flex items-center gap-2 bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700 text-slate-100 font-semibold px-6 py-3 rounded-xl transition-all"
            >
              <Plane className="w-5 h-5 text-cyan-400" />
              <span>Simulate Scanner Event</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
