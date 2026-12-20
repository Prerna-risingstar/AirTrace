export type Role = 'ROLE_PASSENGER' | 'ROLE_STAFF' | 'ROLE_OPERATIONS_MANAGER' | 'ROLE_ADMIN';

export type BaggageStatus =
  | 'CREATED'
  | 'CHECKED_IN'
  | 'SECURITY_SCREENING'
  | 'SORTED'
  | 'LOADED'
  | 'IN_TRANSIT'
  | 'ARRIVED'
  | 'UNLOADED'
  | 'READY_FOR_CLAIM'
  | 'CLAIMED'
  | 'MISSING'
  | 'DELAYED';

export type EventType =
  | 'BAG_CHECKED_IN'
  | 'SECURITY_SCANNED'
  | 'SORTED'
  | 'LOADED'
  | 'DEPARTED'
  | 'ARRIVED'
  | 'UNLOADED'
  | 'CLAIMED';

export type AnomalyType =
  | 'WRONG_AIRPORT'
  | 'WRONG_FLIGHT'
  | 'MISSING_CHECKPOINT'
  | 'DUPLICATE_SCAN'
  | 'INVALID_STATE_TRANSITION'
  | 'ACTIVITY_GAP'
  | 'BAG_DELAY'
  | 'MISSED_CONNECTION_RISK'
  | 'FLIGHT_CANCELLATION_IMPACT'
  | 'CHECKPOINT_OVERLOAD'
  | 'ROUTE_DEVIATION'
  | 'BAGGAGE_STUCK';

export type AnomalyStatus = 'OPEN' | 'ACKNOWLEDGED' | 'INVESTIGATING' | 'RESOLVED' | 'FALSE_POSITIVE';
export type IncidentStatus = 'OPEN' | 'ACKNOWLEDGED' | 'INVESTIGATING' | 'RESOLVED' | 'FALSE_POSITIVE';
export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: Role;
  enabled?: boolean;
  createdAt?: string;
}

export interface JwtResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: Role;
}

export interface Baggage {
  id: number;
  baggageId: string;
  passengerId?: number;
  passengerName?: string;
  pnr: string;
  type: string;
  weight: number;
  priorityScore: number;
  priorityLevel: SeverityLevel;
  sourceAirportCode: string;
  destinationAirportCode: string;
  currentAirportCode?: string;
  currentCheckpointName?: string;
  currentFlightNumber?: string;
  status: BaggageStatus;
  riskScore: number;
  riskSeverity: SeverityLevel;
  expectedRoute: string[];
  riskReasons: string[];
  claimBelt?: string;
  conditionNotes?: string;
  conditionPhotoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BaggageEvent {
  id: number;
  eventId: string;
  baggageId: string;
  eventType: EventType;
  timestamp: string;
  deviceId?: string;
  metadata?: string;
}

export interface Anomaly {
  id: number;
  anomalyId: string;
  baggage?: Baggage;
  type: AnomalyType;
  description: string;
  expectedValue?: string;
  actualValue?: string;
  riskScore: number;
  severity: SeverityLevel;
  status: AnomalyStatus;
  detectedAt: string;
  resolvedAt?: string;
  resolvedByUsername?: string;
  investigationNotes?: string;
}

export interface Incident {
  id: number;
  incidentId: string;
  anomaly: Anomaly;
  title: string;
  severity: SeverityLevel;
  assignedToUsername?: string;
  status: IncidentStatus;
  createdAt: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  notes?: string;
}

export interface ScanRequest {
  baggageId: string;
  airportCode: string;
  terminalCode?: string;
  checkpointId?: number;
  checkpointName?: string;
  flightNumber?: string;
  eventType: EventType;
  deviceId?: string;
  metadata?: string;
}

export interface ScanResponse {
  eventId: string;
  baggageId: string;
  newStatus: BaggageStatus;
  accepted: boolean;
  message: string;
  anomalyDetected: boolean;
  anomalyType?: string;
  anomalyDescription?: string;
  riskScore: number;
  riskSeverity: SeverityLevel;
  riskReasons: string[];
}

export interface AnalyticsOverview {
  totalBaggageProcessed: number;
  bagsInTransit: number;
  delayedBags: number;
  activeAnomalies: number;
  criticalIncidents: number;
  averageProcessingTimeMinutes: number;
  currentBottleneckCheckpoint: string;
  bottleneckUtilization: number;
  operationalRecommendations: string[];
}

export interface CheckpointUtilization {
  checkpointName: string;
  airportCode: string;
  capacity: number;
  currentLoad: number;
  utilizationPercentage: number;
  status: string;
  isBottleneck: boolean;
}

export interface AuditLog {
  id: number;
  username: string;
  userRole: string;
  action: string;
  entityName: string;
  entityId: string;
  timestamp: string;
  previousValue?: string;
  newValue?: string;
  clientIp?: string;
  hashChain: string;
}

export interface AirportAuthorityContact {
  id: number;
  airportCode: string;
  airportName: string;
  city: string;
  country: string;
  employeeName: string;
  designation: string;
  department: string;
  phoneNumber: string;
  email: string;
  deskLocation?: string;
  availability?: string;
  isPrimary: boolean;
}

export interface AuthorityContactRequest {
  contactId: number;
  baggageId?: string;
  passengerPhone?: string;
  preferredChannel: 'PHONE' | 'EMAIL' | 'BOTH';
  message: string;
}

export interface AuthorityInquiryReply {
  id: number;
  senderUsername: string;
  senderRole: string;
  message: string;
  createdAt: string;
}

export interface AuthorityInquiry {
  id: number;
  ticketNumber: string;
  baggageId?: string;
  airportCode: string;
  contactId: number;
  contactEmployeeName: string;
  contactDesignation: string;
  contactPhoneNumber: string;
  contactEmail: string;
  passengerUsername: string;
  passengerEmail?: string;
  passengerPhone?: string;
  preferredChannel: string;
  message: string;
  status: string;
  createdAt: string;
  replies?: AuthorityInquiryReply[];
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  baggageId?: string;
}

export interface CompensationClaim {
  id: number;
  claimNumber: string;
  baggageId: string;
  passengerUsername: string;
  category: 'ESSENTIALS' | 'CLOTHING' | 'TRANSPORT' | 'DAMAGE' | string;
  amount: number;
  currency: string;
  description: string;
  status: 'SUBMITTED' | 'APPROVED' | 'PAID' | 'REJECTED' | string;
  reviewerNotes?: string;
  createdAt: string;
}

export interface AuditVerifyResult {
  valid: boolean;
  totalEntries: number;
  brokenAtId: number;
  summary: string;
}

export interface FlightDelayResult {
  flightNumber: string;
  delayMinutes: number;
  impactedBagsCount: number;
  missedConnectionCount: number;
  impactedBagIds: string[];
  alertAirportCode: string;
  recommendation: string;
}
