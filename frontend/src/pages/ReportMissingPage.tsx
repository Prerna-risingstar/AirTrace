import React, { useEffect, useState } from 'react';
import { baggageApi, claimApi } from '../services/api';
import { Baggage, CompensationClaim } from '../types';
import { AlertTriangle, Search, CheckCircle2, Receipt } from 'lucide-react';
import { AirportAuthorityContactsPanel } from '../components/common/AirportAuthorityContactsPanel';

export const ReportMissingPage: React.FC = () => {
  const [baggageId, setBaggageId] = useState('AT-BAG-2026-00891');
  const [lastLocation, setLastLocation] = useState('DEL Check-in');
  const [description, setDescription] = useState('Black hard-shell suitcase with red ribbon tag.');
  const [result, setResult] = useState<Baggage | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Compensation / Interim Relief Claim
  const [claimBagId, setClaimBagId] = useState('AT-BAG-2026-00892');
  const [claimCategory, setClaimCategory] = useState('ESSENTIALS');
  const [claimAmount, setClaimAmount] = useState(75);
  const [claimDesc, setClaimDesc] = useState('Essential toiletries and clothing due to baggage delay.');
  const [claims, setClaims] = useState<CompensationClaim[]>([]);
  const [claimMsg, setClaimMsg] = useState<string | null>(null);

  const loadClaims = async () => {
    try {
      const res = await claimApi.getClaims();
      setClaims(res.data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadClaims();
  }, []);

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
      setClaimBagId(res.data.baggageId);
      setMsg('Missing baggage report filed. Ground staff and airport duty officers alerted.');
    } catch (err: any) {
      setMsg(err.response?.data?.message || 'Failed to file missing report.');
    } finally {
      setLoading(false);
    }
  };

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimMsg(null);
    try {
      const res = await claimApi.submitClaim({
        baggageId: claimBagId,
        category: claimCategory,
        amount: claimAmount,
        currency: 'USD',
        description: claimDesc,
      });
      setClaimMsg(`Claim ${res.data.claimNumber} submitted for review.`);
      loadClaims();
    } catch (err: any) {
      setClaimMsg(err.response?.data?.message || 'Failed to submit claim.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <AlertTriangle className="w-6 h-6 text-rose-400" />
          <span>Report Missing Bag &amp; Interim Relief</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Flag a missing bag, submit an interim expenses claim, or contact the airport duty officer directly.
        </p>
      </div>

      {msg && (
        <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Missing Bag Form */}
        <form onSubmit={handleSubmit} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white">1. File Missing Baggage Report</h3>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Baggage ID</label>
            <input
              type="text"
              value={baggageId}
              onChange={(e) => setBaggageId(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-slate-100 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Last Known Location</label>
            <input
              type="text"
              value={lastLocation}
              onChange={(e) => setLastLocation(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Bag Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors"
          >
            {loading ? 'Filing...' : 'File Missing Report'}
          </button>
        </form>

        {/* Interim Relief Claim Form */}
        <form onSubmit={handleClaimSubmit} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Receipt className="w-4 h-4 text-emerald-400" />
            <span>2. Interim Relief / Expense Claim</span>
          </h3>

          {claimMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              {claimMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Baggage ID</label>
            <input
              type="text"
              value={claimBagId}
              onChange={(e) => setClaimBagId(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-slate-100 font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Category</label>
              <select
                value={claimCategory}
                onChange={(e) => setClaimCategory(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100"
              >
                <option value="ESSENTIALS">ESSENTIALS</option>
                <option value="CLOTHING">CLOTHING</option>
                <option value="TRANSPORT">TRANSPORT</option>
                <option value="DAMAGE">DAMAGE</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Amount (USD)</label>
              <input
                type="number"
                min={1}
                value={claimAmount}
                onChange={(e) => setClaimAmount(Number(e.target.value))}
                required
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Expense Details</label>
            <textarea
              value={claimDesc}
              onChange={(e) => setClaimDesc(e.target.value)}
              rows={2}
              required
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-slate-100"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors"
          >
            Submit Relief Claim
          </button>
        </form>
      </div>

      {result && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Search className="w-4 h-4 text-cyan-400" />
            <span>Match Summary</span>
          </h3>
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono font-bold text-cyan-400">{result.baggageId}</span>
              <span className="text-slate-400 ml-3">PNR: {result.pnr} • Last airport: {result.currentAirportCode}</span>
            </div>
            <span className="px-2.5 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold">{result.status}</span>
          </div>
        </div>
      )}

      {claims.length > 0 && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-white">Submitted Relief Claims</h3>
          <div className="space-y-2">
            {claims.map((c) => (
              <div key={c.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-emerald-400">{c.claimNumber}</span>
                  <span className="text-slate-400 ml-2">({c.baggageId} • {c.category})</span>
                  <p className="text-slate-300 mt-0.5">{c.description}</p>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-white">${c.amount} {c.currency}</div>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 text-[10px] font-bold">{c.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <AirportAuthorityContactsPanel
        baggageId={result?.baggageId || baggageId}
        initialAirportCode={result?.destinationAirportCode || result?.currentAirportCode || 'DEL'}
        title="Contact Airport Authority Directly"
        subtitle="Call, email, or escalate straight to the airport duty officer handling your route."
      />
    </div>
  );
};
