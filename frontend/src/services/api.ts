import axios from 'axios';
import {
  JwtResponse,
  User,
  Baggage,
  ScanRequest,
  ScanResponse,
  Anomaly,
  Incident,
  AnalyticsOverview,
  CheckpointUtilization,
  AuditLog,
  AirportAuthorityContact,
  AuthorityContactRequest,
  AuthorityInquiry
} from '../types';
import { demoApi, isDemoModeActive } from './demoFallback';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('airtrace_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const withFallback = <T,>(liveCall: () => Promise<{ data: T }>, demoCall: () => Promise<{ data: T }>) =>
  isDemoModeActive() ? demoCall() : liveCall();

export const authApi = {
  login: (data: any) =>
    withFallback<JwtResponse>(() => api.post<JwtResponse>('/auth/login', data), () => demoApi.auth.login(data)),
  register: (data: any) =>
    withFallback(() => api.post('/auth/register', data), () => demoApi.auth.register(data)),
  getCurrentUser: () =>
    withFallback<User>(() => api.get<User>('/auth/me'), () => demoApi.auth.getCurrentUser()),
};

export const baggageApi = {
  register: (data: any) =>
    withFallback<Baggage>(() => api.post<Baggage>('/baggage', data), () => demoApi.baggage.register(data)),
  getById: (id: string) =>
    withFallback<Baggage>(() => api.get<Baggage>(`/baggage/${id}`), () => demoApi.baggage.getById(id)),
  verifyJourney: (id: string) =>
    withFallback(() => api.get(`/baggage/${id}/verify`), () => demoApi.baggage.verifyJourney(id)),
  getMyBaggage: () =>
    withFallback<Baggage[]>(() => api.get<Baggage[]>('/baggage/my'), () => demoApi.baggage.getMyBaggage()),
  getAllFiltered: (params?: any) =>
    withFallback<Baggage[]>(() => api.get<Baggage[]>('/baggage', { params }), () => demoApi.baggage.getAllFiltered(params)),
  reportMissing: (params: { baggageId: string; lastKnownLocation?: string; description?: string }) =>
    withFallback<Baggage>(
      () => api.post<Baggage>('/baggage/report-missing', null, { params }),
      () => demoApi.baggage.reportMissing(params)
    ),
};

export const scanApi = {
  processScan: (data: ScanRequest) =>
    withFallback<ScanResponse>(() => api.post<ScanResponse>('/scans', data), () => demoApi.scan.processScan(data)),
  getEvents: (baggageId: string) =>
    withFallback(() => api.get(`/scans/${baggageId}`), () => demoApi.scan.getEvents(baggageId)),
};

export const anomalyApi = {
  getAnomalies: (status?: string) =>
    withFallback<Anomaly[]>(() => api.get<Anomaly[]>('/anomalies', { params: { status } }), () => demoApi.anomaly.getAnomalies(status)),
  acknowledge: (id: number) =>
    withFallback<Anomaly>(() => api.put<Anomaly>(`/anomalies/${id}/acknowledge`), () => demoApi.anomaly.updateStatus(id, 'ACKNOWLEDGED')),
  investigate: (id: number, notes?: string) =>
    withFallback<Anomaly>(() => api.put<Anomaly>(`/anomalies/${id}/investigate`, null, { params: { notes } }), () => demoApi.anomaly.updateStatus(id, 'INVESTIGATING', notes)),
  resolve: (id: number, notes?: string) =>
    withFallback<Anomaly>(() => api.put<Anomaly>(`/anomalies/${id}/resolve`, null, { params: { notes } }), () => demoApi.anomaly.updateStatus(id, 'RESOLVED', notes)),
  markFalsePositive: (id: number, notes?: string) =>
    withFallback<Anomaly>(() => api.put<Anomaly>(`/anomalies/${id}/false-positive`, null, { params: { notes } }), () => demoApi.anomaly.updateStatus(id, 'FALSE_POSITIVE', notes)),
};

export const incidentApi = {
  getIncidents: (status?: string) =>
    withFallback<Incident[]>(() => api.get<Incident[]>('/incidents', { params: { status } }), () => demoApi.incident.getIncidents(status)),
  assign: (id: number, assigneeUsername: string) =>
    withFallback<Incident>(() => api.post<Incident>(`/incidents/${id}/assign`, null, { params: { assigneeUsername } }), () => demoApi.incident.assign(id, assigneeUsername)),
  resolve: (id: number, notes?: string) =>
    withFallback<Incident>(() => api.put<Incident>(`/incidents/${id}/resolve`, null, { params: { notes } }), () => demoApi.incident.resolve(id, notes)),
};

export const simulationApi = {
  getScenarios: () =>
    withFallback<string[]>(() => api.get<string[]>('/simulation/scenarios'), () => demoApi.simulation.getScenarios()),
  runScenario: (scenario: string, baggageId?: string) =>
    withFallback(() => api.post('/simulation/run', null, { params: { scenario, baggageId } }), () => demoApi.simulation.runScenario(scenario, baggageId)),
  runWhatIf: (checkpointName: string, durationMinutes: number) =>
    withFallback(() => api.post('/simulation/what-if', null, { params: { checkpointName, durationMinutes } }), () => demoApi.simulation.runWhatIf(checkpointName, durationMinutes)),
};

export const analyticsApi = {
  getOverview: () =>
    withFallback<AnalyticsOverview>(() => api.get<AnalyticsOverview>('/analytics/overview'), () => demoApi.analytics.getOverview()),
  getCheckpoints: () =>
    withFallback<CheckpointUtilization[]>(() => api.get<CheckpointUtilization[]>('/analytics/checkpoints'), () => demoApi.analytics.getCheckpoints()),
};

export const auditApi = {
  getAuditLogs: () =>
    withFallback<AuditLog[]>(() => api.get<AuditLog[]>('/audit-logs'), () => demoApi.audit.getAuditLogs()),
};

export const authorityApi = {
  getContacts: (airportCode?: string) =>
    withFallback<AirportAuthorityContact[]>(
      () => api.get<AirportAuthorityContact[]>('/airport-authorities', { params: airportCode ? { airportCode } : undefined }),
      () => demoApi.authority.getContacts(airportCode)
    ),
  getContactsByBaggage: (baggageId: string) =>
    withFallback<AirportAuthorityContact[]>(
      () => api.get<AirportAuthorityContact[]>(`/airport-authorities/by-baggage/${baggageId}`),
      () => demoApi.authority.getContactsByBaggage(baggageId)
    ),
  createContact: (data: Omit<AirportAuthorityContact, 'id' | 'airportName' | 'city' | 'country'>) =>
    withFallback<AirportAuthorityContact>(
      () => api.post<AirportAuthorityContact>('/airport-authorities', data),
      () => demoApi.authority.createContact(data)
    ),
  deleteContact: (id: number) =>
    withFallback(() => api.delete(`/airport-authorities/${id}`), () => demoApi.authority.deleteContact(id)),
  submitInquiry: (data: AuthorityContactRequest) =>
    withFallback<AuthorityInquiry>(
      () => api.post<AuthorityInquiry>('/airport-authorities/contact', data),
      () => demoApi.authority.submitInquiry(data)
    ),
  getInquiries: () =>
    withFallback<AuthorityInquiry[]>(() => api.get<AuthorityInquiry[]>('/airport-authorities/inquiries'), () => demoApi.authority.getInquiries()),
  updateInquiryStatus: (id: number, status: string) =>
    withFallback<AuthorityInquiry>(
      () => api.put<AuthorityInquiry>(`/airport-authorities/inquiries/${id}/status`, null, { params: { status } }),
      () => demoApi.authority.updateInquiryStatus(id, status)
    ),
};

export default api;
