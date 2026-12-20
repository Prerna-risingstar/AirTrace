import React, { useEffect, useState } from 'react';
import { baggageApi, scanApi } from '../services/api';
import { Baggage, EventType, ScanResponse } from '../types';
import { QrCode, Activity, CheckCircle2, AlertTriangle, XCircle, Camera, Layers } from 'lucide-react';

export const ScannerSimulatorPage: React.FC = () => {
  const [bagList, setBagList] = useState<Baggage[]>([]);
  const [baggageId, setBaggageId] = useState('AT-BAG-2026-00891');
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkIds, setBulkIds] = useState('AT-BAG-2026-00891\nAT-BAG-2026-PRERNA01');
  const [airportCode, setAirportCode] = useState('DEL');
  const [checkpointName, setCheckpointName] = useState('Check-in Desk 01');
  const [flightNumber, setFlightNumber] = useState('AI302');
  const [eventType, setEventType] = useState<EventType>('BAG_CHECKED_IN');
  const [deviceId, setDeviceId] = useState('SCANNER-TERM-01');

  const [response, setResponse] = useState<ScanResponse | null>(null);
  const [bulkResults, setBulkResults] = useState<ScanResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [qrScanNotice, setQrScanNotice] = useState<string | null>(null);

  // Condition & Photo Proof
  const [condBagId, setCondBagId] = useState('AT-BAG-2026-HYD404');
  const [condNotes, setCondNotes] = useState('Recovered at BLR Transfer Bay; outer shell intact.');
  const [condPhoto, setCondPhoto] = useState('');
  const [condMsg, setCondMsg] = useState<string | null>(null);

  const nextEventForStatus = (status: string): EventType => {
    switch (status) {
      case 'CREATED': return 'BAG_CHECKED_IN';
      case 'CHECKED_IN': return 'SECURITY_SCANNED';
      case 'SECURITY_SCREENING': return 'SORTED';
      case 'SORTED': return 'LOADED';
      case 'LOADED': return 'DEPARTED';
      case 'IN_TRANSIT': return 'ARRIVED';
      case 'ARRIVED': return 'UNLOADED';
      case 'UNLOADED':
      case 'READY_FOR_CLAIM': return 'CLAIMED';
      default: return 'SORTED';
    }
  };

  const applySelectedBag = (selectedId: string, list: Baggage[]) => {
    setBaggageId(selectedId);
    const found = list.find((b) => b.baggageId === selectedId);
    if (found) {
      setEventType(nextEventForStatus(found.status));
      if (found.currentAirportCode) setAirportCode(found.currentAirportCode);
      if (found.currentFlightNumber) setFlightNumber(found.currentFlightNumber);
    }
  };

  const loadBags = () => {
    baggageApi
      .getAllFiltered()
      .then((res) => {
        setBagList(res.data);
        if (res.data.length > 0) {
          const initial = res.data.find((b) => b.baggageId === baggageId) || res.data[0];
          applySelectedBag(initial.baggageId, res.data);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadBags();
  }, []);

  const handleQrImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setQrScanNotice(null);
    const Detector = (window as any).BarcodeDetector;
    if (!Detector) {
      setQrScanNotice('Browser BarcodeDetector unavailable; pick a bag from the dropdown or enter ID.');
      return;
    }
    try {
      const detector = new Detector({ formats: ['qr_code', 'code_128'] });
      const bitmap = await createImageBitmap(file);
      const codes = await detector.detect(bitmap);
      if (codes.length > 0) {
        const raw = codes[0].rawValue;
        try {
          const parsed = JSON.parse(raw);
          if (parsed.baggageId) {
            setBaggageId(parsed.baggageId);
            setQrScanNotice(`Decoded QR tag: ${parsed.baggageId}`);
            return;
          }
        } catch {
          setBaggageId(raw);
          setQrScanNotice(`Decoded tag: ${raw}`);
          return;
        }
      }
      setQrScanNotice('No QR code detected in that image.');
    } catch {
      setQrScanNotice('Could not decode image QR code.');
    }
  };

  const handleSimulateScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResponse(null);
    setBulkResults([]);

    try {
      if (bulkMode) {
        const ids = bulkIds
          .split(/[\n,]+/)
          .map((s) => s.trim())
          .filter(Boolean);
        const results: ScanResponse[] = [];
        for (const id of ids) {
          const res = await scanApi.processScan({
            baggageId: id,
            airportCode,
            checkpointName,
            flightNumber,
            eventType,
            deviceId,
          });
          results.push(res.data);
        }
        setBulkResults(results);
      } else {
        const res = await scanApi.processScan({
          baggageId,
          airportCode,
          checkpointName,
          flightNumber,
          eventType,
          deviceId,
        });
        setResponse(res.data);
      }
      loadBags();
    } catch (err: any) {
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

  const handleConditionPhotoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCondPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCondition = async (e: React.FormEvent) => {
    e.preventDefault();
    setCondMsg(null);
    try {
      await baggageApi.updateCondition(condBagId, condNotes, condPhoto || undefined);
      setCondMsg(`Condition proof saved for ${condBagId}.`);
    } catch (err: any) {
      setCondMsg(err.response?.data?.message || 'Failed to save condition proof.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <QrCode className="w-6 h-6 text-cyan-400" />
            <span>Checkpoint Scanner</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Scan single or bulk bags, decode QR tag images, and attach condition photos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setBulkMode((b) => !b)}
          className={`px-4 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-2 ${
            bulkMode
              ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{bulkMode ? 'Bulk Mode: ON' : 'Switch to Bulk Scan'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form onSubmit={handleSimulateScan} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            <span>{bulkMode ? 'Bulk Scan Input' : 'Scan Event Input'}</span>
          </h3>

          {!bulkMode ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-300 uppercase">Baggage ID</label>
                <label className="text-[11px] text-cyan-400 hover:text-cyan-300 cursor-pointer font-semibold">
                  Upload QR Image
                  <input type="file" accept="image/*" onChange={handleQrImageUpload} className="hidden" />
                </label>
              </div>
              {bagList.length > 0 && (
                <select
                  value={baggageId}
                  onChange={(e) => applySelectedBag(e.target.value, bagList)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
                >
                  {bagList.map((b) => (
                    <option key={b.baggageId} value={b.baggageId}>
                      {b.baggageId} ({b.status} • {b.currentAirportCode})
                    </option>
                  ))}
                </select>
              )}
              <input
                type="text"
                value={baggageId}
                onChange={(e) => setBaggageId(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
              />
              {qrScanNotice && <p className="text-[11px] text-amber-300">{qrScanNotice}</p>}
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                Baggage IDs (comma or newline separated)
              </label>
              <textarea
                rows={3}
                value={bulkIds}
                onChange={(e) => setBulkIds(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
              />
            </div>
          )}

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
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Checkpoint / Conveyor Belt</label>
            <input
              type="text"
              value={checkpointName}
              onChange={(e) => setCheckpointName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100"
            />
            {['ARRIVED', 'UNLOADED', 'CLAIMED'].includes(eventType) && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {['Belt 1', 'Belt 2', 'Belt 3', 'Belt 4', 'Carousel 5'].map((belt) => (
                  <button
                    key={belt}
                    type="button"
                    onClick={() => setCheckpointName(belt)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      checkpointName === belt
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                        : 'bg-slate-950 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    {belt}
                  </button>
                ))}
              </div>
            )}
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
            className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors"
          >
            {loading ? 'Processing...' : bulkMode ? 'Run Bulk Scan' : 'Process Scan'}
          </button>
        </form>

        {/* Live Scan Result Banner */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Scan Result</h3>

          {bulkResults.length > 0 ? (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {bulkResults.map((r, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-xl border text-xs ${
                    !r.accepted
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                      : r.anomalyDetected
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                      : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  }`}
                >
                  <div className="font-mono font-bold">{r.baggageId} → {r.newStatus}</div>
                  <div>{r.message}</div>
                </div>
              ))}
            </div>
          ) : !response ? (
            <div className="py-12 text-center text-slate-500 text-xs">
              Select a bag and event type, then click <strong>Process Scan</strong>.
            </div>
          ) : (
            <div className="space-y-4">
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
                  <XCircle className="w-7 h-7 text-rose-400 shrink-0" />
                ) : response.anomalyDetected ? (
                  <AlertTriangle className="w-7 h-7 text-amber-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-7 h-7 text-emerald-400 shrink-0" />
                )}
                <div>
                  <div className="text-sm font-bold">
                    {!response.accepted ? 'Scan Rejected' : response.anomalyDetected ? 'Accepted with Alert' : 'Scan Accepted'}
                  </div>
                  <div className="text-xs mt-0.5">{response.message}</div>
                </div>
              </div>

              <div className="space-y-2 text-xs font-mono bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-slate-400">Event ID:</span>
                  <span className="text-cyan-400 font-bold">{response.eventId}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-slate-400">Status:</span>
                  <span className="text-white font-bold">{response.newStatus}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Risk Score:</span>
                  <span className={response.riskScore > 50 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                    {response.riskScore} / 100 ({response.riskSeverity})
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Condition & Photo Proof Form */}
      <form onSubmit={handleSaveCondition} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Camera className="w-4 h-4 text-emerald-400" />
          <span>Attach Bag Condition / Recovery Photo Proof</span>
        </h3>

        {condMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            {condMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Baggage ID</label>
            <input
              type="text"
              value={condBagId}
              onChange={(e) => setCondBagId(e.target.value)}
              required
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Condition Notes</label>
            <input
              type="text"
              value={condNotes}
              onChange={(e) => setCondNotes(e.target.value)}
              required
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Upload Photo (Optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleConditionPhotoFile}
              className="w-full text-xs text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-800 file:text-cyan-300"
            />
          </div>
        </div>

        {condPhoto && (
          <img src={condPhoto} alt="Condition preview" className="max-h-32 rounded-lg border border-slate-700" />
        )}

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
        >
          Save Condition Proof
        </button>
      </form>
    </div>
  );
};
