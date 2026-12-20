import React, { useState } from 'react';
import { scanApi } from '../services/api';
import { EventType, ScanResponse } from '../types';
import { QrCode, Activity, CheckCircle2, AlertTriangle, XCircle, ShieldAlert } from 'lucide-react';

export const ScannerSimulatorPage: React.FC = () => {
  const [baggageId, setBaggageId] = useState('AT-BAG-2026-00891');
  const [airportCode, setAirportCode] = useState('DEL');
  const [checkpointName, setCheckpointName] = useState('Check-in Desk 01');
  const [flightNumber, setFlightNumber] = useState('AI302');
  const [eventType, setEventType] = useState<EventType>('BAG_CHECKED_IN');
  const [deviceId, setDeviceId] = useState('SCANNER-TERM-01');

  const [response, setResponse] = useState<ScanResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSimulateScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResponse(null);

    try {
      const res = await scanApi.processScan({
        baggageId,
        airportCode,
        checkpointName,
        flightNumber,
        eventType,
        deviceId,
      });
      setResponse(res.data);
    } catch (err: any) {
      console.error('Scan simulation error', err);
      setResponse({
        eventId: 'EVT-ERR',
        baggageId,
        newStatus: 'CREATED',
        accepted: false,
        message: err.response?.data?.message || 'Scan process error',
        anomalyDetected: true,
        anomalyType: 'SYSTEM_REJECTION',
        anomalyDescription: err.response?.data?.message || 'Invalid scanner request',
        riskScore: 90,
        riskSeverity: 'CRITICAL',
        riskReasons: ['API execution failed'],
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <QrCode className="w-7 h-7 text-cyan-400" />
          <span>Checkpoint Scanner Simulator</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Simulate handheld or inline conveyor barcode scan events. Connects to backend State Machine &amp; Anomaly Engine.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Scanner Control Panel */}
        <form onSubmit={handleSimulateScan} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            <span>Scan Event Input</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Baggage ID Tag</label>
            <input
              type="text"
              value={baggageId}
              onChange={(e) => setBaggageId(e.target.value)}
              required
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Airport</label>
              <select
                value={airportCode}
                onChange={(e) => setAirportCode(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100"
              >
                <option value="DEL">DEL (Delhi)</option>
                <option value="BOM">BOM (Mumbai)</option>
                <option value="DXB">DXB (Dubai)</option>
                <option value="HYD">HYD (Hyderabad)</option>
                <option value="BLR">BLR (Bengaluru)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Flight No.</label>
              <input
                type="text"
                value={flightNumber}
                onChange={(e) => setFlightNumber(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Checkpoint Node</label>
            <input
              type="text"
              value={checkpointName}
              onChange={(e) => setCheckpointName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Event Type</label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value as EventType)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100"
            >
              <option value="BAG_CHECKED_IN">BAG_CHECKED_IN</option>
              <option value="SECURITY_SCANNED">SECURITY_SCANNED</option>
              <option value="SORTED">SORTED</option>
              <option value="LOADED">LOADED</option>
              <option value="DEPARTED">DEPARTED</option>
              <option value="ARRIVED">ARRIVED</option>
              <option value="UNLOADED">UNLOADED</option>
              <option value="CLAIMED">CLAIMED</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Device ID</label>
            <input
              type="text"
              value={deviceId}
              onChange={(e) => setDeviceId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-cyan-500/25 transition-all mt-2"
          >
            {loading ? 'Processing Scan Event...' : 'SIMULATE SCAN'}
          </button>
        </form>

        {/* Live Scan Result Banner */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl flex flex-col justify-between">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Live Scan Result Feedback</h3>

          {!response ? (
            <div className="my-auto py-12 text-center text-slate-500 text-xs">
              Fill scan input parameters and click <strong>SIMULATE SCAN</strong> to execute real backend state machine validation.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Status Header Banner */}
              <div
                className={`p-4 rounded-xl border flex items-center gap-3 ${
                  !response.accepted
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                    : response.anomalyDetected
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                    : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                }`}
              >
                {!response.accepted ? (
                  <XCircle className="w-8 h-8 text-rose-400 shrink-0" />
                ) : response.anomalyDetected ? (
                  <AlertTriangle className="w-8 h-8 text-amber-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0" />
                )}

                <div>
                  <div className="text-sm font-extrabold">
                    {!response.accepted
                      ? '🚨 Scan Rejected'
                      : response.anomalyDetected
                      ? '⚠️ Scan Accepted with Anomaly'
                      : '✓ Scan Accepted Successfully'}
                  </div>
                  <div className="text-xs mt-0.5">{response.message}</div>
                </div>
              </div>

              {/* Response Details Table */}
              <div className="space-y-2 text-xs font-mono bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-slate-400">Generated Event ID:</span>
                  <span className="text-cyan-400 font-bold">{response.eventId}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-slate-400">Target State Transition:</span>
                  <span className="text-white font-bold">{response.newStatus}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-slate-400">Risk Score:</span>
                  <span className={response.riskScore > 50 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                    {response.riskScore} / 100 ({response.riskSeverity})
                  </span>
                </div>
                {response.anomalyDetected && (
                  <div className="pt-2">
                    <span className="text-rose-400 font-bold block mb-1">Detected Anomaly: {response.anomalyType}</span>
                    <p className="text-slate-300 text-[11px] font-sans">{response.anomalyDescription}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
