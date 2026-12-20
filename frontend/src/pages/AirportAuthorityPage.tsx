import React, { useEffect, useState } from 'react';
import { authorityApi } from '../services/api';
import { AuthorityInquiry } from '../types';
import { useAuth } from '../context/AuthContext';
import { AirportAuthorityContactsPanel } from '../components/common/AirportAuthorityContactsPanel';
import { PhoneCall, Plus, MessageSquare, Clock, CheckCircle2 } from 'lucide-react';

export const AirportAuthorityPage: React.FC = () => {
  const { user } = useAuth();
  const [inquiries, setInquiries] = useState<AuthorityInquiry[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Admin add officer form
  const [airportCode, setAirportCode] = useState('DEL');
  const [employeeName, setEmployeeName] = useState('');
  const [designation, setDesignation] = useState('');
  const [department, setDepartment] = useState('Airport Authority Baggage Services');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [deskLocation, setDeskLocation] = useState('');
  const [availability, setAvailability] = useState('24/7');
  const [isPrimary, setIsPrimary] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const loadInquiries = async () => {
    try {
      const res = await authorityApi.getInquiries();
      setInquiries(res.data);
    } catch (err) {
      console.error('Failed to fetch authority inquiries', err);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, []);

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    try {
      await authorityApi.createContact({
        airportCode,
        employeeName,
        designation,
        department,
        phoneNumber,
        email,
        deskLocation,
        availability,
        isPrimary,
      });
      setShowAddModal(false);
      setEmployeeName('');
      setDesignation('');
      setPhoneNumber('');
      setEmail('');
      setDeskLocation('');
      setIsPrimary(false);
      setRefreshKey((k) => k + 1);
    } catch (err: any) {
      setAddError(err.response?.data?.message || 'Failed to add airport authority officer.');
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await authorityApi.updateInquiryStatus(id, status);
      loadInquiries();
    } catch (err) {
      console.error('Failed to update inquiry status', err);
    }
  };

  const isStaffOrAdmin =
    user?.role === 'ROLE_STAFF' ||
    user?.role === 'ROLE_OPERATIONS_MANAGER' ||
    user?.role === 'ROLE_ADMIN';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <PhoneCall className="w-6 h-6 text-amber-400" />
            <span>Airport Authority Directory</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Airport-specific duty officers, direct phone numbers, official emails, and missing-baggage escalation desk.
          </p>
        </div>

        {user?.role === 'ROLE_ADMIN' && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs shadow-lg shadow-cyan-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Authority Officer</span>
          </button>
        )}
      </div>

      <AirportAuthorityContactsPanel
        key={refreshKey}
        onInquirySubmitted={() => loadInquiries()}
      />

      {/* Escalation History */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-cyan-400" />
          <span>{isStaffOrAdmin ? 'All Passenger Authority Escalations' : 'My Submitted Authority Escalations'}</span>
        </h3>

        {inquiries.length === 0 ? (
          <p className="text-xs text-slate-500">No direct authority escalations submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-cyan-400">{inq.ticketNumber}</span>
                    <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 font-mono font-bold">
                      {inq.airportCode}
                    </span>
                    {inq.baggageId && (
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-mono">
                        {inq.baggageId}
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        inq.status === 'RESOLVED'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : inq.status === 'ACKNOWLEDGED'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-cyan-500/20 text-cyan-300'
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                  <p className="text-slate-200">{inq.message}</p>
                  <p className="text-[11px] text-slate-400 flex items-center gap-3 flex-wrap">
                    <span>Officer: <strong className="text-slate-200">{inq.contactEmployeeName}</strong> ({inq.contactPhoneNumber})</span>
                    <span>Channel: <strong>{inq.preferredChannel}</strong></span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(inq.createdAt).toLocaleString()}
                    </span>
                  </p>
                </div>

                {isStaffOrAdmin && inq.status !== 'RESOLVED' && (
                  <div className="flex items-center gap-2 shrink-0">
                    {inq.status === 'SUBMITTED' && (
                      <button
                        onClick={() => handleStatusChange(inq.id, 'ACKNOWLEDGED')}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold"
                      >
                        Acknowledge
                      </button>
                    )}
                    <button
                      onClick={() => handleStatusChange(inq.id, 'RESOLVED')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Resolve</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Admin Add Officer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Add Airport Authority Officer</h3>
            {addError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {addError}
              </div>
            )}
            <form onSubmit={handleAddContact} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold uppercase mb-1">Airport</label>
                  <select
                    value={airportCode}
                    onChange={(e) => setAirportCode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-100"
                  >
                    <option value="DEL">DEL</option>
                    <option value="BOM">BOM</option>
                    <option value="DXB">DXB</option>
                    <option value="BLR">BLR</option>
                    <option value="HYD">HYD</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold uppercase mb-1">Availability</label>
                  <input
                    type="text"
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold uppercase mb-1">Employee Name</label>
                <input
                  type="text"
                  required
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-100"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold uppercase mb-1">Designation</label>
                <input
                  type="text"
                  required
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-100"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold uppercase mb-1">Phone Number</label>
                  <input
                    type="text"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+91-11-6123-4599"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold uppercase mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="officer@airport.aero"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-100"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-semibold uppercase mb-1">Desk Location</label>
                <input
                  type="text"
                  value={deskLocation}
                  onChange={(e) => setDeskLocation(e.target.value)}
                  placeholder="Terminal 3, Arrival Counter 2"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-100"
                />
              </div>
              <label className="flex items-center gap-2 text-slate-300 pt-1">
                <input
                  type="checkbox"
                  checked={isPrimary}
                  onChange={(e) => setIsPrimary(e.target.checked)}
                />
                <span>Mark as Primary Escalation Desk</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold"
                >
                  Save Officer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
