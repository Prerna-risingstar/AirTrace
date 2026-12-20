import React, { useState, useEffect } from 'react';
import { analyticsApi } from '../services/api';
import { AnalyticsOverview } from '../types';
import { Cpu, Activity, Lightbulb, TrendingUp, BarChart3, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const OperationsDashboard: React.FC = () => {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  // Recharts Simulated Hourly Baggage Processing Volume Data
  const volumeData = [
    { time: '06:00', volume: 420 },
    { time: '08:00', volume: 890 },
    { time: '10:00', volume: 1120 },
    { time: '12:00', volume: 950 },
    { time: '14:00', volume: 1340 },
    { time: '16:00', volume: 1480 },
    { time: '18:00', volume: 1200 },
    { time: '20:00', volume: 760 },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await analyticsApi.getOverview();
        setOverview(res.data);
      } catch (err) {
        console.error('Failed to load ops overview', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const exportOpsReport = () => {
    const lines = [
      ['Metric', 'Value'],
      ['Total Baggage Processed', String(overview?.totalBaggageProcessed || 0)],
      ['Bags In Transit', String(overview?.bagsInTransit || 0)],
      ['Delayed / Missing Bags', String(overview?.delayedBags || 0)],
      ['Active Anomalies', String(overview?.activeAnomalies || 0)],
      ['Critical Incidents', String(overview?.criticalIncidents || 0)],
      ['Bottleneck Checkpoint', overview?.currentBottleneckCheckpoint || ''],
      ['Bottleneck Utilization %', String(overview?.bottleneckUtilization || 0)],
      ...(overview?.operationalRecommendations || []).map((r, i) => [`Recommendation ${i + 1}`, r]),
    ];
    const csv = lines.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `airtrace-ops-handover-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="py-12 text-center text-slate-400 text-sm">Loading airport operational intelligence...</div>;

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Cpu className="w-6 h-6 text-indigo-400" />
            <span>Operations</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Throughput, checkpoint load, and delay recommendations.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportOpsReport}
            className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold px-3.5 py-2.5 rounded-xl text-xs transition-colors"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>Export Handover CSV</span>
          </button>

          <Link
            to="/operations/digital-twin"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors"
          >
            <Cpu className="w-4 h-4" />
            <span>Conveyor Map</span>
          </Link>

          <Link
            to="/operations/simulation"
            className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs transition-colors"
          >
            <Activity className="w-4 h-4" />
            <span>Simulator</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="text-xs text-slate-400 font-medium mb-1">Total Baggage Throughput</div>
          <div className="text-3xl font-black text-white font-mono">{overview?.totalBaggageProcessed || 0}</div>
          <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1 font-semibold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+14.2% vs yesterday</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="text-xs text-slate-400 font-medium mb-1">Avg Processing Time</div>
          <div className="text-3xl font-black text-cyan-400 font-mono">{overview?.averageProcessingTimeMinutes || 38.4} m</div>
          <div className="text-[11px] text-slate-400 mt-1">Check-in to Gate</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="text-xs text-slate-400 font-medium mb-1">Bottleneck Conveyor Node</div>
          <div className="text-lg font-bold text-amber-400 truncate">{overview?.currentBottleneckCheckpoint || 'Sorting Zone A'}</div>
          <div className="text-[11px] text-slate-400 mt-1">Utilization: <strong className="text-rose-400">{overview?.bottleneckUtilization || 88.5}%</strong></div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="text-xs text-slate-400 font-medium mb-1">Active Anomalies / Incidents</div>
          <div className="text-3xl font-black text-rose-400 font-mono">
            {overview?.activeAnomalies || 0} / {overview?.criticalIncidents || 0}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">High Risk Items</div>
        </div>
      </div>

      {/* Hourly Baggage Volume Chart */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-cyan-400" />
          <span>Hourly Baggage Processing Volume (Simulated Peak Analysis)</span>
        </h3>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={volumeData}>
              <defs>
                <linearGradient id="cyanGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="time" stroke="#64748B" fontSize={11} />
              <YAxis stroke="#64748B" fontSize={11} />
              <Tooltip
                contentStyle={{ background: '#0F172A', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                itemStyle={{ color: '#38BDF8' }}
              />
              <Area type="monotone" dataKey="volume" stroke="#06B6D4" strokeWidth={3} fillOpacity={1} fill="url(#cyanGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Operational Recommendations Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-400" />
          <span>Rule-Based Operational Recommendations</span>
        </h3>

        <div className="space-y-3">
          {overview?.operationalRecommendations?.map((rec, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 flex items-start gap-3">
              <span className="w-2 h-2 rounded-full bg-amber-400 mt-1.5 shrink-0" />
              <span className="leading-relaxed">{rec}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
