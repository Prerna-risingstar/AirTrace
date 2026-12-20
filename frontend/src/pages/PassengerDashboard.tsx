import React, { useState, useEffect } from 'react';
import { baggageApi } from '../services/api';
import { Baggage } from '../types';
import { useAuth } from '../context/AuthContext';
import { Luggage, CheckCircle2, Clock, AlertTriangle, ArrowRight, Plus, MapPin, Plane, User, PhoneCall, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BagTagModal } from '../components/common/BagTagModal';
import { ArrivalBeltLocator } from '../components/common/ArrivalBeltLocator';

export const PassengerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [baggages, setBaggages] = useState<Baggage[]>([]);
  const [loading, setLoading] = useState(true);

  // New Bag Form State
  const [pnr, setPnr] = useState('PNR882');
  const [type, setType] = useState('STANDARD');
  const [weight, setWeight] = useState(20.0);
  const [sourceCode, setSourceCode] = useState('DEL');
  const [destCode, setDestCode] = useState('DXB');
  const [flightNo, setFlightNo] = useState('AI302');
  const [showRegModal, setShowRegModal] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState<string | null>(null);
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [qrBag, setQrBag] = useState<Baggage | null>(null);

  const fetchMyBaggage = async () => {
    try {
      const res = await baggageApi.getMyBaggage();
      setBaggages(res.data);
    } catch (err) {
      console.error('Failed to fetch baggage', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBaggage();
  }, [user?.username]);

  const handleRegisterBag = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setRegSubmitting(true);
    const src = sourceCode.trim().toUpperCase();
    const dst = destCode.trim().toUpperCase();
    const expectedRoute =
      src === dst ? [src] : src === 'DEL' && dst === 'DXB' ? ['DEL', 'BOM', 'DXB'] : [src, dst];
    try {
      const res = await baggageApi.register({
        pnr: pnr.trim().toUpperCase(),
        type,
        weight: Number.isFinite(weight) && weight > 0 ? weight : 20,
        sourceAirportCode: src,
        destinationAirportCode: dst,
        flightNumber: flightNo.trim().toUpperCase(),
        expectedRoute,
      });
      setShowRegModal(false);
      setRegSuccess(`Registered ${res.data.baggageId} (${src} → ${dst})`);
      fetchMyBaggage();
    } catch (err: any) {
      console.error('Failed to register bag', err);
      setRegError(err?.response?.data?.message || 'Failed to register baggage. Check airport codes and try again.');
    } finally {
      setRegSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Hi, <span className="text-cyan-400">{user?.fullName || 'Passenger'}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Track your bags, check progress, or reach airport help.</p>
        </div>

        <button
          onClick={() => { setRegError(null); setShowRegModal(true); }}
          className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Register Bag</span>
        </button>
      </div>

      {regSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{regSuccess}</span>
          </span>
          <button type="button" onClick={() => setRegSuccess(null)} className="text-slate-400 hover:text-white text-[11px]">Dismiss</button>
        </div>
      )}

      {/* Register Bag Modal */}
      {showRegModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-slate-700 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4">Register New Baggage Tag</h3>
            {regError && (
              <div className="mb-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {regError}
              </div>
            )}
            <form onSubmit={handleRegisterBag} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">PNR Number</label>
                <input
                  type="text"
                  value={pnr}
                  onChange={(e) => setPnr(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-slate-100"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-slate-100"
                  >
                    <option value="STANDARD">STANDARD</option>
                    <option value="FRAGILE">FRAGILE</option>
                    <option value="OVERSIZED">OVERSIZED</option>
                    <option value="PRIORITY">PRIORITY</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(parseFloat(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-slate-100"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">From</label>
                  <select
                    value={sourceCode}
                    onChange={(e) => setSourceCode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-slate-100"
                  >
                    <option value="DEL">DEL</option>
                    <option value="BOM">BOM</option>
                    <option value="DXB">DXB</option>
                    <option value="BLR">BLR</option>
                    <option value="HYD">HYD</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">To</label>
                  <select
                    value={destCode}
                    onChange={(e) => setDestCode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-slate-100"
                  >
                    <option value="DXB">DXB</option>
                    <option value="BOM">BOM</option>
                    <option value="DEL">DEL</option>
                    <option value="BLR">BLR</option>
                    <option value="HYD">HYD</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Flight</label>
                  <input
                    type="text"
                    value={flightNo}
                    onChange={(e) => setFlightNo(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-slate-100 uppercase"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRegModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-xs font-semibold hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={regSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold"
                >
                  {regSubmitting ? 'Registering...' : 'Confirm Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Active Baggage Cards */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 text-sm">Loading passenger baggage records...</div>
      ) : baggages.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center">
          <Luggage className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No Baggage Registered</h3>
          <p className="text-xs text-slate-400 mb-4">You have no active baggage check-ins registered under your account.</p>
          <button
            onClick={() => setShowRegModal(true)}
            className="inline-flex items-center gap-2 bg-cyan-500 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Register First Baggage Tag</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {baggages.map((bag) => (
            <div
              key={bag.baggageId}
              className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6"
            >
              {/* Top Details Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    <Luggage className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-white font-mono">{bag.baggageId}</span>
                      <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                        PNR: {bag.pnr}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-3">
                      <span>Passenger: <strong className="text-white">{bag.passengerName || user?.fullName}</strong></span>
                      <span>Type: <strong className="text-slate-200">{bag.type}</strong></span>
                      <span>Weight: <strong className="text-slate-200">{bag.weight} kg</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Current Status</div>
                    <div className="text-xs font-bold text-cyan-400">{bag.status}</div>
                  </div>
                  {bag.riskScore > 50 && (
                    <span className="px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>HIGH RISK ({bag.riskScore})</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Journey Progress Timeline */}
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Journey Progress Timeline</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                  {[
                    { label: 'Checked In', status: 'CHECKED_IN' },
                    { label: 'Security', status: 'SECURITY_SCREENING' },
                    { label: 'Sorted', status: 'SORTED' },
                    { label: 'Loaded', status: 'LOADED' },
                    { label: 'In Transit', status: 'IN_TRANSIT' },
                    { label: 'Arrived', status: 'ARRIVED' },
                    { label: 'Unloaded', status: 'UNLOADED' },
                    { label: 'Claim', status: 'CLAIMED' },
                  ].map((step, idx) => {
                    const statusesInOrder = [
                      'CREATED',
                      'CHECKED_IN',
                      'SECURITY_SCREENING',
                      'SORTED',
                      'LOADED',
                      'IN_TRANSIT',
                      'ARRIVED',
                      'UNLOADED',
                      'READY_FOR_CLAIM',
                      'CLAIMED',
                    ];
                    const currentIdx = statusesInOrder.indexOf(bag.status);
                    const stepIdx = statusesInOrder.indexOf(step.status);
                    const isCompleted = currentIdx >= stepIdx;
                    const isCurrent = currentIdx === stepIdx;

                    return (
                      <div
                        key={step.label}
                        className={`p-2.5 rounded-xl border text-center transition-all ${
                          isCurrent
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold shadow-md shadow-cyan-500/10'
                            : isCompleted
                            ? 'bg-slate-800/80 border-slate-700 text-slate-200'
                            : 'bg-slate-900/40 border-slate-800/60 text-slate-600'
                        }`}
                      >
                        <div className="text-base mb-1">
                          {isCompleted ? '✓' : isCurrent ? '⏳' : '○'}
                        </div>
                        <div className="text-[10px] font-semibold truncate">{step.label}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Arrival Conveyor Belt Locator */}
              <ArrivalBeltLocator baggage={bag} />

              {/* Location & Flight Banner */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-950/60 rounded-xl border border-slate-800 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                  <span>
                    Current Location:{' '}
                    <strong className="text-white">
                      {bag.currentAirportCode || 'DEL'} ({bag.currentCheckpointName || 'Check-in Desk'})
                    </strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Plane className="w-4 h-4 text-indigo-400" />
                  <span>
                    Flight: <strong className="text-white">{bag.currentFlightNumber || 'AI302'}</strong>
                    {bag.claimBelt && <span className="ml-2 text-emerald-400 font-semibold">• Pickup: {bag.claimBelt}</span>}
                  </span>
                </div>

                <div className="flex items-center flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={() => setQrBag(bag)}
                    className="text-slate-200 hover:text-cyan-300 font-semibold inline-flex items-center gap-1"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>QR Tag</span>
                  </button>

                  <Link
                    to="/passenger/airport-contacts"
                    className="text-amber-400 hover:text-amber-300 font-semibold inline-flex items-center gap-1"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Airport Help</span>
                  </Link>

                  <Link
                    to={`/passenger/baggage/${bag.baggageId}`}
                    className="text-cyan-400 hover:text-cyan-300 font-semibold inline-flex items-center gap-1"
                  >
                    <span>History</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <BagTagModal baggage={qrBag} onClose={() => setQrBag(null)} />
    </div>
  );
};
