import React, { useState, useEffect } from 'react';
import { analyticsApi } from '../services/api';
import { CheckpointUtilization } from '../types';
import { Cpu, Activity, AlertTriangle, ArrowRight, ShieldCheck, Info } from 'lucide-react';

export const DigitalTwinPage: React.FC = () => {
  const [checkpoints, setCheckpoints] = useState<CheckpointUtilization[]>([]);
  const [selectedNode, setSelectedNode] = useState<CheckpointUtilization | null>(null);
  const [airportFilter, setAirportFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNodes = async () => {
      try {
        const res = await analyticsApi.getCheckpoints();
        setCheckpoints(res.data);
        if (res.data.length > 0) setSelectedNode(res.data[0]);
      } catch (err) {
        console.error('Failed to load digital twin nodes', err);
      } finally {
        setLoading(false);
      }
    };
    fetchNodes();
  }, []);

  const visibleCheckpoints = airportFilter === 'ALL'
    ? checkpoints
    : checkpoints.filter((c) => c.airportCode === airportFilter);

  if (loading) return <div className="py-12 text-center text-slate-400 text-sm">Initializing 2D Digital Twin graph...</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Cpu className="w-6 h-6 text-cyan-400" />
            <span>Conveyor Map</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Switch between airports to inspect checkpoint capacity and bottlenecks.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['ALL', 'DEL', 'BOM', 'DXB', 'BLR', 'HYD'].map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => {
                setAirportFilter(code);
                const first = code === 'ALL' ? checkpoints[0] : checkpoints.find((c) => c.airportCode === code);
                if (first) setSelectedNode(first);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                airportFilter === code
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {/* 2D Airport Checkpoint Node Graph Flow */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
        <div className="text-xs font-mono text-cyan-400 mb-6 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span>NODE GRAPH: DEL T3 INT'L CONVEYOR LOOP</span>
          </span>
          <span className="text-slate-500">CLICK ANY NODE TO INSPECT METRICS</span>
        </div>

        {/* Horizontal Node Flow Pipeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
          {visibleCheckpoints.map((cp) => {
            const isSelected = selectedNode?.checkpointName === cp.checkpointName;
            return (
              <div
                key={cp.checkpointName}
                onClick={() => setSelectedNode(cp)}
                className={`cursor-pointer p-4 rounded-xl border transition-all relative ${
                  isSelected
                    ? 'bg-slate-800 border-cyan-400 shadow-lg shadow-cyan-500/20 scale-[1.02]'
                    : cp.isBottleneck
                    ? 'bg-rose-950/40 border-rose-500/60 hover:border-rose-400'
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-white truncate">{cp.checkpointName}</span>
                  {cp.isBottleneck && (
                    <span className="px-2 py-0.5 rounded bg-rose-500/20 border border-rose-500/40 text-rose-400 text-[10px] font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      <span>BOTTLENECK</span>
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Utilization</span>
                    <span className={cp.utilizationPercentage > 85 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                      {cp.utilizationPercentage}%
                    </span>
                  </div>

                  {/* Utilization Progress Bar */}
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        cp.utilizationPercentage > 85
                          ? 'bg-rose-500'
                          : cp.utilizationPercentage > 60
                          ? 'bg-amber-500'
                          : 'bg-cyan-500'
                      }`}
                      style={{ width: `${Math.min(100, cp.utilizationPercentage)}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[10px] font-mono text-slate-500 pt-1">
                    <span>Load: {cp.currentLoad} bags</span>
                    <span>Cap: {cp.capacity}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Node Inspector Drawer */}
      {selectedNode && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Info className="w-5 h-5 text-cyan-400" />
              <span>Node Inspector: {selectedNode.checkpointName}</span>
            </h3>
            <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-mono">
              Airport: {selectedNode.airportCode}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div className="text-slate-500 uppercase text-[10px]">Active Load</div>
              <div className="text-xl font-bold text-white mt-1">{selectedNode.currentLoad} Bags</div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div className="text-slate-500 uppercase text-[10px]">Max Capacity</div>
              <div className="text-xl font-bold text-cyan-400 mt-1">{selectedNode.capacity} Bags</div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div className="text-slate-500 uppercase text-[10px]">Utilization Rate</div>
              <div className={`text-xl font-bold mt-1 ${selectedNode.isBottleneck ? 'text-rose-400' : 'text-emerald-400'}`}>
                {selectedNode.utilizationPercentage}%
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
