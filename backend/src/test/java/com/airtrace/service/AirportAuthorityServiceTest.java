package com.airtrace.service;

import com.airtrace.dto.AirportAuthorityContactDto;
import com.airtrace.dto.AuthorityContactRequest;
import com.airtrace.dto.AuthorityInquiryDto;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class AirportAuthorityServiceTest {

    @Autowired
    private AirportAuthorityService authorityService;

    @Test
    public void testSeededContactsByAirport() {
        List<AirportAuthorityContactDto> delContacts = authorityService.getContacts("DEL");
        assertFalse(delContacts.isEmpty());
        assertTrue(delContacts.stream().allMatch(c -> "DEL".equals(c.getAirportCode())));
        assertTrue(delContacts.stream().anyMatch(c -> c.getPhoneNumber() != null && !c.getPhoneNumber().isBlank()));
        assertTrue(delContacts.stream().anyMatch(c -> c.getEmail() != null && c.getEmail().contains("@")));

        List<AirportAuthorityContactDto> bomContacts = authorityService.getContacts("BOM");
        assertFalse(bomContacts.isEmpty());
        assertNotEquals(delContacts.get(0).getPhoneNumber(), bomContacts.get(0).getPhoneNumber());
    }

    @Test
    public void testGetContactsForBaggageRouteAndSubmitInquiry() {
        List<AirportAuthorityContactDto> routeContacts = authorityService.getContactsForBaggage("AT-BAG-2026-PRERNA01");
        assertFalse(routeContacts.isEmpty());
        assertTrue(routeContacts.stream().anyMatch(c -> "DEL".equals(c.getAirportCode())));
        assertTrue(routeContacts.stream().anyMatch(c -> "DXB".equals(c.getAirportCode())));

        AuthorityContactRequest req = new AuthorityContactRequest(
                routeContacts.get(0).getId(),
                "AT-BAG-2026-PRERNA01",
                "+91-9876543210",
                "BOTH",
                "Bag has not arrived at carousel."
        );
        AuthorityInquiryDto inquiry = authorityService.submitInquiry(req, "prerna", "ROLE_PASSENGER");
        assertNotNull(inquiry.getTicketNumber());
        assertTrue(inquiry.getTicketNumber().startsWith("ESC-"));
        assertEquals("SUBMITTED", inquiry.getStatus());

        List<AuthorityInquiryDto> myInquiries = authorityService.getInquiries("prerna", false);
        assertTrue(myInquiries.stream().anyMatch(i -> i.getTicketNumber().equals(inquiry.getTicketNumber())));
    }
}
