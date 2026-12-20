import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { baggageApi, scanApi } from '../services/api';
import { Baggage, BaggageEvent } from '../types';
import { Luggage, MapPin, AlertTriangle, ShieldCheck, ArrowLeft, Clock, Activity, Play, CheckCircle2, RotateCcw, QrCode, Camera } from 'lucide-react';
import { ReplayJourneyModal } from '../components/common/ReplayJourneyModal';
import { AirportAuthorityContactsPanel } from '../components/common/AirportAuthorityContactsPanel';
import { BagTagModal } from '../components/common/BagTagModal';
import { ArrivalBeltLocator } from '../components/common/ArrivalBeltLocator';

export const TrackBaggagePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [baggage, setBaggage] = useState<Baggage | null>(null);
  const [events, setEvents] = useState<BaggageEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReplay, setShowReplay] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  // Verify Journey Modal State
  const [verifyResult, setVerifyResult] = useState<any | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const bagRes = await baggageApi.getById(id);
        setBaggage(bagRes.data);
        const evtRes = await scanApi.getEvents(id);
        setEvents(evtRes.data);
      } catch (err) {
        console.error('Failed to load tracking data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleVerifyJourney = async () => {
    if (!id) return;
    setVerifying(true);
    try {
      const res = await baggageApi.verifyJourney(id);
      setVerifyResult(res.data);
      setShowVerifyModal(true);
    } catch (err) {
      console.error('Failed to verify journey', err);
    } finally {
      setVerifying(false);
    }
  };

  if (loading) return <div className="py-12 text-center text-slate-400 text-sm">Loading baggage timeline...</div>;
  if (!baggage) return <div className="py-12 text-center text-rose-400 text-sm">Baggage record not found.</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link to="/passenger/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Passenger Dashboard</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowQrModal(true)}
            className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold px-4 py-2 rounded-xl text-xs border border-slate-700"
          >
            <QrCode className="w-4 h-4 text-cyan-400" />
            <span>QR Bag Tag</span>
          </button>

          <button
            onClick={handleVerifyJourney}
            disabled={verifying}
            className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 font-extrabold px-4 py-2 rounded-xl text-xs border border-cyan-500/30 shadow-md transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{verifying ? 'Verifying...' : '🔄 VERIFY JOURNEY'}</span>
          </button>

          <button
            onClick={() => setShowReplay(true)}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold px-4 py-2 rounded-xl text-xs shadow-lg shadow-cyan-500/20 hover:scale-105 transition-all"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>▶ REPLAY JOURNEY</span>
          </button>
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-black text-white font-mono">{baggage.baggageId}</span>
              <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold">
                {baggage.status}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Passenger: {baggage.passengerName} • PNR: {baggage.pnr}
              {baggage.claimBelt && <span className="ml-2 text-emerald-400 font-semibold">• Pickup: {baggage.claimBelt}</span>}
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center gap-6">
            <div>
              <div className="text-[10px] font-mono text-slate-500 uppercase">Risk Score</div>
              <div className={`text-xl font-bold ${baggage.riskScore > 50 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {baggage.riskScore} / 100 ({baggage.riskSeverity})
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono text-slate-500 uppercase">Priority</div>
              <div className="text-xl font-bold text-amber-400">{baggage.priorityLevel} ({baggage.priorityScore})</div>
            </div>
          </div>
        </div>

        {/* Arrival Conveyor Belt Locator */}
        <ArrivalBeltLocator baggage={baggage} />

        {/* Explainable Risk Reasons Breakdown */}
        {baggage.riskReasons && baggage.riskReasons.length > 0 && (
          <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4">
            <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Risk Assessment Breakdown</span>
            </h4>
            <ul className="space-y-1">
              {baggage.riskReasons.map((reason, idx) => (
                <li key={idx} className="text-xs text-rose-200 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Staff Condition / Photo Proof */}
        {(baggage.conditionNotes || baggage.conditionPhotoUrl) && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
              <Camera className="w-4 h-4" />
              <span>Staff Condition &amp; Recovery Proof</span>
            </h4>
            {baggage.conditionNotes && <p className="text-xs text-slate-200">{baggage.conditionNotes}</p>}
            {baggage.conditionPhotoUrl && (
              <img
                src={baggage.conditionPhotoUrl}
                alt="Baggage condition proof"
                className="max-h-48 rounded-lg border border-slate-700"
              />
            )}
          </div>
        )}

        {/* Event Timeline History */}
        <div>
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>Scan Event Audit History</span>
          </h3>

          {events.length === 0 ? (
            <p className="text-xs text-slate-500">No scanner events recorded yet.</p>
          ) : (
            <div className="relative border-l-2 border-slate-800 ml-3 space-y-6 py-2">
              {events.map((evt) => (
                <div key={evt.id} className="relative pl-6">
                  <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-cyan-500 border-4 border-[#0F172A]" />
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs">
                    <div className="flex items-center justify-between text-slate-300 font-bold mb-1">
                      <span className="text-cyan-400 font-mono">{evt.eventType}</span>
                      <span className="text-slate-500 font-mono text-[11px]">
                        {new Date(evt.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-slate-400">Device ID: {evt.deviceId || 'SCANNER-01'}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Replay Modal */}
      <ReplayJourneyModal
        baggageId={baggage.baggageId}
        isOpen={showReplay}
        onClose={() => setShowReplay(false)}
      />

      <BagTagModal baggage={showQrModal ? baggage : null} onClose={() => setShowQrModal(false)} />

      {/* Direct Airport Authority Contacts for this Baggage Route */}
      <AirportAuthorityContactsPanel
        baggageId={baggage.baggageId}
        title="Bag Didn't Arrive? Contact Airport Authority"
        subtitle={`Duty officers and direct phone/email contacts for airports on ${baggage.baggageId}'s route (${baggage.sourceAirportCode} → ${baggage.destinationAirportCode}).`}
      />

      {/* Verify Journey Results Modal */}
      {showVerifyModal && verifyResult && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span>Historical Journey Verification</span>
              </h3>
              <button onClick={() => setShowVerifyModal(false)} className="text-slate-400 text-xs">Close</button>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-mono text-xs">
              <div className="text-sm font-bold text-cyan-400">{verifyResult.verificationSummary}</div>
              <ul className="space-y-2 pt-2 text-slate-300">
                {verifyResult.checks?.map((check: string, idx: number) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="text-emerald-400">•</span>
                    <span>{check}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
