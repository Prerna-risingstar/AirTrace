package com.airtrace.statemachine;

import com.airtrace.entity.enums.BaggageStatus;
import com.airtrace.entity.enums.EventType;
import com.airtrace.exception.InvalidStateTransitionException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class BaggageStateMachineTest {

    private BaggageStateMachine stateMachine;

    @BeforeEach
    public void setUp() {
        stateMachine = new BaggageStateMachine();
    }

    @Test
    public void testValidTransition_CreatedToCheckedIn() {
        assertTrue(stateMachine.isValidTransition(BaggageStatus.CREATED, BaggageStatus.CHECKED_IN));
        BaggageStatus next = stateMachine.determineNextStatus(EventType.BAG_CHECKED_IN, BaggageStatus.CREATED);
        assertEquals(BaggageStatus.CHECKED_IN, next);
    }

    @Test
    public void testValidSequence_FullJourney() {
        BaggageStatus current = BaggageStatus.CREATED;
        
        current = stateMachine.determineNextStatus(EventType.BAG_CHECKED_IN, current);
        assertEquals(BaggageStatus.CHECKED_IN, current);

        current = stateMachine.determineNextStatus(EventType.SECURITY_SCANNED, current);
        assertEquals(BaggageStatus.SECURITY_SCREENING, current);

        current = stateMachine.determineNextStatus(EventType.SORTED, current);
        assertEquals(BaggageStatus.SORTED, current);

        current = stateMachine.determineNextStatus(EventType.LOADED, current);
        assertEquals(BaggageStatus.LOADED, current);

        current = stateMachine.determineNextStatus(EventType.DEPARTED, current);
        assertEquals(BaggageStatus.IN_TRANSIT, current);

        current = stateMachine.determineNextStatus(EventType.ARRIVED, current);
        assertEquals(BaggageStatus.ARRIVED, current);

        current = stateMachine.determineNextStatus(EventType.UNLOADED, current);
        assertEquals(BaggageStatus.UNLOADED, current);

        current = stateMachine.determineNextStatus(EventType.CLAIMED, current);
        assertEquals(BaggageStatus.CLAIMED, current);
    }

    @Test
    public void testInvalidTransition_CheckedInToClaimed_ShouldFail() {
        assertFalse(stateMachine.isValidTransition(BaggageStatus.CHECKED_IN, BaggageStatus.CLAIMED));
        assertThrows(InvalidStateTransitionException.class, () -> {
            stateMachine.determineNextStatus(EventType.CLAIMED, BaggageStatus.CHECKED_IN);
        });
    }

    @Test
    public void testInvalidTransition_SecurityScreeningToCreated_ShouldFail() {
        assertFalse(stateMachine.isValidTransition(BaggageStatus.SECURITY_SCREENING, BaggageStatus.CREATED));
    }
}
