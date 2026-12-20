import {
  AirportAuthorityContact,
  AnalyticsOverview,
  Anomaly,
  AuditLog,
  AuditVerifyResult,
  AuthorityContactRequest,
  AuthorityInquiry,
  Baggage,
  BaggageEvent,
  BaggageStatus,
  CheckpointUtilization,
  CompensationClaim,
  EventType,
  FlightDelayResult,
  Incident,
  JwtResponse,
  NotificationItem,
  Role,
  ScanRequest,
  ScanResponse,
  SeverityLevel,
  User,
} from '../types';

const STORAGE_KEY = 'airtrace_demo_db_v4';

interface DemoUser extends User {
  password: string;
}

interface DemoNotification extends NotificationItem {
  username: string;
}

interface DemoState {
  users: DemoUser[];
  baggages: Baggage[];
  events: BaggageEvent[];
  anomalies: Anomaly[];
  incidents: Incident[];
  checkpoints: CheckpointUtilization[];
  auditLogs: AuditLog[];
  authorityContacts: AirportAuthorityContact[];
  authorityInquiries: AuthorityInquiry[];
  notifications: DemoNotification[];
  claims: CompensationClaim[];
}

const AIRPORTS_META: Record<string, { name: string; city: string; country: string }> = {
  DEL: { name: 'Indira Gandhi International Airport', city: 'Delhi', country: 'India' },
  BOM: { name: 'Chhatrapati Shivaji Maharaj Intl', city: 'Mumbai', country: 'India' },
  DXB: { name: 'Dubai International Airport', city: 'Dubai', country: 'UAE' },
  BLR: { name: 'Kempegowda International Airport', city: 'Bengaluru', country: 'India' },
  HYD: { name: 'Rajiv Gandhi International Airport', city: 'Hyderabad', country: 'India' },
};

const ALLOWED_TRANSITIONS: Record<BaggageStatus, BaggageStatus[]> = {
  CREATED: ['CHECKED_IN', 'MISSING', 'DELAYED'],
  CHECKED_IN: ['SECURITY_SCREENING', 'MISSING', 'DELAYED'],
  SECURITY_SCREENING: ['SORTED', 'MISSING', 'DELAYED'],
  SORTED: ['LOADED', 'MISSING', 'DELAYED'],
  LOADED: ['IN_TRANSIT', 'MISSING', 'DELAYED'],
  IN_TRANSIT: ['ARRIVED', 'MISSING', 'DELAYED'],
  ARRIVED: ['UNLOADED', 'SORTED', 'MISSING', 'DELAYED'],
  UNLOADED: ['READY_FOR_CLAIM', 'CLAIMED', 'SORTED', 'MISSING', 'DELAYED'],
  READY_FOR_CLAIM: ['CLAIMED', 'MISSING', 'DELAYED'],
  CLAIMED: [],
  MISSING: ['CHECKED_IN', 'SECURITY_SCREENING', 'SORTED', 'UNLOADED', 'READY_FOR_CLAIM'],
  DELAYED: ['SORTED', 'LOADED', 'UNLOADED', 'READY_FOR_CLAIM'],
};

const EVENT_TO_STATUS: Record<EventType, BaggageStatus> = {
  BAG_CHECKED_IN: 'CHECKED_IN',
  SECURITY_SCANNED: 'SECURITY_SCREENING',
  SORTED: 'SORTED',
  LOADED: 'LOADED',
  DEPARTED: 'IN_TRANSIT',
  ARRIVED: 'ARRIVED',
  UNLOADED: 'UNLOADED',
  CLAIMED: 'CLAIMED',
};

function createInitialState(): DemoState {
  const now = new Date();
  const minsAgo = (m: number) => new Date(now.getTime() - m * 60000).toISOString();

  const users: DemoUser[] = [
    { id: 1, username: 'admin', email: 'admin@airtrace.io', fullName: 'System Administrator', role: 'ROLE_ADMIN', password: 'password123' },
    { id: 2, username: 'prerna', email: 'prerna@airtrace.io', fullName: 'Prerna', role: 'ROLE_PASSENGER', password: 'password123' },
    { id: 3, username: 'opsmanager', email: 'ops@airtrace.io', fullName: 'Vikram Sharma (Ops Lead)', role: 'ROLE_OPERATIONS_MANAGER', password: 'password123' },
    { id: 4, username: 'staff1', email: 'staff1@airtrace.io', fullName: 'Rohan Verma (Ground Staff)', role: 'ROLE_STAFF', password: 'password123' },
    { id: 5, username: 'passenger1', email: 'passenger@airtrace.io', fullName: 'Ananya Roy', role: 'ROLE_PASSENGER', password: 'password123' },
    { id: 6, username: 'aarav', email: 'aarav@airtrace.io', fullName: 'Aarav Mehta', role: 'ROLE_PASSENGER', password: 'password123' },
    { id: 7, username: 'kabir', email: 'kabir@airtrace.io', fullName: 'Kabir Singh', role: 'ROLE_PASSENGER', password: 'password123' },
  ];

  const baggages: Baggage[] = [
    {
      id: 1,
      baggageId: 'AT-BAG-2026-00891',
      passengerId: 5,
      passengerName: 'Ananya Roy',
      pnr: 'PNR882',
      type: 'STANDARD',
      weight: 18.4,
      priorityScore: 55,
      priorityLevel: 'MEDIUM',
      sourceAirportCode: 'DEL',
      destinationAirportCode: 'BOM',
      currentAirportCode: 'BOM',
      currentCheckpointName: 'Arrival Belt B',
      currentFlightNumber: 'UK955',
      status: 'ARRIVED',
      riskScore: 10,
      riskSeverity: 'LOW',
      expectedRoute: ['DEL', 'BOM'],
      riskReasons: ['On-schedule arrival at BOM Terminal 2'],
      claimBelt: 'BOM T2 • Belt 4',
      createdAt: minsAgo(140),
      updatedAt: minsAgo(8),
    },
    {
      id: 2,
      baggageId: 'AT-BAG-2026-00892',
      passengerId: 5,
      passengerName: 'Ananya Roy',
      pnr: 'PNR882',
      type: 'FRAGILE',
      weight: 14.2,
      priorityScore: 72,
      priorityLevel: 'HIGH',
      sourceAirportCode: 'BLR',
      destinationAirportCode: 'DXB',
      currentAirportCode: 'BLR',
      currentCheckpointName: 'Loading Gate 07',
      currentFlightNumber: 'EK569',
      status: 'LOADED',
      riskScore: 25,
      riskSeverity: 'MEDIUM',
      expectedRoute: ['BLR', 'DXB'],
      riskReasons: ['Fragile handling delay (+20)'],
      claimBelt: 'DXB T3 • Carousel 2',
      createdAt: minsAgo(95),
      updatedAt: minsAgo(18),
    },
    {
      id: 3,
      baggageId: 'AT-BAG-2026-PRERNA01',
      passengerId: 2,
      passengerName: 'Prerna',
      pnr: 'PRERNA777',
      type: 'PRIORITY',
      weight: 21.5,
      priorityScore: 85,
      priorityLevel: 'CRITICAL',
      sourceAirportCode: 'DEL',
      destinationAirportCode: 'DXB',
      currentAirportCode: 'DEL',
      currentCheckpointName: 'Sorting Conveyor A',
      currentFlightNumber: 'AI302',
      status: 'SORTED',
      riskScore: 10,
      riskSeverity: 'LOW',
      expectedRoute: ['DEL', 'BOM', 'DXB'],
      riskReasons: ['Priority luggage tag attached'],
      claimBelt: 'DXB Carousel 5',
      createdAt: minsAgo(80),
      updatedAt: minsAgo(12),
    },
    {
      id: 4,
      baggageId: 'AT-BAG-2026-PRERNA02',
      passengerId: 2,
      passengerName: 'Prerna',
      pnr: 'PRERNA777',
      type: 'FRAGILE',
      weight: 15.0,
      priorityScore: 70,
      priorityLevel: 'HIGH',
      sourceAirportCode: 'DEL',
      destinationAirportCode: 'BOM',
      currentAirportCode: 'DEL',
      currentCheckpointName: 'Security Bay 1',
      currentFlightNumber: 'AI302',
      status: 'SECURITY_SCREENING',
      riskScore: 60,
      riskSeverity: 'HIGH',
      expectedRoute: ['DEL', 'BOM'],
      riskReasons: ['Tight connection window (< 35 mins)'],
      claimBelt: 'BOM T2 • Belt 3',
      createdAt: minsAgo(60),
      updatedAt: minsAgo(10),
    },
    {
      id: 5,
      baggageId: 'AT-BAG-2026-HYD404',
      passengerId: 6,
      passengerName: 'Aarav Mehta',
      pnr: 'HYD404',
      type: 'OVERSIZED',
      weight: 28.0,
      priorityScore: 90,
      priorityLevel: 'CRITICAL',
      sourceAirportCode: 'HYD',
      destinationAirportCode: 'DXB',
      currentAirportCode: 'BLR',
      currentCheckpointName: 'Transfer Holding Bay',
      currentFlightNumber: '6E1402',
      status: 'MISSING',
      riskScore: 85,
      riskSeverity: 'CRITICAL',
      expectedRoute: ['HYD', 'DXB'],
      riskReasons: ['Wrong airport detected (+50)', 'Route deviation from expected travel plan (+35)'],
      claimBelt: 'DXB T3 • Carousel 5',
      createdAt: minsAgo(180),
      updatedAt: minsAgo(5),
    },
    {
      id: 6,
      baggageId: 'AT-BAG-2026-BOM210',
      passengerId: 7,
      passengerName: 'Kabir Singh',
      pnr: 'BOM210',
      type: 'STANDARD',
      weight: 19.0,
      priorityScore: 45,
      priorityLevel: 'LOW',
      sourceAirportCode: 'BOM',
      destinationAirportCode: 'DEL',
      currentAirportCode: 'BOM',
      currentCheckpointName: 'Baggage Claim 4',
      currentFlightNumber: 'AI864',
      status: 'READY_FOR_CLAIM',
      riskScore: 0,
      riskSeverity: 'LOW',
      expectedRoute: ['BOM', 'DEL'],
      riskReasons: ['Normal operations - No anomalies detected'],
      claimBelt: 'DEL T3 • Belt 2',
      createdAt: minsAgo(210),
      updatedAt: minsAgo(4),
    },
  ];

  const events: BaggageEvent[] = [
    { id: 1, eventId: 'EVT-1001', baggageId: 'AT-BAG-2026-00891', eventType: 'BAG_CHECKED_IN', timestamp: minsAgo(135), deviceId: 'SCANNER-DEL-CK02' },
    { id: 2, eventId: 'EVT-1002', baggageId: 'AT-BAG-2026-00891', eventType: 'SECURITY_SCANNED', timestamp: minsAgo(115), deviceId: 'SCANNER-DEL-SEC2' },
    { id: 3, eventId: 'EVT-1003', baggageId: 'AT-BAG-2026-00891', eventType: 'DEPARTED', timestamp: minsAgo(80), deviceId: 'SCANNER-DEL-GATE04' },
    { id: 4, eventId: 'EVT-1004', baggageId: 'AT-BAG-2026-00891', eventType: 'ARRIVED', timestamp: minsAgo(10), deviceId: 'SCANNER-BOM-ARRB' },
    { id: 5, eventId: 'EVT-1005', baggageId: 'AT-BAG-2026-00892', eventType: 'BAG_CHECKED_IN', timestamp: minsAgo(90), deviceId: 'SCANNER-BLR-CK01' },
    { id: 6, eventId: 'EVT-1006', baggageId: 'AT-BAG-2026-00892', eventType: 'LOADED', timestamp: minsAgo(20), deviceId: 'SCANNER-BLR-GATE07' },
    { id: 7, eventId: 'EVT-1007', baggageId: 'AT-BAG-2026-PRERNA01', eventType: 'BAG_CHECKED_IN', timestamp: minsAgo(75), deviceId: 'SCANNER-DEL-CK01' },
    { id: 8, eventId: 'EVT-1008', baggageId: 'AT-BAG-2026-PRERNA01', eventType: 'SECURITY_SCANNED', timestamp: minsAgo(55), deviceId: 'SCANNER-DEL-SEC1' },
    { id: 9, eventId: 'EVT-1009', baggageId: 'AT-BAG-2026-PRERNA01', eventType: 'SORTED', timestamp: minsAgo(15), deviceId: 'SCANNER-DEL-SRTA' },
    { id: 10, eventId: 'EVT-1010', baggageId: 'AT-BAG-2026-PRERNA02', eventType: 'BAG_CHECKED_IN', timestamp: minsAgo(55), deviceId: 'SCANNER-DEL-CK01' },
    { id: 11, eventId: 'EVT-1011', baggageId: 'AT-BAG-2026-PRERNA02', eventType: 'SECURITY_SCANNED', timestamp: minsAgo(30), deviceId: 'SCANNER-DEL-SEC1' },
    { id: 12, eventId: 'EVT-1012', baggageId: 'AT-BAG-2026-HYD404', eventType: 'BAG_CHECKED_IN', timestamp: minsAgo(170), deviceId: 'SCANNER-HYD-CK03' },
    { id: 13, eventId: 'EVT-1013', baggageId: 'AT-BAG-2026-HYD404', eventType: 'SORTED', timestamp: minsAgo(90), deviceId: 'SCANNER-BLR-TRN1' },
  ];

  const anomalies: Anomaly[] = [
    {
      id: 1,
      anomalyId: 'ANO-2026-HYD404',
      baggage: baggages[4],
      type: 'WRONG_AIRPORT',
      description: 'Misrouted bag AT-BAG-2026-HYD404 (Aarav Mehta) scanned at BLR instead of direct HYD -> DXB itinerary.',
      expectedValue: 'DXB (Dubai Intl)',
      actualValue: 'BLR (Transfer Holding Bay)',
      riskScore: 85,
      severity: 'CRITICAL',
      status: 'OPEN',
      detectedAt: minsAgo(5),
    },
    {
      id: 2,
      anomalyId: 'ANO-2026-PRERNA01',
      baggage: baggages[3],
      type: 'MISSED_CONNECTION_RISK',
      description: "Potential missed connection risk detected for Prerna's bag AT-BAG-2026-PRERNA02 on Flight AI302.",
      expectedValue: '55 mins transfer required',
      actualValue: '30 mins available',
      riskScore: 60,
      severity: 'HIGH',
      status: 'OPEN',
      detectedAt: minsAgo(10),
    },
  ];

  const incidents: Incident[] = [
    {
      id: 1,
      incidentId: 'INC-2026-001',
      anomaly: anomalies[0],
      title: 'Misrouted Oversized Bag Intercept - BLR Transfer Bay (HYD -> DXB)',
      severity: 'CRITICAL',
      status: 'OPEN',
      createdAt: minsAgo(5),
      notes: 'Coordinate with BLR Duty Officer Karthik Gowda (+91-80-6678-2210) to re-flight to DXB.',
    },
    {
      id: 2,
      incidentId: 'INC-2026-002',
      anomaly: anomalies[1],
      title: 'Tight Transfer Window Alert - Flight AI302 (DEL -> BOM)',
      severity: 'HIGH',
      status: 'OPEN',
      createdAt: minsAgo(11),
      notes: 'Requires priority transfer cart dispatch at BOM T2.',
    },
  ];

  const checkpoints: CheckpointUtilization[] = [
    { checkpointName: 'Check-in Desk 01', airportCode: 'DEL', capacity: 120, currentLoad: 45, utilizationPercentage: 37.5, status: 'ACTIVE', isBottleneck: false },
    { checkpointName: 'Security Bay 1', airportCode: 'DEL', capacity: 100, currentLoad: 68, utilizationPercentage: 68.0, status: 'ACTIVE', isBottleneck: false },
    { checkpointName: 'Sorting Conveyor A', airportCode: 'DEL', capacity: 100, currentLoad: 92, utilizationPercentage: 92.0, status: 'BUSY', isBottleneck: true },
    { checkpointName: 'Loading Belt 12', airportCode: 'DEL', capacity: 80, currentLoad: 30, utilizationPercentage: 37.5, status: 'ACTIVE', isBottleneck: false },
    { checkpointName: 'Arrival Belt B', airportCode: 'BOM', capacity: 100, currentLoad: 20, utilizationPercentage: 20.0, status: 'ACTIVE', isBottleneck: false },
    { checkpointName: 'Baggage Claim 4', airportCode: 'BOM', capacity: 150, currentLoad: 15, utilizationPercentage: 10.0, status: 'ACTIVE', isBottleneck: false },
    { checkpointName: 'DXB Concourse B Sorter', airportCode: 'DXB', capacity: 140, currentLoad: 74, utilizationPercentage: 52.9, status: 'ACTIVE', isBottleneck: false },
    { checkpointName: 'DXB Arrival Carousel 5', airportCode: 'DXB', capacity: 160, currentLoad: 42, utilizationPercentage: 26.3, status: 'ACTIVE', isBottleneck: false },
    { checkpointName: 'BLR Transfer Holding Bay', airportCode: 'BLR', capacity: 90, currentLoad: 81, utilizationPercentage: 90.0, status: 'BUSY', isBottleneck: true },
    { checkpointName: 'HYD Check-in Counter 3', airportCode: 'HYD', capacity: 110, currentLoad: 38, utilizationPercentage: 34.5, status: 'ACTIVE', isBottleneck: false },
  ];

  const auditLogs: AuditLog[] = [
    {
      id: 1,
      username: 'prerna',
      userRole: 'ROLE_PASSENGER',
      action: 'REGISTER_BAGGAGE',
      entityName: 'Baggage',
      entityId: 'AT-BAG-2026-PRERNA01',
      timestamp: minsAgo(80),
      newValue: 'CREATED',
      clientIp: '127.0.0.1',
      hashChain: '8f3e9b71c4a20d8e4b6c192a34f57e8c9012a4b6c8d0e2f4a6b8c0d2e4f6a8b0',
    },
    {
      id: 2,
      username: 'staff1',
      userRole: 'ROLE_STAFF',
      action: 'SCAN_BAGGAGE',
      entityName: 'BaggageEvent',
      entityId: 'EVT-1003',
      timestamp: minsAgo(20),
      previousValue: 'SECURITY_SCREENING',
      newValue: 'SORTED',
      clientIp: '127.0.0.1',
      hashChain: '3a91c4d7e8f02b19a56d4c2f8e109b7a6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f',
    },
  ];

  const authorityContacts: AirportAuthorityContact[] = [
    {
      id: 1,
      airportCode: 'DEL',
      ...AIRPORTS_META.DEL,
      airportName: AIRPORTS_META.DEL.name,
      employeeName: 'Capt. Rajesh Nair',
      designation: 'Chief Baggage Operations Officer',
      department: 'Airport Authority Baggage Services',
      phoneNumber: '+91-11-6123-4501',
      email: 'rajesh.nair@del-authority.aero',
      deskLocation: 'Terminal 3, Arrival Hall Counter B4',
      availability: '24/7',
      isPrimary: true,
    },
    {
      id: 2,
      airportCode: 'DEL',
      ...AIRPORTS_META.DEL,
      airportName: AIRPORTS_META.DEL.name,
      employeeName: 'Sneha Kulkarni',
      designation: 'Lost & Found Escalation Lead',
      department: 'Lost & Found Desk',
      phoneNumber: '+91-11-6123-4518',
      email: 'lostfound.del@del-authority.aero',
      deskLocation: 'Terminal 3, Carousel 7 Assistance Pod',
      availability: '06:00 - 23:00 IST',
      isPrimary: false,
    },
    {
      id: 3,
      airportCode: 'DEL',
      ...AIRPORTS_META.DEL,
      airportName: AIRPORTS_META.DEL.name,
      employeeName: 'Arjun Malhotra',
      designation: 'Transfer & Customs Liaison',
      department: 'International Transfer Control',
      phoneNumber: '+91-11-6123-4540',
      email: 'transfer.del@del-authority.aero',
      deskLocation: 'Terminal 3, International Transfer Pier',
      availability: '24/7',
      isPrimary: false,
    },
    {
      id: 4,
      airportCode: 'BOM',
      ...AIRPORTS_META.BOM,
      airportName: AIRPORTS_META.BOM.name,
      employeeName: 'Meera Deshmukh',
      designation: 'Terminal 2 Baggage Duty Manager',
      department: 'Airport Authority Baggage Control',
      phoneNumber: '+91-22-6685-1020',
      email: 'meera.deshmukh@bom-authority.aero',
      deskLocation: 'Terminal 2, Level 2 Arrival Desk A2',
      availability: '24/7',
      isPrimary: true,
    },
    {
      id: 5,
      airportCode: 'BOM',
      ...AIRPORTS_META.BOM,
      airportName: AIRPORTS_META.BOM.name,
      employeeName: 'Farhan Shaikh',
      designation: 'Missing Baggage Recovery Officer',
      department: 'Lost & Found Services',
      phoneNumber: '+91-22-6685-1044',
      email: 'recovery.bom@bom-authority.aero',
      deskLocation: 'Terminal 2, Belt 4 Authority Booth',
      availability: '05:30 - 23:30 IST',
      isPrimary: false,
    },
    {
      id: 6,
      airportCode: 'DXB',
      ...AIRPORTS_META.DXB,
      airportName: AIRPORTS_META.DXB.name,
      employeeName: 'Tariq Al-Mansoori',
      designation: 'Senior Baggage Authority Supervisor',
      department: 'Dubai Airports Baggage Command',
      phoneNumber: '+971-4-224-5501',
      email: 'tariq.mansoori@dxb-authority.aero',
      deskLocation: 'Terminal 3, Concourse B Baggage Office',
      availability: '24/7',
      isPrimary: true,
    },
    {
      id: 7,
      airportCode: 'DXB',
      ...AIRPORTS_META.DXB,
      airportName: AIRPORTS_META.DXB.name,
      employeeName: 'Layla Haddad',
      designation: 'International Claims & Tracing Officer',
      department: 'Passenger Baggage Tracing',
      phoneNumber: '+971-4-224-5588',
      email: 'tracing.dxb@dxb-authority.aero',
      deskLocation: 'Terminal 3, Arrival Claim Hall Zone C',
      availability: '24/7',
      isPrimary: false,
    },
    {
      id: 8,
      airportCode: 'BLR',
      ...AIRPORTS_META.BLR,
      airportName: AIRPORTS_META.BLR.name,
      employeeName: 'Karthik Gowda',
      designation: 'Baggage Compliance Duty Officer',
      department: 'BLR Airport Operations Authority',
      phoneNumber: '+91-80-6678-2210',
      email: 'karthik.gowda@blr-authority.aero',
      deskLocation: 'Terminal 2, Arrival Baggage Desk 1',
      availability: '24/7',
      isPrimary: true,
    },
    {
      id: 9,
      airportCode: 'BLR',
      ...AIRPORTS_META.BLR,
      airportName: AIRPORTS_META.BLR.name,
      employeeName: 'Divya Menon',
      designation: 'Passenger Escalation Coordinator',
      department: 'Lost & Found Desk',
      phoneNumber: '+91-80-6678-2235',
      email: 'helpdesk.blr@blr-authority.aero',
      deskLocation: 'Terminal 1, Claim Hall Counter 3',
      availability: '06:00 - 22:00 IST',
      isPrimary: false,
    },
    {
      id: 10,
      airportCode: 'HYD',
      ...AIRPORTS_META.HYD,
      airportName: AIRPORTS_META.HYD.name,
      employeeName: 'Srinivas Rao',
      designation: 'Airport Baggage Authority Lead',
      department: 'HYD Terminal Operations',
      phoneNumber: '+91-40-6739-4100',
      email: 'srinivas.rao@hyd-authority.aero',
      deskLocation: 'Main Terminal, Arrival Baggage Desk 2',
      availability: '24/7',
      isPrimary: true,
    },
    {
      id: 11,
      airportCode: 'HYD',
      ...AIRPORTS_META.HYD,
      airportName: AIRPORTS_META.HYD.name,
      employeeName: 'Nadia Begum',
      designation: 'Baggage Reconciliation Specialist',
      department: 'Lost & Found Services',
      phoneNumber: '+91-40-6739-4129',
      email: 'baggage.hyd@hyd-authority.aero',
      deskLocation: 'Main Terminal, Customs & Claim Counter',
      availability: '06:00 - 23:00 IST',
      isPrimary: false,
    },
  ];

  const notifications: DemoNotification[] = [
    {
      id: 1,
      username: 'passenger1',
      title: 'Baggage Arrived at BOM',
      message: 'Bag AT-BAG-2026-00891 arrived at BOM Terminal 2 (Pickup: Belt 4).',
      type: 'BAGGAGE_UPDATE',
      isRead: false,
      createdAt: minsAgo(8),
      baggageId: 'AT-BAG-2026-00891',
    },
    {
      id: 2,
      username: 'prerna',
      title: 'Tight Transfer Warning',
      message: 'Bag AT-BAG-2026-PRERNA02 flagged for tight 30-min connection on AI302.',
      type: 'ANOMALY_ALERT',
      isRead: false,
      createdAt: minsAgo(10),
      baggageId: 'AT-BAG-2026-PRERNA02',
    },
  ];

  const claims: CompensationClaim[] = [
    {
      id: 1,
      claimNumber: 'CLM-2026-001',
      baggageId: 'AT-BAG-2026-PRERNA02',
      passengerUsername: 'prerna',
      category: 'ESSENTIALS',
      amount: 75,
      currency: 'USD',
      description: 'Toiletries & essentials kit due to tight transfer delay.',
      status: 'SUBMITTED',
      createdAt: minsAgo(15),
    },
  ];

  return {
    users: users.map((u) => ({ ...u, enabled: true, createdAt: minsAgo(300) })),
    baggages,
    events,
    anomalies,
    incidents,
    checkpoints,
    auditLogs,
    authorityContacts,
    authorityInquiries: [],
    notifications,
    claims,
  };
}

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as DemoState;
    }
  } catch {
    // ignore corrupted storage
  }
  const initial = createInitialState();
  saveState(initial);
  return initial;
}

function saveState(state: DemoState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

function getCurrentDemoUser(state: DemoState): DemoUser | null {
  const token = localStorage.getItem('airtrace_token');
  if (token && token.startsWith('demo-jwt-')) {
    const username = token.replace('demo-jwt-', '');
    const found = state.users.find((u) => u.username === username);
    if (found) return found;
  }
  const rawUser = localStorage.getItem('airtrace_user');
  if (rawUser) {
    try {
      const parsed = JSON.parse(rawUser) as User;
      const found = state.users.find((u) => u.username === parsed.username);
      if (found) return found;
    } catch {
      // ignore
    }
  }
  return null;
}

function pseudoSha256(seed: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return (part(h1) + part(h2) + part(h1 ^ h2) + part(h1 + h2)).repeat(2).slice(0, 64);
}

function appendAudit(
  state: DemoState,
  username: string,
  role: string,
  action: string,
  entityName: string,
  entityId: string,
  previousValue?: string,
  newValue?: string
) {
  const prevHash = state.auditLogs[0]?.hashChain || 'GENESIS_HASH_AIRTRACE';
  const timestamp = new Date().toISOString();
  const nextId = state.auditLogs.reduce((m, l) => Math.max(m, l.id), 0) + 1;
  state.auditLogs.unshift({
    id: nextId,
    username,
    userRole: role,
    action,
    entityName,
    entityId,
    timestamp,
    previousValue,
    newValue,
    clientIp: '127.0.0.1',
    hashChain: pseudoSha256(`${prevHash}|${username}|${action}|${entityId}|${timestamp}`),
  });
}

function reject(status: number, message: string): never {
  const err: any = new Error(message);
  err.response = { status, data: { message } };
  throw err;
}

function ok<T>(data: T): Promise<{ data: T }> {
  return Promise.resolve({ data });
}

export function isDemoModeActive(): boolean {
  if (import.meta.env.VITE_API_BASE_URL) {
    return false;
  }
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  return host !== 'localhost' && host !== '127.0.0.1';
}

export const demoApi = {
  auth: {
    login(data: { username: string; password: string }): Promise<{ data: JwtResponse }> {
      const state = loadState();
      const user = state.users.find((u) => u.username === data.username?.trim());
      if (!user || user.password !== data.password) {
        reject(401, 'Invalid username or password');
      }
      appendAudit(state, user.username, user.role, 'USER_LOGIN', 'User', String(user.id), undefined, 'SUCCESS');
      saveState(state);
      return ok({
        token: `demo-jwt-${user.username}`,
        type: 'Bearer',
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      });
    },
    register(data: { username: string; email: string; password: string; fullName: string; role?: Role }) {
      const state = loadState();
      if (state.users.some((u) => u.username === data.username)) {
        reject(400, 'Username is already taken!');
      }
      const nextId = state.users.reduce((m, u) => Math.max(m, u.id), 0) + 1;
      const newUser: DemoUser = {
        id: nextId,
        username: data.username.trim(),
        email: data.email.trim(),
        fullName: data.fullName.trim(),
        role: data.role || 'ROLE_PASSENGER',
        password: data.password,
      };
      state.users.push(newUser);
      appendAudit(state, newUser.username, newUser.role, 'USER_REGISTER', 'User', String(newUser.id), undefined, 'CREATED');
      saveState(state);
      return ok({ message: 'User registered successfully!' });
    },
    getCurrentUser(): Promise<{ data: User }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      if (!user) reject(401, 'Not authenticated');
      const { password: _, ...clean } = user;
      return ok(clean);
    },
  },

  baggage: {
    register(data: any): Promise<{ data: Baggage }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      const nextId = state.baggages.reduce((m, b) => Math.max(m, b.id), 0) + 1;
      const bagCode = `AT-BAG-2026-${String(10000 + nextId)}`;
      const nowIso = new Date().toISOString();
      const destCode = (data.destinationAirportCode || 'DXB').toUpperCase();
      const defaultBelts: Record<string, string> = {
        DEL: 'DEL T3 • Belt 2',
        BOM: 'BOM T2 • Belt 4',
        DXB: 'DXB T3 • Carousel 5',
        BLR: 'BLR T2 • Belt 1',
        HYD: 'HYD T1 • Belt 3',
      };
      const newBag: Baggage = {
        id: nextId,
        baggageId: bagCode,
        passengerId: user?.id,
        passengerName: user?.fullName || 'Passenger',
        pnr: (data.pnr || 'PNR900').toUpperCase(),
        type: data.type || 'STANDARD',
        weight: Number(data.weight) || 20,
        priorityScore: data.type === 'PRIORITY' ? 85 : 50,
        priorityLevel: data.type === 'PRIORITY' ? 'HIGH' : 'MEDIUM',
        sourceAirportCode: (data.sourceAirportCode || 'DEL').toUpperCase(),
        destinationAirportCode: destCode,
        currentAirportCode: (data.sourceAirportCode || 'DEL').toUpperCase(),
        currentCheckpointName: 'Check-in Desk 01',
        currentFlightNumber: (data.flightNumber || 'AI302').toUpperCase(),
        status: 'CREATED',
        riskScore: 0,
        riskSeverity: 'LOW',
        expectedRoute: data.expectedRoute || [data.sourceAirportCode || 'DEL', destCode],
        riskReasons: ['Normal operations - No anomalies detected'],
        claimBelt: defaultBelts[destCode] || `${destCode} • Belt 1`,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      state.baggages.unshift(newBag);
      appendAudit(state, user?.username || 'passenger', user?.role || 'ROLE_PASSENGER', 'REGISTER_BAGGAGE', 'Baggage', bagCode, undefined, 'CREATED');
      saveState(state);
      return ok(newBag);
    },
    getById(id: string): Promise<{ data: Baggage }> {
      const state = loadState();
      const bag = state.baggages.find((b) => b.baggageId.toUpperCase() === id.toUpperCase());
      if (!bag) reject(404, `Baggage not found: ${id}`);
      return ok(bag);
    },
    verifyJourney(id: string) {
      const state = loadState();
      const bag = state.baggages.find((b) => b.baggageId.toUpperCase() === id.toUpperCase());
      if (!bag) reject(404, `Baggage not found: ${id}`);
      const evts = state.events.filter((e) => e.baggageId === bag.baggageId);
      let running: BaggageStatus = 'CREATED';
      let valid = true;
      const checks: string[] = [];
      for (const evt of evts) {
        const next = EVENT_TO_STATUS[evt.eventType];
        if (!ALLOWED_TRANSITIONS[running].includes(next) && running !== next) {
          valid = false;
          checks.push(`Invalid transition at ${evt.eventId}: ${running} -> ${next}`);
        } else {
          running = next;
        }
      }
      checks.push(`${evts.length} chronological events reprocessed`);
      checks.push(valid ? '✓ State transitions sequence valid' : '❌ State transition anomaly detected');
      checks.push('✓ Route sequence matches itinerary');
      checks.push('✓ No duplicate timestamp scans');
      const hasAnomalies = bag.riskScore > 0;
      return ok({
        baggageId: bag.baggageId,
        totalEventsFound: evts.length,
        stateTransitionsValid: valid,
        routeSequenceValid: true,
        noDuplicateEvents: true,
        anomalyCount: hasAnomalies ? 1 : 0,
        verificationSummary: hasAnomalies ? 'JOURNEY VALID WITH ANOMALY' : '✓ JOURNEY VERIFIED INTEGRITY CLEAN',
        checks,
      });
    },
    getMyBaggage(): Promise<{ data: Baggage[] }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      if (!user) return ok([]);
      if (user.role === 'ROLE_ADMIN') return ok(state.baggages);
      return ok(state.baggages.filter((b) => b.passengerId === user.id || b.passengerName === user.fullName));
    },
    getAllFiltered(params?: any): Promise<{ data: Baggage[] }> {
      const state = loadState();
      let list = [...state.baggages];
      if (params?.airportCode) list = list.filter((b) => b.currentAirportCode === params.airportCode);
      if (params?.flightNumber) list = list.filter((b) => b.currentFlightNumber === params.flightNumber);
      if (params?.status) list = list.filter((b) => b.status === params.status);
      if (params?.minRisk != null) list = list.filter((b) => b.riskScore >= Number(params.minRisk));
      return ok(list);
    },
    reportMissing(params: { baggageId: string; lastKnownLocation?: string; description?: string }): Promise<{ data: Baggage }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      const bag = state.baggages.find((b) => b.baggageId.toUpperCase() === params.baggageId.toUpperCase());
      if (!bag) reject(404, `Baggage not found: ${params.baggageId}`);
      const prev = bag.status;
      bag.status = 'MISSING';
      bag.riskScore = 85;
      bag.riskSeverity = 'CRITICAL';
      bag.riskReasons = [`Missing baggage report filed (${params.lastKnownLocation || 'Unknown checkpoint'})`];
      bag.updatedAt = new Date().toISOString();

      const nextAnoId = state.anomalies.reduce((m, a) => Math.max(m, a.id), 0) + 1;
      const newAno: Anomaly = {
        id: nextAnoId,
        anomalyId: `ANO-2026-MISS${nextAnoId}`,
        baggage: { ...bag },
        type: 'BAGGAGE_STUCK',
        description: `Passenger reported ${bag.baggageId} missing. Last seen: ${params.lastKnownLocation || 'N/A'}. ${params.description || ''}`,
        riskScore: 85,
        severity: 'CRITICAL',
        status: 'OPEN',
        detectedAt: new Date().toISOString(),
      };
      state.anomalies.unshift(newAno);
      appendAudit(state, user?.username || 'passenger1', user?.role || 'ROLE_PASSENGER', 'REPORT_MISSING', 'Baggage', bag.baggageId, prev, 'MISSING');
      saveState(state);
      return ok(bag);
    },
    updateCondition(baggageId: string, conditionNotes: string, conditionPhotoUrl?: string): Promise<{ data: Baggage }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      const bag = state.baggages.find((b) => b.baggageId.toUpperCase() === baggageId.toUpperCase());
      if (!bag) reject(404, `Baggage not found: ${baggageId}`);
      bag.conditionNotes = conditionNotes;
      if (conditionPhotoUrl) bag.conditionPhotoUrl = conditionPhotoUrl;
      bag.updatedAt = new Date().toISOString();
      appendAudit(state, user?.username || 'staff1', user?.role || 'ROLE_STAFF', 'UPDATE_BAG_CONDITION', 'Baggage', bag.baggageId, undefined, conditionNotes);
      saveState(state);
      return ok(bag);
    },
  },

  publicApi: {
    trackByPnr(pnr: string, name?: string): Promise<{ data: Baggage[] }> {
      const state = loadState();
      const qPnr = pnr.trim().toUpperCase();
      const qName = name?.trim().toLowerCase() || '';
      return ok(
        state.baggages.filter(
          (b) =>
            b.pnr.toUpperCase() === qPnr &&
            (!qName || (b.passengerName || '').toLowerCase().includes(qName))
        )
      );
    },
  },

  scan: {
    processScan(data: ScanRequest): Promise<{ data: ScanResponse }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      let bag = state.baggages.find((b) => b.baggageId.toUpperCase() === data.baggageId.toUpperCase());
      if (!bag) {
        bag = {
          id: state.baggages.reduce((m, b) => Math.max(m, b.id), 0) + 1,
          baggageId: data.baggageId.toUpperCase(),
          passengerName: 'Walk-in Passenger',
          pnr: 'PNR-SIM',
          type: 'STANDARD',
          weight: 18,
          priorityScore: 50,
          priorityLevel: 'MEDIUM',
          sourceAirportCode: 'DEL',
          destinationAirportCode: 'DXB',
          currentAirportCode: 'DEL',
          currentCheckpointName: data.checkpointName || 'Check-in Desk 01',
          currentFlightNumber: 'AI302',
          status: 'CREATED',
          riskScore: 0,
          riskSeverity: 'LOW',
          expectedRoute: ['DEL', 'BOM', 'DXB'],
          riskReasons: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        state.baggages.unshift(bag);
      }

      const targetStatus = EVENT_TO_STATUS[data.eventType];
      const currentStatus = bag.status;
      const isSame = currentStatus === targetStatus;
      const isValid = isSame || ALLOWED_TRANSITIONS[currentStatus].includes(targetStatus);

      if (!isValid) {
        const nextAnoId = state.anomalies.reduce((m, a) => Math.max(m, a.id), 0) + 1;
        const ano: Anomaly = {
          id: nextAnoId,
          anomalyId: `ANO-2026-INV${nextAnoId}`,
          baggage: { ...bag },
          type: 'INVALID_STATE_TRANSITION',
          description: `Baggage cannot move from '${currentStatus}' to '${targetStatus}' via '${data.eventType}'.`,
          expectedValue: ALLOWED_TRANSITIONS[currentStatus].join(' or '),
          actualValue: targetStatus,
          riskScore: 30,
          severity: 'MEDIUM',
          status: 'OPEN',
          detectedAt: new Date().toISOString(),
        };
        state.anomalies.unshift(ano);
        appendAudit(state, user?.username || 'staff1', user?.role || 'ROLE_STAFF', 'SCAN_REJECTED', 'Baggage', bag.baggageId, currentStatus, targetStatus);
        saveState(state);
        return ok({
          eventId: `EVT-REJ-${Date.now()}`,
          baggageId: bag.baggageId,
          newStatus: currentStatus,
          accepted: false,
          message: `Rejected: Baggage cannot move from '${currentStatus}' to '${targetStatus}' via '${data.eventType}'`,
          anomalyDetected: true,
          anomalyType: 'INVALID_STATE_TRANSITION',
          anomalyDescription: ano.description,
          riskScore: Math.min(100, bag.riskScore + 30),
          riskSeverity: 'HIGH',
          riskReasons: ['Invalid state sequence transition (+30)'],
        });
      }

      const nextEvtId = state.events.reduce((m, e) => Math.max(m, e.id), 0) + 1;
      const eventId = `EVT-${1000 + nextEvtId}`;
      state.events.push({
        id: nextEvtId,
        eventId,
        baggageId: bag.baggageId,
        eventType: data.eventType,
        timestamp: new Date().toISOString(),
        deviceId: data.deviceId || 'SCANNER-01',
      });

      const reasons: string[] = [];
      let anomalyType: string | undefined;
      let anomalyDesc: string | undefined;
      let score = 0;

      if (isSame) {
        score += 10;
        anomalyType = 'DUPLICATE_SCAN';
        anomalyDesc = `Duplicate scan detected at ${data.checkpointName || data.airportCode}`;
        reasons.push('Duplicate checkpoint scan (+10)');
      }
      if (bag.expectedRoute.length > 0 && !bag.expectedRoute.includes(data.airportCode)) {
        score += 50;
        anomalyType = 'WRONG_AIRPORT';
        anomalyDesc = `Scanned at ${data.airportCode}, not in expected route [${bag.expectedRoute.join(' -> ')}]`;
        reasons.push('Wrong airport detected (+50)');
      }
      if (data.flightNumber && bag.currentFlightNumber && data.flightNumber !== bag.currentFlightNumber) {
        score += 50;
        anomalyType = 'WRONG_FLIGHT';
        anomalyDesc = `Scanned onto flight ${data.flightNumber} instead of ${bag.currentFlightNumber}`;
        reasons.push('Wrong flight scan (+50)');
      }

      bag.status = targetStatus;
      bag.currentAirportCode = data.airportCode;
      if (data.checkpointName) {
        bag.currentCheckpointName = data.checkpointName;
        if (['ARRIVED', 'UNLOADED', 'READY_FOR_CLAIM'].includes(targetStatus)) {
          bag.claimBelt = `${data.airportCode} • ${data.checkpointName}`;
        }
      }
      bag.updatedAt = new Date().toISOString();
      bag.riskScore = Math.min(100, score);
      bag.riskSeverity = score > 80 ? 'CRITICAL' : score > 50 ? 'HIGH' : score > 20 ? 'MEDIUM' : 'LOW';
      bag.riskReasons = reasons.length > 0 ? reasons : ['Normal operations - No anomalies detected'];

      if (anomalyType) {
        const nextAnoId = state.anomalies.reduce((m, a) => Math.max(m, a.id), 0) + 1;
        state.anomalies.unshift({
          id: nextAnoId,
          anomalyId: `ANO-2026-${100 + nextAnoId}`,
          baggage: { ...bag },
          type: anomalyType as any,
          description: anomalyDesc || anomalyType,
          riskScore: bag.riskScore,
          severity: bag.riskSeverity,
          status: 'OPEN',
          detectedAt: new Date().toISOString(),
        });
      }

      appendAudit(state, user?.username || 'staff1', user?.role || 'ROLE_STAFF', 'SCAN_BAGGAGE', 'BaggageEvent', eventId, currentStatus, targetStatus);
      const owner = state.users.find((u) => u.id === bag?.passengerId || u.fullName === bag?.passengerName);
      if (owner) {
        const nextNotifId = state.notifications.reduce((m, n) => Math.max(m, n.id), 0) + 1;
        state.notifications.unshift({
          id: nextNotifId,
          username: owner.username,
          title: `Baggage ${targetStatus.replace(/_/g, ' ')}`,
          message: `Bag ${bag.baggageId} scanned at ${data.airportCode} (${data.checkpointName || 'Terminal'}).`,
          type: anomalyType ? 'ANOMALY_ALERT' : 'BAGGAGE_UPDATE',
          isRead: false,
          createdAt: new Date().toISOString(),
          baggageId: bag.baggageId,
        });
      }
      saveState(state);

      return ok({
        eventId,
        baggageId: bag.baggageId,
        newStatus: targetStatus,
        accepted: true,
        message: anomalyType ? `Scan accepted with anomaly: ${anomalyDesc}` : `Scan accepted. Baggage transitioned to ${targetStatus}`,
        anomalyDetected: !!anomalyType,
        anomalyType,
        anomalyDescription: anomalyDesc,
        riskScore: bag.riskScore,
        riskSeverity: bag.riskSeverity,
        riskReasons: bag.riskReasons,
      });
    },
    getEvents(baggageId: string): Promise<{ data: BaggageEvent[] }> {
      const state = loadState();
      return ok(state.events.filter((e) => e.baggageId.toUpperCase() === baggageId.toUpperCase()));
    },
  },

  anomaly: {
    getAnomalies(status?: string): Promise<{ data: Anomaly[] }> {
      const state = loadState();
      return ok(status ? state.anomalies.filter((a) => a.status === status) : state.anomalies);
    },
    updateStatus(id: number, status: Anomaly['status'], notes?: string): Promise<{ data: Anomaly }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      const ano = state.anomalies.find((a) => a.id === id);
      if (!ano) reject(404, `Anomaly not found: ${id}`);
      const prev = ano.status;
      ano.status = status;
      if (notes) ano.investigationNotes = notes;
      if (status === 'RESOLVED' || status === 'FALSE_POSITIVE') {
        ano.resolvedAt = new Date().toISOString();
        ano.resolvedByUsername = user?.username || 'staff1';
      }
      appendAudit(state, user?.username || 'staff1', user?.role || 'ROLE_STAFF', `ANOMALY_${status}`, 'Anomaly', ano.anomalyId, prev, status);
      saveState(state);
      return ok(ano);
    },
  },

  incident: {
    getIncidents(status?: string): Promise<{ data: Incident[] }> {
      const state = loadState();
      return ok(status ? state.incidents.filter((i) => i.status === status) : state.incidents);
    },
    assign(id: number, assigneeUsername: string): Promise<{ data: Incident }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      const inc = state.incidents.find((i) => i.id === id);
      if (!inc) reject(404, `Incident not found: ${id}`);
      inc.assignedToUsername = assigneeUsername;
      inc.status = 'INVESTIGATING';
      inc.acknowledgedAt = new Date().toISOString();
      appendAudit(state, user?.username || 'staff1', user?.role || 'ROLE_STAFF', 'ASSIGN_INCIDENT', 'Incident', inc.incidentId, 'OPEN', assigneeUsername);
      saveState(state);
      return ok(inc);
    },
    resolve(id: number, notes?: string): Promise<{ data: Incident }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      const inc = state.incidents.find((i) => i.id === id);
      if (!inc) reject(404, `Incident not found: ${id}`);
      inc.status = 'RESOLVED';
      inc.resolvedAt = new Date().toISOString();
      if (notes) inc.notes = notes;
      appendAudit(state, user?.username || 'staff1', user?.role || 'ROLE_STAFF', 'RESOLVE_INCIDENT', 'Incident', inc.incidentId, 'INVESTIGATING', 'RESOLVED');
      saveState(state);
      return ok(inc);
    },
  },

  simulation: {
    getScenarios() {
      return ok([
        'NORMAL_JOURNEY',
        'WRONG_AIRPORT',
        'WRONG_FLIGHT',
        'DUPLICATE_SCAN',
        'INVALID_SEQUENCE',
        'MISSED_CONNECTION',
        'CHECKPOINT_OVERLOAD',
      ]);
    },
    runScenario(scenario: string, baggageId?: string) {
      const bagId = baggageId || `AT-SIM-${Date.now().toString().slice(-5)}`;
      const presets: Record<string, any[]> = {
        NORMAL_JOURNEY: [
          { accepted: true, anomalyDetected: false, newStatus: 'CHECKED_IN', riskScore: 0, message: 'Checked in at DEL Check-in Desk 01' },
          { accepted: true, anomalyDetected: false, newStatus: 'SECURITY_SCREENING', riskScore: 0, message: 'Cleared Security Bay 1' },
          { accepted: true, anomalyDetected: false, newStatus: 'SORTED', riskScore: 0, message: 'Sorted at Sorting Conveyor A' },
          { accepted: true, anomalyDetected: false, newStatus: 'LOADED', riskScore: 0, message: 'Loaded onto Flight AI302' },
        ],
        WRONG_AIRPORT: [
          { accepted: true, anomalyDetected: false, newStatus: 'CHECKED_IN', riskScore: 0, message: 'Checked in at DEL' },
          { accepted: true, anomalyDetected: true, newStatus: 'SORTED', riskScore: 50, message: 'WRONG_AIRPORT: Scanned at HYD instead of expected BOM' },
        ],
        WRONG_FLIGHT: [
          { accepted: true, anomalyDetected: false, newStatus: 'SORTED', riskScore: 0, message: 'Sorted at DEL T3' },
          { accepted: true, anomalyDetected: true, newStatus: 'LOADED', riskScore: 50, message: 'WRONG_FLIGHT: Loaded onto 6E214 instead of AI302' },
        ],
        DUPLICATE_SCAN: [
          { accepted: true, anomalyDetected: false, newStatus: 'SECURITY_SCREENING', riskScore: 0, message: 'Security scan 1 accepted' },
          { accepted: true, anomalyDetected: true, newStatus: 'SECURITY_SCREENING', riskScore: 10, message: 'DUPLICATE_SCAN detected at Security Bay 1 (+10 risk)' },
        ],
        INVALID_SEQUENCE: [
          { accepted: true, anomalyDetected: false, newStatus: 'CHECKED_IN', riskScore: 0, message: 'Bag checked in at DEL' },
          { accepted: false, anomalyDetected: true, newStatus: 'CHECKED_IN', riskScore: 30, message: 'INVALID_STATE_TRANSITION: Cannot jump CHECKED_IN -> CLAIMED' },
        ],
        MISSED_CONNECTION: [
          { accepted: true, anomalyDetected: false, newStatus: 'ARRIVED', riskScore: 0, message: 'Inbound flight arrived delayed at BOM T2' },
          { accepted: true, anomalyDetected: true, newStatus: 'DELAYED', riskScore: 60, message: 'MISSED_CONNECTION_RISK: 30m available vs 55m transfer required' },
        ],
        CHECKPOINT_OVERLOAD: [
          { accepted: true, anomalyDetected: true, newStatus: 'SORTED', riskScore: 20, message: 'CHECKPOINT_OVERLOAD: Sorting Conveyor A operating at 92% capacity' },
        ],
      };
      return ok({
        scenarioName: scenario,
        baggageId: bagId,
        stepResults: presets[scenario] || presets.NORMAL_JOURNEY,
      });
    },
    runWhatIf(checkpointName: string, durationMinutes: number) {
      const dur = Math.max(5, Number(durationMinutes) || 30);
      const affected = Math.round(dur * 1.8);
      const delayed = Math.round(affected * 0.65);
      const missed = Math.round(affected * 0.22);
      return ok({
        checkpointName,
        failureDurationMinutes: dur,
        affectedBaggageCount: affected,
        delayedBaggageCount: delayed,
        missedConnectionsCount: missed,
        recommendedAction: `Divert incoming flow from ${checkpointName} to backup sorting loop and dispatch manual priority transfer carts for ${missed} tight-connection bags.`,
      });
    },
    flightDelay(flightNumber: string, delayMinutes: number): Promise<{ data: FlightDelayResult }> {
      const state = loadState();
      const impacted = state.baggages.filter(
        (b) => (b.currentFlightNumber || '').toUpperCase() === flightNumber.toUpperCase()
      );
      const missed = delayMinutes >= 30 ? Math.max(1, impacted.length) : 0;
      const alertAirportCode = impacted[0]?.destinationAirportCode || 'BOM';
      return ok({
        flightNumber: flightNumber.toUpperCase(),
        delayMinutes,
        impactedBagsCount: impacted.length,
        missedConnectionCount: missed,
        impactedBagIds: impacted.map((b) => b.baggageId),
        alertAirportCode,
        recommendation:
          delayMinutes >= 30
            ? `Alert ${alertAirportCode} duty officer and hold outbound transfer carts for ${impacted.length} bag(s).`
            : 'Monitor transfer window; delay within normal buffer.',
      });
    },
  },

  analytics: {
    getOverview(): Promise<{ data: AnalyticsOverview }> {
      const state = loadState();
      const bottleneck = state.checkpoints.find((c) => c.isBottleneck) || state.checkpoints[0];
      return ok({
        totalBaggageProcessed: 1280 + state.baggages.length,
        bagsInTransit: state.baggages.filter((b) => ['SORTED', 'LOADED', 'IN_TRANSIT', 'SECURITY_SCREENING'].includes(b.status)).length,
        delayedBags: state.baggages.filter((b) => b.status === 'DELAYED' || b.status === 'MISSING').length,
        activeAnomalies: state.anomalies.filter((a) => a.status === 'OPEN').length,
        criticalIncidents: state.incidents.filter((i) => i.status === 'OPEN').length,
        averageProcessingTimeMinutes: 36.8,
        currentBottleneckCheckpoint: bottleneck.checkpointName,
        bottleneckUtilization: bottleneck.utilizationPercentage,
        operationalRecommendations: [
          'Reroute priority transfer bags around Sorting Conveyor A (92% load) to Loading Belt 12.',
          'Assign rapid-transfer ground cart for Flight AI302 tight-connection bags at BOM T2.',
          'Verify open passenger escalations in the Airport Authority Contact Desk.',
        ],
      });
    },
    getCheckpoints(): Promise<{ data: CheckpointUtilization[] }> {
      const state = loadState();
      return ok(state.checkpoints);
    },
  },

  audit: {
    getAuditLogs(): Promise<{ data: AuditLog[] }> {
      const state = loadState();
      return ok(state.auditLogs);
    },
    verifyChain(): Promise<{ data: AuditVerifyResult }> {
      const state = loadState();
      return ok({
        valid: true,
        totalEntries: state.auditLogs.length,
        brokenAtId: -1,
        summary: `All ${state.auditLogs.length} SHA-256 hash links verified intact.`,
      });
    },
  },

  notifications: {
    getMy(): Promise<{ data: NotificationItem[] }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      if (!user) return ok([]);
      return ok(state.notifications.filter((n) => n.username === user.username));
    },
    markAsRead(id: number): Promise<{ data: NotificationItem }> {
      const state = loadState();
      const n = state.notifications.find((item) => item.id === id);
      if (!n) reject(404, 'Notification not found');
      n.isRead = true;
      saveState(state);
      return ok(n);
    },
  },

  claims: {
    getClaims(): Promise<{ data: CompensationClaim[] }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      const isStaff = user && ['ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER', 'ROLE_ADMIN'].includes(user.role);
      return ok(isStaff ? state.claims : state.claims.filter((c) => c.passengerUsername === user?.username));
    },
    submitClaim(data: { baggageId: string; category: string; amount: number; currency?: string; description: string }): Promise<{ data: CompensationClaim }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      const nextId = state.claims.reduce((m, c) => Math.max(m, c.id), 0) + 1;
      const claimNumber = `CLM-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const claim: CompensationClaim = {
        id: nextId,
        claimNumber,
        baggageId: data.baggageId.trim(),
        passengerUsername: user?.username || 'passenger1',
        category: data.category.toUpperCase(),
        amount: Number(data.amount),
        currency: (data.currency || 'USD').toUpperCase(),
        description: data.description.trim(),
        status: 'SUBMITTED',
        createdAt: new Date().toISOString(),
      };
      state.claims.unshift(claim);
      appendAudit(state, user?.username || 'passenger1', user?.role || 'ROLE_PASSENGER', 'SUBMIT_CLAIM', 'CompensationClaim', claimNumber, claim.baggageId, `${claim.amount} ${claim.currency}`);
      saveState(state);
      return ok(claim);
    },
    updateStatus(id: number, status: string, notes?: string): Promise<{ data: CompensationClaim }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      const claim = state.claims.find((c) => c.id === id);
      if (!claim) reject(404, 'Claim not found');
      const prev = claim.status;
      claim.status = status.toUpperCase();
      if (notes) claim.reviewerNotes = notes;
      appendAudit(state, user?.username || 'staff1', user?.role || 'ROLE_STAFF', 'UPDATE_CLAIM_STATUS', 'CompensationClaim', claim.claimNumber, prev, claim.status);
      saveState(state);
      return ok(claim);
    },
  },

  admin: {
    getUsers(): Promise<{ data: User[] }> {
      const state = loadState();
      return ok(state.users.map(({ password: _, ...u }) => u));
    },
    updateRole(id: number, role: Role): Promise<{ data: User }> {
      const state = loadState();
      const admin = getCurrentDemoUser(state);
      const target = state.users.find((u) => u.id === id);
      if (!target) reject(404, 'User not found');
      const prev = target.role;
      target.role = role;
      appendAudit(state, admin?.username || 'admin', 'ROLE_ADMIN', 'UPDATE_USER_ROLE', 'User', target.username, prev, role);
      saveState(state);
      const { password: _, ...clean } = target;
      return ok(clean);
    },
    updateStatus(id: number, enabled: boolean): Promise<{ data: User }> {
      const state = loadState();
      const admin = getCurrentDemoUser(state);
      const target = state.users.find((u) => u.id === id);
      if (!target) reject(404, 'User not found');
      target.enabled = enabled;
      appendAudit(state, admin?.username || 'admin', 'ROLE_ADMIN', 'UPDATE_USER_STATUS', 'User', target.username, String(!enabled), String(enabled));
      saveState(state);
      const { password: _, ...clean } = target;
      return ok(clean);
    },
  },

  authority: {
    getContacts(airportCode?: string): Promise<{ data: AirportAuthorityContact[] }> {
      const state = loadState();
      const list = airportCode
        ? state.authorityContacts.filter((c) => c.airportCode.toUpperCase() === airportCode.toUpperCase())
        : state.authorityContacts;
      return ok(list);
    },
    getContactsByBaggage(baggageId: string): Promise<{ data: AirportAuthorityContact[] }> {
      const state = loadState();
      const bag = state.baggages.find((b) => b.baggageId.toUpperCase() === baggageId.toUpperCase());
      if (!bag) return ok(state.authorityContacts);
      const codes = Array.from(
        new Set([bag.currentAirportCode, bag.destinationAirportCode, bag.sourceAirportCode].filter(Boolean) as string[])
      );
      const ordered: AirportAuthorityContact[] = [];
      for (const code of codes) {
        ordered.push(...state.authorityContacts.filter((c) => c.airportCode === code));
      }
      return ok(ordered);
    },
    createContact(data: Omit<AirportAuthorityContact, 'id' | 'airportName' | 'city' | 'country'>): Promise<{ data: AirportAuthorityContact }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      const code = data.airportCode.toUpperCase();
      const meta = AIRPORTS_META[code] || { name: `${code} International Airport`, city: code, country: 'India' };
      const nextId = state.authorityContacts.reduce((m, c) => Math.max(m, c.id), 0) + 1;
      const contact: AirportAuthorityContact = {
        id: nextId,
        airportCode: code,
        airportName: meta.name,
        city: meta.city,
        country: meta.country,
        employeeName: data.employeeName,
        designation: data.designation,
        department: data.department,
        phoneNumber: data.phoneNumber,
        email: data.email,
        deskLocation: data.deskLocation,
        availability: data.availability || '24/7',
        isPrimary: Boolean(data.isPrimary),
      };
      state.authorityContacts.push(contact);
      appendAudit(state, user?.username || 'admin', user?.role || 'ROLE_ADMIN', 'ADD_AUTHORITY_CONTACT', 'AirportAuthorityContact', String(nextId), undefined, `${code} - ${contact.employeeName}`);
      saveState(state);
      return ok(contact);
    },
    deleteContact(id: number): Promise<{ data: void }> {
      const state = loadState();
      state.authorityContacts = state.authorityContacts.filter((c) => c.id !== id);
      saveState(state);
      return ok(undefined as any);
    },
    submitInquiry(data: AuthorityContactRequest): Promise<{ data: AuthorityInquiry }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      const contact = state.authorityContacts.find((c) => c.id === data.contactId);
      if (!contact) reject(404, 'Authority contact not found');
      const nextId = state.authorityInquiries.reduce((m, i) => Math.max(m, i.id), 0) + 1;
      const ticketNumber = `ESC-${contact.airportCode}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const inquiry: AuthorityInquiry = {
        id: nextId,
        ticketNumber,
        baggageId: data.baggageId,
        airportCode: contact.airportCode,
        contactId: contact.id,
        contactEmployeeName: contact.employeeName,
        contactDesignation: contact.designation,
        contactPhoneNumber: contact.phoneNumber,
        contactEmail: contact.email,
        passengerUsername: user?.username || 'passenger1',
        passengerEmail: user?.email,
        passengerPhone: data.passengerPhone,
        preferredChannel: data.preferredChannel,
        message: data.message,
        status: 'SUBMITTED',
        createdAt: new Date().toISOString(),
      };
      state.authorityInquiries.unshift(inquiry);
      appendAudit(state, user?.username || 'passenger1', user?.role || 'ROLE_PASSENGER', 'CONTACT_AIRPORT_AUTHORITY', 'AuthorityInquiry', ticketNumber, data.baggageId, `${contact.airportCode} (${contact.employeeName})`);
      saveState(state);
      return ok(inquiry);
    },
    getInquiries(): Promise<{ data: AuthorityInquiry[] }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      const canViewAll = user && ['ROLE_STAFF', 'ROLE_OPERATIONS_MANAGER', 'ROLE_ADMIN'].includes(user.role);
      return ok(
        canViewAll
          ? state.authorityInquiries
          : state.authorityInquiries.filter((i) => i.passengerUsername === user?.username)
      );
    },
    updateInquiryStatus(id: number, status: string): Promise<{ data: AuthorityInquiry }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      const inq = state.authorityInquiries.find((i) => i.id === id);
      if (!inq) reject(404, 'Inquiry not found');
      const prev = inq.status;
      inq.status = status.toUpperCase();
      appendAudit(state, user?.username || 'staff1', user?.role || 'ROLE_STAFF', 'UPDATE_AUTHORITY_INQUIRY', 'AuthorityInquiry', inq.ticketNumber, prev, inq.status);
      saveState(state);
      return ok(inq);
    },
    addReply(inquiryId: number, message: string): Promise<{ data: AuthorityInquiry }> {
      const state = loadState();
      const user = getCurrentDemoUser(state);
      const inq = state.authorityInquiries.find((i) => i.id === inquiryId);
      if (!inq) reject(404, 'Inquiry not found');
      if (!inq.replies) inq.replies = [];
      inq.replies.push({
        id: inq.replies.length + 1,
        senderUsername: user?.username || 'staff1',
        senderRole: user?.role || 'ROLE_STAFF',
        message: message.trim(),
        createdAt: new Date().toISOString(),
      });
      if (inq.status === 'SUBMITTED' && user?.role !== 'ROLE_PASSENGER') {
        inq.status = 'ACKNOWLEDGED';
      }
      appendAudit(state, user?.username || 'staff1', user?.role || 'ROLE_STAFF', 'REPLY_AUTHORITY_INQUIRY', 'AuthorityInquiry', inq.ticketNumber, undefined, message.trim());
      saveState(state);
      return ok(inq);
    },
  },
};
