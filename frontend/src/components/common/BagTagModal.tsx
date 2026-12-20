import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Baggage } from '../../types';
import { QrCode, Printer, X } from 'lucide-react';

interface BagTagModalProps {
  baggage: Baggage | null;
  onClose: () => void;
}

export const BagTagModal: React.FC<BagTagModalProps> = ({ baggage, onClose }) => {
  const [qrUrl, setQrUrl] = useState<string>('');

  useEffect(() => {
    if (!baggage) return;
    const payload = JSON.stringify({
      baggageId: baggage.baggageId,
      pnr: baggage.pnr,
      route: baggage.expectedRoute,
      flight: baggage.currentFlightNumber,
    });
    QRCode.toDataURL(payload, { width: 180, margin: 1 })
      .then(setQrUrl)
      .catch(() => setQrUrl(''));
  }, [baggage]);

  if (!baggage) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0F172A] border border-slate-700 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <QrCode className="w-4 h-4 text-cyan-400" />
            <span>Printable Baggage Tag</span>
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-white text-slate-900 rounded-xl p-5 space-y-3 text-center">
          <div className="text-[10px] font-mono uppercase tracking-widest text-slate-500">AirTrace Baggage Tag</div>
          <div className="text-xl font-black font-mono tracking-tight">
            {baggage.sourceAirportCode} → {baggage.destinationAirportCode}
          </div>
          <div className="text-xs font-semibold text-slate-700">
            {baggage.passengerName || 'Passenger'} • PNR {baggage.pnr} • Flight {baggage.currentFlightNumber || 'AI302'}
          </div>

          {qrUrl && (
            <img src={qrUrl} alt={`QR for ${baggage.baggageId}`} className="mx-auto w-40 h-40 rounded border border-slate-200" />
          )}

          {/* Simple decorative barcode lines */}
          <div className="flex items-center justify-center gap-0.5 h-8 pt-1">
            {baggage.baggageId.split('').map((ch, idx) => (
              <span
                key={idx}
                className="bg-slate-900 inline-block h-full"
                style={{ width: `${((ch.charCodeAt(0) + idx) % 3) + 1}px` }}
              />
            ))}
          </div>
          <div className="text-xs font-mono font-bold tracking-wider">{baggage.baggageId}</div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Print Tag</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
