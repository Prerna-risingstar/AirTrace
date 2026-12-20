import React, { useState, useEffect } from 'react';
import { BaggageEvent } from '../../types';
import { scanApi } from '../../services/api';
import { Play, Pause, RotateCcw, Clock, MapPin, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ReplayJourneyModalProps {
  baggageId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const ReplayJourneyModal: React.FC<ReplayJourneyModalProps> = ({ baggageId, isOpen, onClose }) => {
  const [events, setEvents] = useState<BaggageEvent[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen || !baggageId) return;
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const res = await scanApi.getEvents(baggageId);
        setEvents(res.data);
        setCurrentIndex(0);
      } catch (err) {
        console.error('Failed to load events for replay', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [isOpen, baggageId]);

  useEffect(() => {
    let timer: any = null;
    if (isPlaying && events.length > 0) {
      timer = setInterval(() => {
        setCurrentIndex((prev) => {
          if (prev >= events.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1500);
    }
    return () => clearInterval(timer);
  }, [isPlaying, events]);

  if (!isOpen) return null;

  const currentEvent = events[currentIndex];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0F172A] border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-6">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
              <Play className="w-5 h-5 text-cyan-400 fill-current" />
              <span>▶ REPLAY BAGGAGE JOURNEY</span>
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">Baggage ID: {baggageId}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white px-3 py-1 rounded-lg border border-slate-800 text-xs"
          >
            Close
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">Loading event timeline for replay...</div>
        ) : events.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">No scan events recorded for this bag yet.</div>
        ) : (
          <div className="space-y-6">
            {/* Playback Controls */}
            <div className="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-10 h-10 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center justify-center font-bold shadow-lg shadow-cyan-500/20"
                >
                  {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
                </button>

                <button
                  onClick={() => {
                    setIsPlaying(false);
                    setCurrentIndex(0);
                  }}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
                  title="Reset Replay"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <div className="text-right font-mono text-xs">
                <span className="text-slate-500">STEP {currentIndex + 1} OF {events.length}</span>
                <div className="text-cyan-400 font-bold">{currentEvent?.eventType}</div>
              </div>
            </div>

            {/* Current Step Highlight */}
            {currentEvent && (
              <div className="bg-slate-950 p-5 rounded-2xl border border-cyan-500/40 space-y-3 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-xs">
                  <span className="text-slate-400 font-mono flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{new Date(currentEvent.timestamp).toLocaleString()}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 font-mono text-[10px] border border-cyan-500/30">
                    EVENT: {currentEvent.eventId}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs font-mono pt-1">
                  <div>
                    <span className="text-slate-500 block text-[10px]">Airport Location</span>
                    <span className="text-white font-bold">{currentEvent.baggageId} @ Terminal</span>
                  </div>

                  <div>
                    <span className="text-slate-500 block text-[10px]">Scanner Device</span>
                    <span className="text-indigo-400 font-bold">{currentEvent.deviceId || 'SCANNER-TERM-01'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Step Pipeline Visualization */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {events.map((evt, idx) => {
                const isActive = idx === currentIndex;
                const isPast = idx < currentIndex;
                return (
                  <div
                    key={evt.id}
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentIndex(idx);
                    }}
                    className={`cursor-pointer px-3 py-2 rounded-xl text-[11px] font-mono whitespace-nowrap transition-all border ${
                      isActive
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold shadow-md shadow-cyan-500/20'
                        : isPast
                        ? 'bg-slate-900 border-slate-700 text-slate-300'
                        : 'bg-slate-950/60 border-slate-800 text-slate-600'
                    }`}
                  >
                    <div>Step {idx + 1}</div>
                    <div className="text-[9px] truncate max-w-[90px]">{evt.eventType}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
