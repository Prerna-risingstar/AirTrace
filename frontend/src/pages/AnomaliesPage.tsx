import React, { useState, useEffect } from 'react';
import { anomalyApi } from '../services/api';
import { Anomaly } from '../types';
import { AlertTriangle, CheckCircle2, Search, Filter } from 'lucide-react';

export const AnomaliesPage: React.FC = () => {
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAnomalies = async () => {
    try {
      const res = await anomalyApi.getAnomalies();
      setAnomalies(res.data);
    } catch (err) {
      console.error('Failed to load anomalies', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnomalies();
  }, []);

  const handleAction = async (id: number, action: 'acknowledge' | 'investigate' | 'resolve' | 'false-positive') => {
    try {
      if (action === 'acknowledge') await anomalyApi.acknowledge(id);
      else if (action === 'investigate') await anomalyApi.investigate(id, 'Under staff investigation');
      else if (action === 'resolve') await anomalyApi.resolve(id, 'Resolved by ground staff');
      else await anomalyApi.markFalsePositive(id, 'Verified false positive scan');
      fetchAnomalies();
    } catch (err) {
      console.error('Action failed', err);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-rose-400" />
          <span>Baggage Routing &amp; Sequence Anomalies</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Investigate wrong airport/flight scans, missing checkpoints, activity gaps, and missed connection risks.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-400 text-sm">Loading anomalies list...</div>
      ) : anomalies.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs">
          No anomalies detected in the system.
        </div>
      ) : (
        <div className="space-y-4">
          {anomalies.map((ano) => (
            <div
              key={ano.id}
              className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-extrabold text-rose-400">{ano.anomalyId}</span>
                  <span className="px-2.5 py-0.5 rounded bg-rose-500/10 border border-rose-500/30 text-rose-300 font-bold text-xs">
                    {ano.type}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-xs font-mono">
                    Status: {ano.status}
                  </span>
                </div>

                <div className="text-xs font-bold text-slate-200">
                  Risk Score: <span className="text-rose-400">{ano.riskScore}</span> ({ano.severity})
                </div>
              </div>

              <p className="text-xs text-slate-200 leading-relaxed">{ano.description}</p>

              {(ano.expectedValue || ano.actualValue) && (
                <div className="grid grid-cols-2 gap-4 text-xs font-mono bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div>
                    <span className="text-slate-500 block">Expected:</span>
                    <span className="text-emerald-400 font-bold">{ano.expectedValue || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Actual Scanned:</span>
                    <span className="text-rose-400 font-bold">{ano.actualValue || 'N/A'}</span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2 pt-2">
                {ano.status === 'OPEN' && (
                  <button
                    onClick={() => handleAction(ano.id, 'acknowledge')}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 text-xs font-bold transition-all"
                  >
                    Acknowledge
                  </button>
                )}
                {ano.status !== 'RESOLVED' && ano.status !== 'FALSE_POSITIVE' && (
                  <>
                    <button
                      onClick={() => handleAction(ano.id, 'investigate')}
                      className="px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500 text-indigo-300 hover:text-white text-xs font-bold transition-all"
                    >
                      Investigate
                    </button>
                    <button
                      onClick={() => handleAction(ano.id, 'resolve')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 text-xs font-bold transition-all"
                    >
                      Resolve Anomaly
                    </button>
                    <button
                      onClick={() => handleAction(ano.id, 'false-positive')}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                    >
                      Mark False Positive
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
