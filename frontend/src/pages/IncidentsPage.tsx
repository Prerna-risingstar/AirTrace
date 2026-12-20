import React, { useState, useEffect } from 'react';
import { incidentApi } from '../services/api';
import { Incident } from '../types';
import { FileSpreadsheet, ShieldAlert, CheckCircle2, UserCheck } from 'lucide-react';

export const IncidentsPage: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchIncidents = async () => {
    try {
      const res = await incidentApi.getIncidents();
      setIncidents(res.data);
    } catch (err) {
      console.error('Failed to load incidents', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const handleAssign = async (id: number) => {
    try {
      await incidentApi.assign(id, 'staff1');
      fetchIncidents();
    } catch (err) {
      console.error('Assign failed', err);
    }
  };

  const handleResolve = async (id: number) => {
    try {
      await incidentApi.resolve(id, 'Resolved and baggage rerouted');
      fetchIncidents();
    } catch (err) {
      console.error('Resolve failed', err);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <FileSpreadsheet className="w-6 h-6 text-amber-400" />
          <span>Operational Incident Management</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          High-priority incident assignments, staff dispatch, and resolution tracking.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-400 text-sm">Loading incident records...</div>
      ) : incidents.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs">
          No open operational incidents recorded.
        </div>
      ) : (
        <div className="space-y-4">
          {incidents.map((inc) => (
            <div
              key={inc.id}
              className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-extrabold text-amber-400">{inc.incidentId}</span>
                  <span className="text-sm font-bold text-white">{inc.title}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold">
                    {inc.severity}
                  </span>
                  <span className="px-2.5 py-0.5 rounded bg-slate-800 text-slate-300 text-xs font-mono">
                    Status: {inc.status}
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-300 space-y-1">
                <div>Assigned Staff: <strong className="text-cyan-400">{inc.assignedToUsername || 'Unassigned'}</strong></div>
                <div>Created At: <span className="font-mono text-slate-400">{new Date(inc.createdAt).toLocaleString()}</span></div>
                {inc.notes && <div className="text-slate-400 italic">Notes: {inc.notes}</div>}
              </div>

              <div className="flex gap-2 pt-2">
                {!inc.assignedToUsername && (
                  <button
                    onClick={() => handleAssign(inc.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 text-xs font-bold transition-all"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Assign to Me (staff1)</span>
                  </button>
                )}

                {inc.status !== 'RESOLVED' && (
                  <button
                    onClick={() => handleResolve(inc.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 text-xs font-bold transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Mark Incident Resolved</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
