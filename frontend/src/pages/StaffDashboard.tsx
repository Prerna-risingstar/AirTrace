import React, { useState, useEffect } from 'react';
import { analyticsApi, baggageApi, anomalyApi, incidentApi } from '../services/api';
import { AnalyticsOverview, Baggage, Anomaly, Incident } from '../types';
import { Activity, Luggage, AlertTriangle, FileSpreadsheet, ShieldAlert, CheckCircle2, ArrowRight, Download } from 'lucide-react';
import { Link } from 'react-router-dom';

export const StaffDashboard: React.FC = () => {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [recentBaggage, setRecentBaggage] = useState<Baggage[]>([]);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ovRes, bagRes, anoRes, incRes] = await Promise.all([
          analyticsApi.getOverview(),
          baggageApi.getAllFiltered(),
          anomalyApi.getAnomalies('OPEN'),
          incidentApi.getIncidents('OPEN'),
        ]);
        setOverview(ovRes.data);
        setRecentBaggage(bagRes.data.slice(0, 5));
        setAnomalies(anoRes.data);
        setIncidents(incRes.data);
      } catch (err) {
        console.error('Failed to load staff dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const exportShiftCsv = () => {
    const rows = [
      ['BaggageId', 'Passenger', 'PNR', 'Airport', 'Checkpoint', 'Flight', 'Status', 'RiskScore'],
      ...recentBaggage.map((b) => [
        b.baggageId,
        b.passengerName || '',
        b.pnr,
        b.currentAirportCode || '',
        b.currentCheckpointName || '',
        b.currentFlightNumber || '',
        b.status,
        String(b.riskScore),
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `airtrace-shift-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="py-12 text-center text-slate-400 text-sm">Loading staff metrics...</div>;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Ground Staff</h1>
          <p className="text-xs text-slate-400 mt-1">Monitor baggage scans, open alerts, and checkpoints.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportShiftCsv}
            className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold px-3.5 py-2.5 rounded-xl text-xs transition-colors"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>Export CSV</span>
          </button>

          <Link
            to="/staff/scanner"
            className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs transition-colors"
          >
            <Activity className="w-4 h-4" />
            <span>Open Scanner</span>
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2 font-medium">
            <span>Processed Baggage</span>
            <Luggage className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">{overview?.totalBaggageProcessed || 0}</div>
          <div className="text-[11px] text-slate-400 mt-1">In Transit: <strong className="text-cyan-400">{overview?.bagsInTransit || 0}</strong></div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2 font-medium">
            <span>Active Anomalies</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400 font-mono">{overview?.activeAnomalies || 0}</div>
          <div className="text-[11px] text-slate-400 mt-1">Open Warnings</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2 font-medium">
            <span>Critical Incidents</span>
            <ShieldAlert className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">{overview?.criticalIncidents || 0}</div>
          <div className="text-[11px] text-slate-400 mt-1">Requires Investigation</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-2 font-medium">
            <span>Bottleneck Checkpoint</span>
            <Activity className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-sm font-bold text-white truncate">{overview?.currentBottleneckCheckpoint || 'Sorting Zone A'}</div>
          <div className="text-[11px] text-slate-400 mt-1">Utilization: <strong className="text-amber-400">{overview?.bottleneckUtilization || 88.5}%</strong></div>
        </div>
      </div>

      {/* Open Anomalies List */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>Active Routing Anomalies</span>
          </h3>
          <Link to="/staff/anomalies" className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-semibold">
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {anomalies.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">No active anomalies detected.</p>
        ) : (
          <div className="space-y-3">
            {anomalies.map((ano) => (
              <div
                key={ano.id}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono font-bold text-rose-400">{ano.type}</span>
                    <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 font-bold">
                      Risk: {ano.riskScore} ({ano.severity})
                    </span>
                  </div>
                  <p className="text-slate-300">{ano.description}</p>
                </div>

                <Link
                  to="/staff/anomalies"
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold shrink-0"
                >
                  Investigate
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Baggage Scans Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Luggage className="w-4 h-4 text-cyan-400" />
          <span>Active Baggage Records</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px]">
              <tr>
                <th className="py-3 px-4">Baggage ID</th>
                <th className="py-3 px-4">Passenger</th>
                <th className="py-3 px-4">PNR</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Flight</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {recentBaggage.map((bag) => (
                <tr key={bag.baggageId} className="hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono font-bold text-cyan-400">{bag.baggageId}</td>
                  <td className="py-3 px-4">{bag.passengerName || 'N/A'}</td>
                  <td className="py-3 px-4 font-mono">{bag.pnr}</td>
                  <td className="py-3 px-4">{bag.currentAirportCode} ({bag.currentCheckpointName || 'Check-in'})</td>
                  <td className="py-3 px-4 font-mono">{bag.currentFlightNumber || 'AI302'}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-semibold">
                      {bag.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold font-mono">
                    <span className={bag.riskScore > 50 ? 'text-rose-400' : 'text-emerald-400'}>
                      {bag.riskScore}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
