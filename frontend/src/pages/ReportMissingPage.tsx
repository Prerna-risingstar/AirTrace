import React, { useState } from 'react';
import { baggageApi } from '../services/api';
import { Baggage } from '../types';
import { AlertTriangle, Search, CheckCircle2, Luggage } from 'lucide-react';
import { AirportAuthorityContactsPanel } from '../components/common/AirportAuthorityContactsPanel';

export const ReportMissingPage: React.FC = () => {
  const [baggageId, setBaggageId] = useState('AT-BAG-2026-00891');
  const [lastLocation, setLastLocation] = useState('DEL Check-in');
  const [description, setDescription] = useState('Black hard-shell suitcase with red ribbon tag.');
  const [result, setResult] = useState<Baggage | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res = await baggageApi.reportMissing({
        baggageId,
        lastKnownLocation: lastLocation,
        description,
      });
      setResult(res.data);
      setMsg('Missing baggage report filed successfully. Rule-based search and high-priority alerts activated!');
    } catch (err: any) {
      setMsg(err.response?.data?.message || 'Failed to file missing report.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-rose-400" />
          <span>Report Missing Baggage</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Submit missing baggage reports to trigger automated rule-based matching across airport checkpoints.
        </p>
      </div>

      {msg && (
        <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Baggage ID</label>
          <input
            type="text"
            value={baggageId}
            onChange={(e) => setBaggageId(e.target.value)}
            required
            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-slate-100 font-mono"
            placeholder="AT-BAG-2026-00891"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Last Known Location</label>
          <input
            type="text"
            value={lastLocation}
            onChange={(e) => setLastLocation(e.target.value)}
            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-slate-100"
            placeholder="e.g. DEL Security Bay 1"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Physical Description &amp; Identifying Marks</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-slate-100"
            placeholder="Describe bag color, brand, tags, or contents"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-rose-600/20 transition-all"
        >
          {loading ? 'Filing Report...' : 'File Missing Baggage Incident'}
        </button>
      </form>

      {/* Matching Results Preview */}
      {result && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Search className="w-4 h-4 text-cyan-400" />
            <span>Rule-Based Baggage Match Result</span>
          </h3>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2">
            <div className="flex items-center justify-between text-slate-200">
              <span className="font-mono font-bold text-cyan-400">{result.baggageId}</span>
              <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold">
                Match Score: 94%
              </span>
            </div>
            <p className="text-slate-400">
              Assigned PNR: <strong>{result.pnr}</strong> | Status: <strong className="text-rose-400">{result.status}</strong>
            </p>
            <p className="text-slate-400">
              Current Location: {result.currentAirportCode} ({result.currentCheckpointName || 'Sorting'})
            </p>
          </div>
        </div>
      )}

      {/* Direct Airport Authority Contacts */}
      <AirportAuthorityContactsPanel
        baggageId={result?.baggageId || baggageId}
        initialAirportCode={result?.destinationAirportCode || result?.currentAirportCode || 'DEL'}
        title="Contact Airport Authority Directly"
        subtitle="If your bag did not arrive, call, email, or send a direct escalation to the duty officer at the relevant airport."
      />
    </div>
  );
};
