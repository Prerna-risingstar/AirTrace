package com.airtrace.config;

import com.airtrace.entity.*;
import com.airtrace.entity.enums.*;
import com.airtrace.repository.*;
import com.airtrace.service.AuditService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataSeeder.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AirportRepository airportRepository;

    @Autowired
    private TerminalRepository terminalRepository;

    @Autowired
    private CheckpointRepository checkpointRepository;

    @Autowired
    private FlightRepository flightRepository;

    @Autowired
    private BaggageRepository baggageRepository;

    @Autowired
    private AnomalyRepository anomalyRepository;

    @Autowired
    private AirportAuthorityContactRepository authorityContactRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private CompensationClaimRepository compensationClaimRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private AuditService auditService;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            seedAuthorityContactsIfEmpty();
            logger.info("Data already seeded. Skipping re-seeding.");
            return;
        }

        logger.info("Seeding initial AirTrace domain data for Prerna...");

        // 1. Users
        User admin = userRepository.save(User.builder()
                .username("admin")
                .email("admin@airtrace.io")
                .password(encoder.encode("password123"))
                .fullName("System Administrator")
                .role(Role.ROLE_ADMIN)
                .build());

        User prerna = userRepository.save(User.builder()
                .username("prerna")
                .email("prerna@airtrace.io")
                .password(encoder.encode("password123"))
                .fullName("Prerna")
                .role(Role.ROLE_PASSENGER)
                .build());

        User opsManager = userRepository.save(User.builder()
                .username("opsmanager")
                .email("ops@airtrace.io")
                .password(encoder.encode("password123"))
                .fullName("Vikram Sharma (Ops Lead)")
                .role(Role.ROLE_OPERATIONS_MANAGER)
                .build());

        User staff = userRepository.save(User.builder()
                .username("staff1")
                .email("staff1@airtrace.io")
                .password(encoder.encode("password123"))
                .fullName("Rohan Verma (Ground Staff)")
                .role(Role.ROLE_STAFF)
                .build());

        User passenger1 = userRepository.save(User.builder()
                .username("passenger1")
                .email("passenger@airtrace.io")
                .password(encoder.encode("password123"))
                .fullName("Ananya Roy")
                .role(Role.ROLE_PASSENGER)
                .build());

        // 2. Airports
        Airport del = airportRepository.save(Airport.builder().code("DEL").name("Indira Gandhi International Airport").city("Delhi").country("India").status("ACTIVE").build());
        Airport bom = airportRepository.save(Airport.builder().code("BOM").name("Chhatrapati Shivaji Maharaj Intl").city("Mumbai").country("India").status("ACTIVE").build());
        Airport dxb = airportRepository.save(Airport.builder().code("DXB").name("Dubai International Airport").city("Dubai").country("UAE").status("ACTIVE").build());
        Airport blr = airportRepository.save(Airport.builder().code("BLR").name("Kempegowda International Airport").city("Bengaluru").country("India").status("ACTIVE").build());
        Airport hyd = airportRepository.save(Airport.builder().code("HYD").name("Rajiv Gandhi International Airport").city("Hyderabad").country("India").status("ACTIVE").build());

        // 3. Terminals
        Terminal delT3 = terminalRepository.save(Terminal.builder().airport(del).name("Terminal 3").code("T3").build());
        Terminal bomT2 = terminalRepository.save(Terminal.builder().airport(bom).name("Terminal 2").code("T2").build());
        Terminal dxbT3 = terminalRepository.save(Terminal.builder().airport(dxb).name("Terminal 3").code("T3").build());
        Terminal blrT2 = terminalRepository.save(Terminal.builder().airport(blr).name("Terminal 2").code("T2").build());
        Terminal hydT1 = terminalRepository.save(Terminal.builder().airport(hyd).name("Main Terminal").code("T1").build());

        // 4. Checkpoints
        Checkpoint checkin1 = checkpointRepository.save(Checkpoint.builder().airport(del).terminal(delT3).name("Check-in Desk 01").type(CheckpointType.CHECK_IN).status(CheckpointStatus.ACTIVE).capacity(120).currentLoad(45).processingRate(110.0).build());
        Checkpoint security1 = checkpointRepository.save(Checkpoint.builder().airport(del).terminal(delT3).name("Security Bay 1").type(CheckpointType.SECURITY).status(CheckpointStatus.ACTIVE).capacity(100).currentLoad(68).processingRate(95.0).build());
        Checkpoint sortingA = checkpointRepository.save(Checkpoint.builder().airport(del).terminal(delT3).name("Sorting Conveyor A").type(CheckpointType.SORTING).status(CheckpointStatus.BUSY).capacity(100).currentLoad(92).processingRate(40.0).build());
        Checkpoint loading12 = checkpointRepository.save(Checkpoint.builder().airport(del).terminal(delT3).name("Loading Belt 12").type(CheckpointType.LOADING).status(CheckpointStatus.ACTIVE).capacity(80).currentLoad(30).processingRate(90.0).build());
        Checkpoint arrivalB = checkpointRepository.save(Checkpoint.builder().airport(bom).terminal(bomT2).name("Arrival Belt B").type(CheckpointType.ARRIVAL).status(CheckpointStatus.ACTIVE).capacity(100).currentLoad(20).processingRate(100.0).build());
        Checkpoint claim4 = checkpointRepository.save(Checkpoint.builder().airport(bom).terminal(bomT2).name("Baggage Claim 4").type(CheckpointType.BAGGAGE_CLAIM).status(CheckpointStatus.ACTIVE).capacity(150).currentLoad(15).processingRate(120.0).build());
        checkpointRepository.save(Checkpoint.builder().airport(dxb).terminal(dxbT3).name("DXB Concourse B Sorter").type(CheckpointType.SORTING).status(CheckpointStatus.ACTIVE).capacity(140).currentLoad(74).processingRate(120.0).build());
        checkpointRepository.save(Checkpoint.builder().airport(dxb).terminal(dxbT3).name("DXB Arrival Carousel 5").type(CheckpointType.BAGGAGE_CLAIM).status(CheckpointStatus.ACTIVE).capacity(160).currentLoad(42).processingRate(130.0).build());
        checkpointRepository.save(Checkpoint.builder().airport(blr).terminal(blrT2).name("BLR Transfer Holding Bay").type(CheckpointType.SORTING).status(CheckpointStatus.BUSY).capacity(90).currentLoad(81).processingRate(65.0).build());
        checkpointRepository.save(Checkpoint.builder().airport(hyd).terminal(hydT1).name("HYD Check-in Counter 3").type(CheckpointType.CHECK_IN).status(CheckpointStatus.ACTIVE).capacity(110).currentLoad(38).processingRate(105.0).build());

        // 5. Flights
        LocalDateTime now = LocalDateTime.now();
        Flight flight1 = flightRepository.save(Flight.builder().flightNumber("AI302").airline("Air India").sourceAirport(del).destinationAirport(bom).departureTime(now.plusHours(2)).arrivalTime(now.plusHours(4)).terminal("T3").gate("A12").status(FlightStatus.BOARDING).build());
        Flight flight2 = flightRepository.save(Flight.builder().flightNumber("AI984").airline("Air India").sourceAirport(bom).destinationAirport(dxb).departureTime(now.plusHours(5)).arrivalTime(now.plusHours(8)).terminal("T2").gate("B04").status(FlightStatus.SCHEDULED).build());

        // 6. Baggage specifically for Prerna
        Baggage prernaBag1 = baggageRepository.save(Baggage.builder()
                .baggageId("AT-BAG-2026-PRERNA01")
                .passenger(prerna)
                .pnr("PRERNA777")
                .type(BaggageType.PRIORITY)
                .weight(21.5)
                .sourceAirport(del)
                .destinationAirport(dxb)
                .currentAirport(del)
                .currentCheckpoint(sortingA)
                .currentFlight(flight1)
                .status(BaggageStatus.SORTED)
                .expectedRouteJson("[\"DEL\",\"BOM\",\"DXB\"]")
                .priorityScore(85)
                .priorityLevel(SeverityLevel.CRITICAL)
                .riskScore(10)
                .riskSeverity(SeverityLevel.LOW)
                .claimBelt("DXB Carousel 5")
                .riskReasonsJson("[\"Priority luggage tag attached\"]")
                .build());

        baggageRepository.save(Baggage.builder()
                .baggageId("AT-BAG-2026-00891")
                .passenger(passenger1)
                .pnr("PNR882")
                .type(BaggageType.STANDARD)
                .weight(18.4)
                .sourceAirport(del)
                .destinationAirport(bom)
                .currentAirport(bom)
                .currentCheckpoint(arrivalB)
                .currentFlight(flight1)
                .status(BaggageStatus.ARRIVED)
                .expectedRouteJson("[\"DEL\",\"BOM\"]")
                .priorityScore(55)
                .priorityLevel(SeverityLevel.MEDIUM)
                .riskScore(10)
                .riskSeverity(SeverityLevel.LOW)
                .claimBelt("BOM T2 • Belt 4")
                .riskReasonsJson("[\"On-schedule arrival at BOM Terminal 2\"]")
                .build());

        notificationRepository.save(Notification.builder()
                .user(passenger1)
                .title("Baggage Arrived at BOM")
                .message("Bag AT-BAG-2026-00891 arrived at BOM Terminal 2 (Pickup: Belt 4).")
                .type("BAGGAGE_UPDATE")
                .build());

        notificationRepository.save(Notification.builder()
                .user(prerna)
                .title("Tight Transfer Warning")
                .message("Bag AT-BAG-2026-PRERNA02 flagged for tight 30-min connection on AI302.")
                .type("ANOMALY_ALERT")
                .build());

        compensationClaimRepository.save(CompensationClaim.builder()
                .claimNumber("CLM-2026-001")
                .baggageId("AT-BAG-2026-PRERNA02")
                .passengerUsername("prerna")
                .category("ESSENTIALS")
                .amount(75.0)
                .currency("USD")
                .description("Toiletries & essentials kit due to tight transfer delay.")
                .status("SUBMITTED")
                .build());

        Baggage prernaBag2 = baggageRepository.save(Baggage.builder()
                .baggageId("AT-BAG-2026-PRERNA02")
                .passenger(prerna)
                .pnr("PRERNA777")
                .type(BaggageType.FRAGILE)
                .weight(15.0)
                .sourceAirport(del)
                .destinationAirport(bom)
                .currentAirport(del)
                .currentCheckpoint(security1)
                .currentFlight(flight1)
                .status(BaggageStatus.SECURITY_SCREENING)
                .expectedRouteJson("[\"DEL\",\"BOM\"]")
                .priorityScore(70)
                .priorityLevel(SeverityLevel.HIGH)
                .riskScore(60)
                .riskSeverity(SeverityLevel.HIGH)
                .riskReasonsJson("[\"Tight connection window (< 35 mins)\"]")
                .build());

        // 7. Seed anomaly for Prerna's bag
        anomalyRepository.save(Anomaly.builder()
                .anomalyId("ANO-2026-PRERNA01")
                .baggage(prernaBag2)
                .flight(flight1)
                .airport(del)
                .type(AnomalyType.MISSED_CONNECTION_RISK)
                .description("Potential missed connection risk detected for Prerna's bag AT-BAG-2026-PRERNA02 on Flight AI302.")
                .expectedValue("55 mins transfer required")
                .actualValue("30 mins available")
                .riskScore(60)
                .severity(SeverityLevel.HIGH)
                .status(AnomalyStatus.OPEN)
                .detectedAt(now.minusMinutes(10))
                .build());

        // Audit log for Prerna
        auditService.logAction("prerna", "ROLE_PASSENGER", "REGISTER_BAGGAGE", "Baggage", "AT-BAG-2026-PRERNA01", null, "CREATED", "127.0.0.1");

        // 8. Airport Authority Employee Contacts per Airport
        seedAuthorityContactsIfEmpty();

        logger.info("AirTrace domain data for Prerna loaded successfully!");
    }

    private void seedAuthorityContactsIfEmpty() {
        if (authorityContactRepository.count() > 0) {
            return;
        }

        airportRepository.findByCode("DEL").ifPresent(del -> {
            authorityContactRepository.save(AirportAuthorityContact.builder()
                    .airport(del)
                    .employeeName("Capt. Rajesh Nair")
                    .designation("Chief Baggage Operations Officer")
                    .department("Airport Authority Baggage Services")
                    .phoneNumber("+91-11-6123-4501")
                    .email("rajesh.nair@del-authority.aero")
                    .deskLocation("Terminal 3, Arrival Hall Counter B4")
                    .availability("24/7")
                    .isPrimary(true)
                    .build());
            authorityContactRepository.save(AirportAuthorityContact.builder()
                    .airport(del)
                    .employeeName("Sneha Kulkarni")
                    .designation("Lost & Found Escalation Lead")
                    .department("Lost & Found Desk")
                    .phoneNumber("+91-11-6123-4518")
                    .email("lostfound.del@del-authority.aero")
                    .deskLocation("Terminal 3, Carousel 7 Assistance Pod")
                    .availability("06:00 - 23:00 IST")
                    .isPrimary(false)
                    .build());
            authorityContactRepository.save(AirportAuthorityContact.builder()
                    .airport(del)
                    .employeeName("Arjun Malhotra")
                    .designation("Transfer & Customs Liaison")
                    .department("International Transfer Control")
                    .phoneNumber("+91-11-6123-4540")
                    .email("transfer.del@del-authority.aero")
                    .deskLocation("Terminal 3, International Transfer Pier")
                    .availability("24/7")
                    .isPrimary(false)
                    .build());
        });

        airportRepository.findByCode("BOM").ifPresent(bom -> {
            authorityContactRepository.save(AirportAuthorityContact.builder()
                    .airport(bom)
                    .employeeName("Meera Deshmukh")
                    .designation("Terminal 2 Baggage Duty Manager")
                    .department("Airport Authority Baggage Control")
                    .phoneNumber("+91-22-6685-1020")
                    .email("meera.deshmukh@bom-authority.aero")
                    .deskLocation("Terminal 2, Level 2 Arrival Desk A2")
                    .availability("24/7")
                    .isPrimary(true)
                    .build());
            authorityContactRepository.save(AirportAuthorityContact.builder()
                    .airport(bom)
                    .employeeName("Farhan Shaikh")
                    .designation("Missing Baggage Recovery Officer")
                    .department("Lost & Found Services")
                    .phoneNumber("+91-22-6685-1044")
                    .email("recovery.bom@bom-authority.aero")
                    .deskLocation("Terminal 2, Belt 4 Authority Booth")
                    .availability("05:30 - 23:30 IST")
                    .isPrimary(false)
                    .build());
        });

        airportRepository.findByCode("DXB").ifPresent(dxb -> {
            authorityContactRepository.save(AirportAuthorityContact.builder()
                    .airport(dxb)
                    .employeeName("Tariq Al-Mansoori")
                    .designation("Senior Baggage Authority Supervisor")
                    .department("Dubai Airports Baggage Command")
                    .phoneNumber("+971-4-224-5501")
                    .email("tariq.mansoori@dxb-authority.aero")
                    .deskLocation("Terminal 3, Concourse B Baggage Office")
                    .availability("24/7")
                    .isPrimary(true)
                    .build());
            authorityContactRepository.save(AirportAuthorityContact.builder()
                    .airport(dxb)
                    .employeeName("Layla Haddad")
                    .designation("International Claims & Tracing Officer")
                    .department("Passenger Baggage Tracing")
                    .phoneNumber("+971-4-224-5588")
                    .email("tracing.dxb@dxb-authority.aero")
                    .deskLocation("Terminal 3, Arrival Claim Hall Zone C")
                    .availability("24/7")
                    .isPrimary(false)
                    .build());
        });

        airportRepository.findByCode("BLR").ifPresent(blr -> {
            authorityContactRepository.save(AirportAuthorityContact.builder()
                    .airport(blr)
                    .employeeName("Karthik Gowda")
                    .designation("Baggage Compliance Duty Officer")
                    .department("BLR Airport Operations Authority")
                    .phoneNumber("+91-80-6678-2210")
                    .email("karthik.gowda@blr-authority.aero")
                    .deskLocation("Terminal 2, Arrival Baggage Desk 1")
                    .availability("24/7")
                    .isPrimary(true)
                    .build());
            authorityContactRepository.save(AirportAuthorityContact.builder()
                    .airport(blr)
                    .employeeName("Divya Menon")
                    .designation("Passenger Escalation Coordinator")
                    .department("Lost & Found Desk")
                    .phoneNumber("+91-80-6678-2235")
                    .email("helpdesk.blr@blr-authority.aero")
                    .deskLocation("Terminal 1, Claim Hall Counter 3")
                    .availability("06:00 - 22:00 IST")
                    .isPrimary(false)
                    .build());
        });

        airportRepository.findByCode("HYD").ifPresent(hyd -> {
            authorityContactRepository.save(AirportAuthorityContact.builder()
                    .airport(hyd)
                    .employeeName("Srinivas Rao")
                    .designation("Airport Baggage Authority Lead")
                    .department("HYD Terminal Operations")
                    .phoneNumber("+91-40-6739-4100")
                    .email("srinivas.rao@hyd-authority.aero")
                    .deskLocation("Main Terminal, Arrival Baggage Desk 2")
                    .availability("24/7")
                    .isPrimary(true)
                    .build());
            authorityContactRepository.save(AirportAuthorityContact.builder()
                    .airport(hyd)
                    .employeeName("Nadia Begum")
                    .designation("Baggage Reconciliation Specialist")
                    .department("Lost & Found Services")
                    .phoneNumber("+91-40-6739-4129")
                    .email("baggage.hyd@hyd-authority.aero")
                    .deskLocation("Main Terminal, Customs & Claim Counter")
                    .availability("06:00 - 23:00 IST")
                    .isPrimary(false)
                    .build());
        });
    }
}
