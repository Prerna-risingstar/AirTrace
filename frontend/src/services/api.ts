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

export const authApi = {
  login: (data: any) => api.post<JwtResponse>('/auth/login', data),
  register: (data: any) => api.post('/auth/register', data),
  getCurrentUser: () => api.get<User>('/auth/me'),
};

export const baggageApi = {
  register: (data: any) => api.post<Baggage>('/baggage', data),
  getById: (id: string) => api.get<Baggage>(`/baggage/${id}`),
  verifyJourney: (id: string) => api.get(`/baggage/${id}/verify`),
  getMyBaggage: () => api.get<Baggage[]>('/baggage/my'),
  getAllFiltered: (params?: any) => api.get<Baggage[]>('/baggage', { params }),
  reportMissing: (params: { baggageId: string; lastKnownLocation?: string; description?: string }) =>
    api.post<Baggage>('/baggage/report-missing', null, { params }),
};

export const scanApi = {
  processScan: (data: ScanRequest) => api.post<ScanResponse>('/scans', data),
  getEvents: (baggageId: string) => api.get(`/scans/${baggageId}`),
};

export const anomalyApi = {
  getAnomalies: (status?: string) => api.get<Anomaly[]>('/anomalies', { params: { status } }),
  acknowledge: (id: number) => api.put<Anomaly>(`/anomalies/${id}/acknowledge`),
  investigate: (id: number, notes?: string) => api.put<Anomaly>(`/anomalies/${id}/investigate`, null, { params: { notes } }),
  resolve: (id: number, notes?: string) => api.put<Anomaly>(`/anomalies/${id}/resolve`, null, { params: { notes } }),
  markFalsePositive: (id: number, notes?: string) => api.put<Anomaly>(`/anomalies/${id}/false-positive`, null, { params: { notes } }),
};

export const incidentApi = {
  getIncidents: (status?: string) => api.get<Incident[]>('/incidents', { params: { status } }),
  assign: (id: number, assigneeUsername: string) => api.post<Incident>(`/incidents/${id}/assign`, null, { params: { assigneeUsername } }),
  resolve: (id: number, notes?: string) => api.put<Incident>(`/incidents/${id}/resolve`, null, { params: { notes } }),
};

export const simulationApi = {
  getScenarios: () => api.get<string[]>('/simulation/scenarios'),
  runScenario: (scenario: string, baggageId?: string) =>
    api.post('/simulation/run', null, { params: { scenario, baggageId } }),
  runWhatIf: (checkpointName: string, durationMinutes: number) =>
    api.post('/simulation/what-if', null, { params: { checkpointName, durationMinutes } }),
};

export const analyticsApi = {
  getOverview: () => api.get<AnalyticsOverview>('/analytics/overview'),
  getCheckpoints: () => api.get<CheckpointUtilization[]>('/analytics/checkpoints'),
};

export const auditApi = {
  getAuditLogs: () => api.get<AuditLog[]>('/audit-logs'),
};

export const authorityApi = {
  getContacts: (airportCode?: string) =>
    api.get<AirportAuthorityContact[]>('/airport-authorities', {
      params: airportCode ? { airportCode } : undefined,
    }),
  getContactsByBaggage: (baggageId: string) =>
    api.get<AirportAuthorityContact[]>(`/airport-authorities/by-baggage/${baggageId}`),
  createContact: (data: Omit<AirportAuthorityContact, 'id' | 'airportName' | 'city' | 'country'>) =>
    api.post<AirportAuthorityContact>('/airport-authorities', data),
  deleteContact: (id: number) => api.delete(`/airport-authorities/${id}`),
  submitInquiry: (data: AuthorityContactRequest) =>
    api.post<AuthorityInquiry>('/airport-authorities/contact', data),
  getInquiries: () => api.get<AuthorityInquiry[]>('/airport-authorities/inquiries'),
  updateInquiryStatus: (id: number, status: string) =>
    api.put<AuthorityInquiry>(`/airport-authorities/inquiries/${id}/status`, null, { params: { status } }),
};

export default api;
