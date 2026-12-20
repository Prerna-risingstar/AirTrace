import React, { useState, useEffect } from 'react';
import { analyticsApi } from '../services/api';
import { CheckpointUtilization } from '../types';
import { Sliders, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const BottlenecksPage: React.FC = () => {
  const [checkpoints, setCheckpoints] = useState<CheckpointUtilization[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await analyticsApi.getCheckpoints();
        setCheckpoints(res.data);
      } catch (err) {
        console.error('Failed to load bottlenecks', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="py-12 text-center text-slate-400 text-sm">Analyzing conveyor bottlenecks...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <Sliders className="w-6 h-6 text-amber-400" />
          <span>Checkpoint Capacity &amp; Bottleneck Analysis</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Monitor active conveyor utilization rates and identify throughput bottlenecks.
        </p>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Airport Checkpoints Throughput</h3>

        <div className="space-y-4">
          {checkpoints.map((cp) => (
            <div key={cp.checkpointName} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white">{cp.checkpointName} ({cp.airportCode})</span>
                <span className={cp.isBottleneck ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                  {cp.utilizationPercentage}% Utilization
                </span>
              </div>

              <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    cp.isBottleneck ? 'bg-rose-500' : 'bg-cyan-500'
                  }`}
                  style={{ width: `${cp.utilizationPercentage}%` }}
                />
              </div>

              <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                <span>Load: {cp.currentLoad} / {cp.capacity} bags</span>
                <span>Status: {cp.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
