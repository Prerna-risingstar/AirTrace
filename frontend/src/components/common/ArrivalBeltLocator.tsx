import React from 'react';
import { Baggage } from '../../types';
import { MapPin, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

interface ArrivalBeltLocatorProps {
  baggage: Baggage;
}

const AIRPORT_BELTS: Record<string, string[]> = {
  DEL: ['Belt 1', 'Belt 2', 'Belt 3', 'Belt 4', 'Belt 5'],
  BOM: ['Belt 1', 'Belt 2', 'Belt 3', 'Belt 4', 'Belt 5'],
  DXB: ['Carousel 1', 'Carousel 2', 'Carousel 3', 'Carousel 4', 'Carousel 5'],
  BLR: ['Belt 1', 'Belt 2', 'Belt 3', 'Belt 4'],
  HYD: ['Belt 1', 'Belt 2', 'Belt 3', 'Belt 4'],
};

export const ArrivalBeltLocator: React.FC<ArrivalBeltLocatorProps> = ({ baggage }) => {
  const dest = (baggage.destinationAirportCode || 'BOM').toUpperCase();
  const belts = AIRPORT_BELTS[dest] || ['Belt 1', 'Belt 2', 'Belt 3', 'Belt 4'];
  const assignedLabel = baggage.claimBelt || `${dest} • ${belts[0]}`;

  // Match which belt in the hall is assigned
  const matchedBelt =
    belts.find((b) => assignedLabel.toLowerCase().includes(b.toLowerCase())) || belts[0];

  const isArrived = ['ARRIVED', 'UNLOADED', 'READY_FOR_CLAIM', 'CLAIMED'].includes(baggage.status);
  const isIssue = ['MISSING', 'DELAYED'].includes(baggage.status);

  return (
    <div
      className={`rounded-xl border p-4 space-y-3 ${
        isIssue
          ? 'bg-rose-950/20 border-rose-500/30'
          : isArrived
          ? 'bg-emerald-950/25 border-emerald-500/40'
          : 'bg-slate-950/80 border-slate-800'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className={`p-2 rounded-lg ${
              isIssue
                ? 'bg-rose-500/15 text-rose-400'
                : isArrived
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-cyan-500/15 text-cyan-400'
            }`}
          >
            {isIssue ? (
              <AlertTriangle className="w-4 h-4" />
            ) : isArrived ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <Clock className="w-4 h-4" />
            )}
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Arrival Conveyor Belt ({dest} Baggage Claim)
            </div>
            <div className="text-sm font-extrabold text-white flex items-center gap-2">
              <span>{assignedLabel}</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  isIssue
                    ? 'bg-rose-500/20 text-rose-300'
                    : isArrived
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-cyan-500/15 text-cyan-300'
                }`}
              >
                {baggage.status === 'CLAIMED'
                  ? 'Claimed'
                  : isArrived
                  ? 'Arrived — Go to this belt'
                  : isIssue
                  ? 'Delayed / Check Airport Help'
                  : 'Assigned for Arrival'}
              </span>
            </div>
          </div>
        </div>

        <div className="text-[11px] text-slate-400 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-slate-500" />
          <span>Follow signs to <strong className="text-slate-200">{matchedBelt}</strong></span>
        </div>
      </div>

      {/* Visual Belt Hall Comparison Strip so passengers don't confuse belts */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {belts.map((belt) => {
          const isMine = belt === matchedBelt;
          return (
            <div
              key={belt}
              className={`rounded-lg px-2.5 py-2 border text-center transition-all ${
                isMine
                  ? isIssue
                    ? 'bg-rose-500/20 border-rose-400 text-rose-200 shadow-sm'
                    : 'bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow-md shadow-emerald-500/10'
                  : 'bg-slate-900/50 border-slate-800/80 text-slate-500 opacity-65'
              }`}
            >
              <div className="text-xs font-bold">{belt}</div>
              <div className="text-[10px] mt-0.5 font-mono">
                {isMine ? (isArrived ? '★ YOUR BAG HERE' : '★ YOUR BELT') : 'Other flights'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
