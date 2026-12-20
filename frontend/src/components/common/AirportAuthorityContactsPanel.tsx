import React, { useEffect, useState } from 'react';
import { authorityApi } from '../../services/api';
import { AirportAuthorityContact, AuthorityInquiry } from '../../types';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldAlert,
  Copy,
  Check,
  Send,
  X,
  CheckCircle2,
  Building2,
  Search,
} from 'lucide-react';

interface AirportAuthorityContactsPanelProps {
  baggageId?: string;
  initialAirportCode?: string;
  title?: string;
  subtitle?: string;
  onInquirySubmitted?: (inquiry: AuthorityInquiry) => void;
}

export const AirportAuthorityContactsPanel: React.FC<AirportAuthorityContactsPanelProps> = ({
  baggageId,
  initialAirportCode,
  title = 'Airport Authority Direct Contact Desk',
  subtitle = 'Reach airport baggage duty officers directly by phone, email, or escalation message if your bag has not arrived.',
  onInquirySubmitted,
}) => {
  const [contacts, setContacts] = useState<AirportAuthorityContact[]>([]);
  const [selectedAirport, setSelectedAirport] = useState<string>(
    initialAirportCode || (baggageId ? 'ROUTE' : 'ALL')
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Escalation modal state
  const [activeContact, setActiveContact] = useState<AirportAuthorityContact | null>(null);
  const [bagRef, setBagRef] = useState(baggageId || '');
  const [passengerPhone, setPassengerPhone] = useState('');
  const [preferredChannel, setPreferredChannel] = useState<'PHONE' | 'EMAIL' | 'BOTH'>('BOTH');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<AuthorityInquiry | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (initialAirportCode) {
      setSelectedAirport(initialAirportCode);
    }
  }, [initialAirportCode]);

  useEffect(() => {
    if (baggageId) {
      setBagRef(baggageId);
    }
  }, [baggageId]);

  useEffect(() => {
    const loadContacts = async () => {
      setLoading(true);
      try {
        if (selectedAirport === 'ROUTE' && baggageId) {
          const res = await authorityApi.getContactsByBaggage(baggageId);
          setContacts(res.data);
        } else {
          const code = selectedAirport === 'ALL' || selectedAirport === 'ROUTE' ? undefined : selectedAirport;
          const res = await authorityApi.getContacts(code);
          setContacts(res.data);
        }
      } catch (err) {
        console.error('Failed to fetch airport authority contacts', err);
      } finally {
        setLoading(false);
      }
    };
    loadContacts();
  }, [selectedAirport, baggageId]);

  const handleCopy = (value: string, key: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const openEscalateModal = (contact: AirportAuthorityContact) => {
    setActiveContact(contact);
    setSubmittedTicket(null);
    setSubmitError(null);
    setMessage(
      bagRef
        ? `Urgent: Baggage ${bagRef} has not arrived at ${contact.airportCode}. Please assist with tracing and recovery.`
        : `Urgent baggage assistance requested at ${contact.airportCode}.`
    );
  };

  const handleSubmitEscalation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeContact) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await authorityApi.submitInquiry({
        contactId: activeContact.id,
        baggageId: bagRef.trim() || undefined,
        passengerPhone: passengerPhone.trim() || undefined,
        preferredChannel,
        message,
      });
      setSubmittedTicket(res.data);
      if (onInquirySubmitted) {
        onInquirySubmitted(res.data);
      }
    } catch (err: any) {
      setSubmitError(err.response?.data?.message || 'Failed to send escalation to airport authority.');
    } finally {
      setSubmitting(false);
    }
  };

  const airportTabs = [
    ...(baggageId ? [{ code: 'ROUTE', label: 'Bag Route Airports' }] : []),
    { code: 'ALL', label: 'All Airports' },
    { code: 'DEL', label: 'DEL (Delhi)' },
    { code: 'BOM', label: 'BOM (Mumbai)' },
    { code: 'DXB', label: 'DXB (Dubai)' },
    { code: 'BLR', label: 'BLR (Bengaluru)' },
    { code: 'HYD', label: 'HYD (Hyderabad)' },
  ];

  const filteredContacts = contacts.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.employeeName.toLowerCase().includes(q) ||
      c.designation.toLowerCase().includes(q) ||
      c.department.toLowerCase().includes(q) ||
      c.airportCode.toLowerCase().includes(q) ||
      c.airportName.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.phoneNumber.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <span>{title}</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search officer, airport, phone..."
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Airport Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {airportTabs.map((tab) => (
          <button
            key={tab.code}
            type="button"
            onClick={() => setSelectedAirport(tab.code)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              selectedAirport === tab.code
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-sm shadow-cyan-500/10'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Contact Cards */}
      {loading ? (
        <div className="py-8 text-center text-xs text-slate-400">Loading airport authority officers...</div>
      ) : filteredContacts.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
          No airport authority contacts found for this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredContacts.map((contact) => {
            const mailSubject = encodeURIComponent(
              `Missing Baggage Assistance${bagRef ? ` - ${bagRef}` : ''} (${contact.airportCode})`
            );
            const mailBody = encodeURIComponent(
              `Hello ${contact.employeeName},\n\nI need urgent assistance locating my baggage${
                bagRef ? ` (${bagRef})` : ''
              } at ${contact.airportName} (${contact.airportCode}).\n\nThank you.`
            );

            return (
              <div
                key={contact.id}
                className="bg-slate-950/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 space-y-3 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[11px] font-mono font-bold">
                        {contact.airportCode}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-slate-500" />
                        {contact.city}, {contact.country}
                      </span>
                      {contact.isPrimary && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold uppercase">
                          Primary Desk
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-white mt-2">{contact.employeeName}</h4>
                    <p className="text-xs text-cyan-400 font-semibold">{contact.designation}</p>
                    <p className="text-[11px] text-slate-400">{contact.department}</p>
                  </div>
                </div>

                {/* Desk & Hours */}
                <div className="space-y-1 text-[11px] text-slate-400 border-t border-slate-800/80 pt-2.5">
                  {contact.deskLocation && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>{contact.deskLocation}</span>
                    </div>
                  )}
                  {contact.availability && (
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Duty Hours: <strong className="text-slate-200">{contact.availability}</strong></span>
                    </div>
                  )}
                </div>

                {/* Direct Phone & Email */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800">
                    <a
                      href={`tel:${contact.phoneNumber}`}
                      className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400 hover:text-emerald-300"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span>{contact.phoneNumber}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(contact.phoneNumber, `phone-${contact.id}`)}
                      className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
                      title="Copy phone number"
                    >
                      {copiedKey === `phone-${contact.id}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800">
                    <a
                      href={`mailto:${contact.email}?subject=${mailSubject}&body=${mailBody}`}
                      className="flex items-center gap-2 text-xs text-cyan-400 hover:text-cyan-300 truncate"
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{contact.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(contact.email, `email-${contact.id}`)}
                      className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 shrink-0"
                      title="Copy email"
                    >
                      {copiedKey === `email-${contact.id}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 pt-1">
                  <a
                    href={`tel:${contact.phoneNumber}`}
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold text-center transition-all"
                  >
                    Call Officer
                  </a>
                  <button
                    type="button"
                    onClick={() => openEscalateModal(contact)}
                    className="flex-1 py-2 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Direct Escalate</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Direct Escalation Modal */}
      {activeContact && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Send className="w-4 h-4 text-amber-400" />
                  <span>Direct Airport Authority Escalation</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  To: <strong className="text-cyan-400">{activeContact.employeeName}</strong> ({activeContact.airportCode} — {activeContact.designation})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveContact(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submittedTicket ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Authority Escalation Dispatched!</span>
                  </div>
                  <p className="text-xs text-slate-200">
                    Reference Ticket: <strong className="font-mono text-cyan-400">{submittedTicket.ticketNumber}</strong>
                  </p>
                  <p className="text-xs text-slate-400">
                    Assigned Officer: {submittedTicket.contactEmployeeName} ({submittedTicket.contactPhoneNumber} / {submittedTicket.contactEmail})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveContact(null)}
                  className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitEscalation} className="space-y-3.5">
                {submitError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                    {submitError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                      Baggage ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={bagRef}
                      onChange={(e) => setBagRef(e.target.value)}
                      placeholder="AT-BAG-2026-PRERNA01"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                      Your Callback Phone
                    </label>
                    <input
                      type="text"
                      value={passengerPhone}
                      onChange={(e) => setPassengerPhone(e.target.value)}
                      placeholder="+91-98XXXXXXXX"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                    Preferred Response Channel
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['PHONE', 'EMAIL', 'BOTH'] as const).map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setPreferredChannel(ch)}
                        className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                          preferredChannel === ch
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                            : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                    Message to Authority Officer
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={3}
                    required
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveContact(null)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-300 text-xs font-semibold hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
                  >
                    {submitting ? 'Dispatching...' : 'Send Escalation'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
