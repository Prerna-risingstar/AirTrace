import React, { useState, useEffect } from 'react';
import { auditApi } from '../services/api';
import { AuditLog, AuditVerifyResult } from '../types';
import { FileSearch, ShieldCheck, AlertTriangle } from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifyResult, setVerifyResult] = useState<AuditVerifyResult | null>(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await auditApi.getAuditLogs();
        setLogs(res.data);
      } catch (err) {
        console.error('Failed to load audit logs', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const handleVerifyChain = async () => {
    setVerifying(true);
    try {
      const res = await auditApi.verifyChain();
      setVerifyResult(res.data);
    } catch (err) {
      console.error('Verification failed', err);
    } finally {
      setVerifying(false);
    }
  };

  if (loading) return <div className="py-12 text-center text-slate-400 text-sm">Loading audit logs...</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <FileSearch className="w-6 h-6 text-cyan-400" />
            <span>Audit Log</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Tamper-evident SHA-256 chain of scanner events, escalations, and admin updates.
          </p>
        </div>

        <button
          type="button"
          onClick={handleVerifyChain}
          disabled={verifying}
          className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{verifying ? 'Verifying...' : 'Verify Chain Integrity'}</span>
        </button>
      </div>

      {verifyResult && (
        <div
          className={`p-4 rounded-xl border text-xs font-semibold flex items-center gap-2.5 ${
            verifyResult.valid
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {verifyResult.valid ? <ShieldCheck className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
          <span>{verifyResult.summary}</span>
        </div>
      )}

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <span className="text-xs font-mono text-emerald-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            <span>SHA-256 AUDIT CHAIN</span>
          </span>
          <span className="text-xs font-mono text-slate-500">ENTRIES: {logs.length}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px]">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Entity</th>
                <th className="py-3 px-4">SHA-256 Hash Chain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono text-slate-400">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-bold text-white">{log.username}</td>
                  <td className="py-3 px-4 text-cyan-400 font-mono">{log.userRole}</td>
                  <td className="py-3 px-4 font-bold">{log.action}</td>
                  <td className="py-3 px-4 text-slate-300">
                    {log.entityName} ({log.entityId})
                  </td>
                  <td className="py-3 px-4 font-mono text-[10px] text-slate-400 truncate max-w-xs" title={log.hashChain}>
                    {log.hashChain ? `${log.hashChain.substring(0, 16)}...` : 'GENESIS'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
