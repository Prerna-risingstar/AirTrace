package com.airtrace.service;

import com.airtrace.dto.*;
import com.airtrace.entity.*;
import com.airtrace.exception.ResourceNotFoundException;
import com.airtrace.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AirportAuthorityService {

    @Autowired
    private AirportAuthorityContactRepository contactRepository;

    @Autowired
    private AuthorityInquiryRepository inquiryRepository;

    @Autowired
    private AirportRepository airportRepository;

    @Autowired
    private BaggageRepository baggageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuditService auditService;

    @Autowired
    private AuthorityInquiryReplyRepository replyRepository;

    public List<AirportAuthorityContactDto> getContacts(String airportCode) {
        List<AirportAuthorityContact> contacts = (airportCode != null && !airportCode.isBlank())
                ? contactRepository.findByAirportCodeIgnoreCaseOrderByIsPrimaryDescIdAsc(airportCode.trim())
                : contactRepository.findAllByOrderByAirportCodeAscIsPrimaryDescIdAsc();
        return contacts.stream().map(this::mapContactToDto).collect(Collectors.toList());
    }

    public List<AirportAuthorityContactDto> getContactsForBaggage(String baggageId) {
        Baggage baggage = baggageRepository.findByBaggageId(baggageId)
                .orElseThrow(() -> new ResourceNotFoundException("Baggage not found: " + baggageId));

        LinkedHashSet<String> relevantCodes = new LinkedHashSet<>();
        if (baggage.getCurrentAirport() != null) {
            relevantCodes.add(baggage.getCurrentAirport().getCode());
        }
        if (baggage.getDestinationAirport() != null) {
            relevantCodes.add(baggage.getDestinationAirport().getCode());
        }
        if (baggage.getSourceAirport() != null) {
            relevantCodes.add(baggage.getSourceAirport().getCode());
        }

        List<AirportAuthorityContactDto> ordered = new ArrayList<>();
        for (String code : relevantCodes) {
            contactRepository.findByAirportCodeIgnoreCaseOrderByIsPrimaryDescIdAsc(code)
                    .stream()
                    .map(this::mapContactToDto)
                    .forEach(ordered::add);
        }
        return ordered;
    }

    @Transactional
    public AirportAuthorityContactDto createContact(CreateAuthorityContactRequest req, String adminUsername) {
        Airport airport = airportRepository.findByCode(req.getAirportCode().trim().toUpperCase())
                .orElseThrow(() -> new ResourceNotFoundException("Airport not found: " + req.getAirportCode()));

        AirportAuthorityContact contact = AirportAuthorityContact.builder()
                .airport(airport)
                .employeeName(req.getEmployeeName().trim())
                .designation(req.getDesignation().trim())
                .department(req.getDepartment().trim())
                .phoneNumber(req.getPhoneNumber().trim())
                .email(req.getEmail().trim())
                .deskLocation(req.getDeskLocation() != null ? req.getDeskLocation().trim() : null)
                .availability(req.getAvailability() != null && !req.getAvailability().isBlank() ? req.getAvailability().trim() : "24/7")
                .isPrimary(Boolean.TRUE.equals(req.getIsPrimary()))
                .build();

        AirportAuthorityContact saved = contactRepository.save(contact);
        auditService.logAction(
                adminUsername,
                "ROLE_ADMIN",
                "ADD_AUTHORITY_CONTACT",
                "AirportAuthorityContact",
                String.valueOf(saved.getId()),
                null,
                airport.getCode() + " - " + saved.getEmployeeName(),
                null
        );
        return mapContactToDto(saved);
    }

    @Transactional
    public void deleteContact(Long id, String adminUsername) {
        AirportAuthorityContact contact = contactRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Authority contact not found: " + id));
        String label = contact.getAirport().getCode() + " - " + contact.getEmployeeName();
        contactRepository.delete(contact);
        auditService.logAction(
                adminUsername,
                "ROLE_ADMIN",
                "DELETE_AUTHORITY_CONTACT",
                "AirportAuthorityContact",
                String.valueOf(id),
                label,
                "DELETED",
                null
        );
    }

    @Transactional
    public AuthorityInquiryDto submitInquiry(AuthorityContactRequest req, String username, String role) {
        AirportAuthorityContact contact = contactRepository.findById(req.getContactId())
                .orElseThrow(() -> new ResourceNotFoundException("Authority contact not found: " + req.getContactId()));

        User user = userRepository.findByUsername(username).orElse(null);
        String airportCode = contact.getAirport().getCode();
        String ticketNumber = "ESC-" + airportCode + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        AuthorityInquiry inquiry = AuthorityInquiry.builder()
                .ticketNumber(ticketNumber)
                .baggageId(req.getBaggageId() != null && !req.getBaggageId().isBlank() ? req.getBaggageId().trim() : null)
                .airportCode(airportCode)
                .contact(contact)
                .passengerUsername(username)
                .passengerEmail(user != null ? user.getEmail() : null)
                .passengerPhone(req.getPassengerPhone() != null && !req.getPassengerPhone().isBlank() ? req.getPassengerPhone().trim() : null)
                .preferredChannel(req.getPreferredChannel().trim().toUpperCase())
                .message(req.getMessage().trim())
                .status("SUBMITTED")
                .build();

        AuthorityInquiry saved = inquiryRepository.save(inquiry);
        auditService.logAction(
                username,
                role,
                "CONTACT_AIRPORT_AUTHORITY",
                "AuthorityInquiry",
                ticketNumber,
                req.getBaggageId(),
                airportCode + " (" + contact.getEmployeeName() + ")",
                null
        );

        return mapInquiryToDto(saved);
    }

    public List<AuthorityInquiryDto> getInquiries(String username, boolean canViewAll) {
        List<AuthorityInquiry> list = canViewAll
                ? inquiryRepository.findAllByOrderByCreatedAtDesc()
                : inquiryRepository.findByPassengerUsernameOrderByCreatedAtDesc(username);
        return list.stream().map(this::mapInquiryToDto).collect(Collectors.toList());
    }

    @Transactional
    public AuthorityInquiryDto updateInquiryStatus(Long id, String status, String staffUsername, String role) {
        AuthorityInquiry inquiry = inquiryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inquiry not found: " + id));
        String prev = inquiry.getStatus();
        inquiry.setStatus(status.trim().toUpperCase());
        AuthorityInquiry saved = inquiryRepository.save(inquiry);

        auditService.logAction(
                staffUsername,
                role,
                "UPDATE_AUTHORITY_INQUIRY",
                "AuthorityInquiry",
                saved.getTicketNumber(),
                prev,
                saved.getStatus(),
                null
        );
        return mapInquiryToDto(saved);
    }

    @Transactional
    public AuthorityInquiryDto addReply(Long inquiryId, String message, String username, String role) {
        AuthorityInquiry inquiry = inquiryRepository.findById(inquiryId)
                .orElseThrow(() -> new ResourceNotFoundException("Inquiry not found: " + inquiryId));
        AuthorityInquiryReply reply = AuthorityInquiryReply.builder()
                .inquiry(inquiry)
                .senderUsername(username)
                .senderRole(role)
                .message(message.trim())
                .build();
        replyRepository.save(reply);
        if ("SUBMITTED".equalsIgnoreCase(inquiry.getStatus()) && !role.equals("ROLE_PASSENGER")) {
            inquiry.setStatus("ACKNOWLEDGED");
            inquiryRepository.save(inquiry);
        }
        auditService.logAction(username, role, "REPLY_AUTHORITY_INQUIRY", "AuthorityInquiry", inquiry.getTicketNumber(), null, message.trim(), null);
        return mapInquiryToDto(inquiry);
    }

    private AirportAuthorityContactDto mapContactToDto(AirportAuthorityContact c) {
        return AirportAuthorityContactDto.builder()
                .id(c.getId())
                .airportCode(c.getAirport().getCode())
                .airportName(c.getAirport().getName())
                .city(c.getAirport().getCity())
                .country(c.getAirport().getCountry())
                .employeeName(c.getEmployeeName())
                .designation(c.getDesignation())
                .department(c.getDepartment())
                .phoneNumber(c.getPhoneNumber())
                .email(c.getEmail())
                .deskLocation(c.getDeskLocation())
                .availability(c.getAvailability())
                .isPrimary(c.getIsPrimary())
                .build();
    }

    private AuthorityInquiryDto mapInquiryToDto(AuthorityInquiry i) {
        List<AuthorityInquiryReplyDto> replies = replyRepository.findByInquiryIdOrderByCreatedAtAsc(i.getId())
                .stream()
                .map(r -> AuthorityInquiryReplyDto.builder()
                        .id(r.getId())
                        .senderUsername(r.getSenderUsername())
                        .senderRole(r.getSenderRole())
                        .message(r.getMessage())
                        .createdAt(r.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        return AuthorityInquiryDto.builder()
                .id(i.getId())
                .ticketNumber(i.getTicketNumber())
                .baggageId(i.getBaggageId())
                .airportCode(i.getAirportCode())
                .contactId(i.getContact().getId())
                .contactEmployeeName(i.getContact().getEmployeeName())
                .contactDesignation(i.getContact().getDesignation())
                .contactPhoneNumber(i.getContact().getPhoneNumber())
                .contactEmail(i.getContact().getEmail())
                .passengerUsername(i.getPassengerUsername())
                .passengerEmail(i.getPassengerEmail())
                .passengerPhone(i.getPassengerPhone())
                .preferredChannel(i.getPreferredChannel())
                .message(i.getMessage())
                .status(i.getStatus())
                .createdAt(i.getCreatedAt())
                .replies(replies)
                .build();
    }
}
