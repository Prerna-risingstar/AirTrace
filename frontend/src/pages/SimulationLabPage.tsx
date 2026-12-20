import React, { useState } from 'react';
import { simulationApi } from '../services/api';
import { FlightDelayResult } from '../types';
import { Activity, Play, Sliders, Clock } from 'lucide-react';

export const SimulationLabPage: React.FC = () => {
  const [selectedScenario, setSelectedScenario] = useState('NORMAL_JOURNEY');
  const [simResult, setSimResult] = useState<any | null>(null);
  const [simLoading, setSimLoading] = useState(false);

  // What-If State
  const [checkpointName, setCheckpointName] = useState('Sorting Conveyor A');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [whatIfResult, setWhatIfResult] = useState<any | null>(null);
  const [whatIfLoading, setWhatIfLoading] = useState(false);

  // Flight Delay Ripple State
  const [delayFlight, setDelayFlight] = useState('AI302');
  const [delayMins, setDelayMins] = useState(45);
  const [delayResult, setDelayResult] = useState<FlightDelayResult | null>(null);
  const [delayLoading, setDelayLoading] = useState(false);

  const handleRunFlightDelay = async () => {
    setDelayLoading(true);
    try {
      const res = await simulationApi.runFlightDelay(delayFlight, delayMins);
      setDelayResult(res.data);
    } catch (err) {
      console.error('Flight delay error', err);
    } finally {
      setDelayLoading(false);
    }
  };

  const handleRunScenario = async () => {
    setSimLoading(true);
    setSimResult(null);
    try {
      const res = await simulationApi.runScenario(selectedScenario);
      setSimResult(res.data);
    } catch (err) {
      console.error('Simulation error', err);
    } finally {
      setSimLoading(false);
    }
  };

  const handleRunWhatIf = async () => {
    setWhatIfLoading(true);
    setWhatIfResult(null);
    try {
      const res = await simulationApi.runWhatIf(checkpointName, durationMinutes);
      setWhatIfResult(res.data);
    } catch (err) {
      console.error('What-If error', err);
    } finally {
      setWhatIfLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <Activity className="w-7 h-7 text-cyan-400" />
          <span>Airport Baggage Simulation Lab &amp; What-If Disruption Engine</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Execute realistic baggage event sequences through the actual Spring Boot event-processing pipeline.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Section 1: Preset Journey Scenarios */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Play className="w-5 h-5 text-cyan-400" />
              <span>Preset Journey Scenario Engine</span>
            </h3>
            <span className="text-xs font-mono text-cyan-400">REST API Driven</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-2">Select Simulation Scenario</label>
            <select
              value={selectedScenario}
              onChange={(e) => setSelectedScenario(e.target.value)}
              className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-semibold focus:outline-none focus:border-cyan-500"
            >
              <option value="NORMAL_JOURNEY">1. NORMAL_JOURNEY (DEL ➔ BOM ➔ DXB)</option>
              <option value="WRONG_AIRPORT">2. WRONG_AIRPORT (Scanned at HYD instead of BOM)</option>
              <option value="WRONG_FLIGHT">3. WRONG_FLIGHT (Scanned onto 6E214 instead of AI302)</option>
              <option value="DUPLICATE_SCAN">4. DUPLICATE_SCAN (Double scan at Security Bay 1)</option>
              <option value="INVALID_SEQUENCE">5. INVALID_SEQUENCE (Checked-in directly to Claim)</option>
              <option value="MISSED_CONNECTION">6. MISSED_CONNECTION (30m available vs 55m transfer)</option>
              <option value="CHECKPOINT_OVERLOAD">7. CHECKPOINT_OVERLOAD (Sorting capacity 92%)</option>
            </select>
          </div>

          <button
            onClick={handleRunScenario}
            disabled={simLoading}
            className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-cyan-500/25 transition-all flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{simLoading ? 'Running Backend Pipeline...' : 'RUN SIMULATION'}</span>
          </button>

          {/* Results Output */}
          {simResult && (
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <div className="text-xs font-bold text-cyan-400 font-mono">
                Scenario: {simResult.scenarioName} • Bag: {simResult.baggageId}
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {simResult.stepResults?.map((res: any, idx: number) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border text-xs ${
                      !res.accepted
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                        : res.anomalyDetected
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="font-bold">{res.message}</div>
                    <div className="text-[10px] font-mono text-slate-400 mt-1">
                      State: {res.newStatus} | Risk: {res.riskScore}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Section 2: What-If Disruption Simulator */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-400" />
              <span>What-If Disruption Simulator</span>
            </h3>
            <span className="text-xs font-mono text-indigo-400">Impact Model</span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Target Checkpoint</label>
              <input
                type="text"
                value={checkpointName}
                onChange={(e) => setCheckpointName(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Failure Duration (Minutes)</label>
              <input
                type="number"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(parseInt(e.target.value))}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
              />
            </div>
          </div>

          <button
            onClick={handleRunWhatIf}
            disabled={whatIfLoading}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2"
          >
            <Activity className="w-4 h-4" />
            <span>{whatIfLoading ? 'Calculating Impact...' : 'SIMULATE DISRUPTION IMPACT'}</span>
          </button>

          {/* Disruption Results Output */}
          {whatIfResult && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
              <div className="font-bold text-indigo-400">
                Disruption Impact Summary ({whatIfResult.checkpointName} - {whatIfResult.failureDurationMinutes}m failure)
              </div>

              <div className="grid grid-cols-3 gap-2 font-mono text-center">
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <div className="text-slate-500 text-[10px]">Affected Bags</div>
                  <div className="text-base font-bold text-white">{whatIfResult.affectedBaggageCount}</div>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <div className="text-slate-500 text-[10px]">Delayed Bags</div>
                  <div className="text-base font-bold text-amber-400">{whatIfResult.delayedBaggageCount}</div>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <div className="text-slate-500 text-[10px]">Missed Conn</div>
                  <div className="text-base font-bold text-rose-400">{whatIfResult.missedConnectionsCount}</div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-200">
                <strong>Recommended Action:</strong> {whatIfResult.recommendedAction}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 3: Flight Delay Ripple Effect */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400" />
            <span>Live Flight Delay Ripple Simulator</span>
          </h3>
          <span className="text-xs font-mono text-amber-400">Connection Impact</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Flight Number</label>
            <select
              value={delayFlight}
              onChange={(e) => setDelayFlight(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
            >
              <option value="AI302">AI302 (DEL → BOM)</option>
              <option value="EK569">EK569 (BLR → DXB)</option>
              <option value="UK955">UK955 (DEL → BOM)</option>
              <option value="6E1402">6E1402 (HYD → DXB)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Delay (Minutes)</label>
            <input
              type="number"
              min={5}
              value={delayMins}
              onChange={(e) => setDelayMins(Number(e.target.value))}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
            />
          </div>
          <button
            type="button"
            onClick={handleRunFlightDelay}
            disabled={delayLoading}
            className="py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase rounded-xl"
          >
            {delayLoading ? 'Calculating...' : 'Simulate Flight Delay'}
          </button>
        </div>

        {delayResult && (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
            <div className="font-bold text-amber-400">
              {delayResult.flightNumber} delayed {delayResult.delayMinutes}m — Impacted Bags: {delayResult.impactedBagsCount} • Missed Connections: {delayResult.missedConnectionCount}
            </div>
            {delayResult.impactedBagIds.length > 0 && (
              <div className="font-mono text-cyan-400">Bags: {delayResult.impactedBagIds.join(', ')}</div>
            )}
            <p className="text-slate-300">{delayResult.recommendation}</p>
          </div>
        )}
      </div>
    </div>
  );
};
