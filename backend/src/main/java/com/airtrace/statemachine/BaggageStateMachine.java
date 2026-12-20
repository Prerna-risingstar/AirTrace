package com.airtrace.statemachine;

import com.airtrace.entity.enums.BaggageStatus;
import com.airtrace.entity.enums.EventType;
import com.airtrace.exception.InvalidStateTransitionException;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class BaggageStateMachine {

    // Map current status to set of valid next statuses
    private static final Map<BaggageStatus, Set<BaggageStatus>> ALLOWED_TRANSITIONS = new EnumMap<>(BaggageStatus.class);

    // Map event type to resulting BaggageStatus
    private static final Map<EventType, BaggageStatus> EVENT_TO_STATUS = new EnumMap<>(EventType.class);

    static {
        ALLOWED_TRANSITIONS.put(BaggageStatus.CREATED, Set.of(BaggageStatus.CHECKED_IN, BaggageStatus.MISSING, BaggageStatus.DELAYED));
        ALLOWED_TRANSITIONS.put(BaggageStatus.CHECKED_IN, Set.of(BaggageStatus.SECURITY_SCREENING, BaggageStatus.MISSING, BaggageStatus.DELAYED));
        ALLOWED_TRANSITIONS.put(BaggageStatus.SECURITY_SCREENING, Set.of(BaggageStatus.SORTED, BaggageStatus.MISSING, BaggageStatus.DELAYED));
        ALLOWED_TRANSITIONS.put(BaggageStatus.SORTED, Set.of(BaggageStatus.LOADED, BaggageStatus.MISSING, BaggageStatus.DELAYED));
        ALLOWED_TRANSITIONS.put(BaggageStatus.LOADED, Set.of(BaggageStatus.IN_TRANSIT, BaggageStatus.MISSING, BaggageStatus.DELAYED));
        ALLOWED_TRANSITIONS.put(BaggageStatus.IN_TRANSIT, Set.of(BaggageStatus.ARRIVED, BaggageStatus.MISSING, BaggageStatus.DELAYED));
        ALLOWED_TRANSITIONS.put(BaggageStatus.ARRIVED, Set.of(BaggageStatus.UNLOADED, BaggageStatus.SORTED, BaggageStatus.MISSING, BaggageStatus.DELAYED)); // SORTED allowed for transfer bags!
        ALLOWED_TRANSITIONS.put(BaggageStatus.UNLOADED, Set.of(BaggageStatus.READY_FOR_CLAIM, BaggageStatus.CLAIMED, BaggageStatus.SORTED, BaggageStatus.MISSING, BaggageStatus.DELAYED));
        ALLOWED_TRANSITIONS.put(BaggageStatus.READY_FOR_CLAIM, Set.of(BaggageStatus.CLAIMED, BaggageStatus.MISSING, BaggageStatus.DELAYED));
        ALLOWED_TRANSITIONS.put(BaggageStatus.CLAIMED, Collections.emptySet()); // Terminal state
        ALLOWED_TRANSITIONS.put(BaggageStatus.MISSING, Set.of(BaggageStatus.CHECKED_IN, BaggageStatus.SECURITY_SCREENING, BaggageStatus.SORTED, BaggageStatus.UNLOADED, BaggageStatus.READY_FOR_CLAIM));
        ALLOWED_TRANSITIONS.put(BaggageStatus.DELAYED, Set.of(BaggageStatus.SORTED, BaggageStatus.LOADED, BaggageStatus.UNLOADED, BaggageStatus.READY_FOR_CLAIM));

        EVENT_TO_STATUS.put(EventType.BAG_CHECKED_IN, BaggageStatus.CHECKED_IN);
        EVENT_TO_STATUS.put(EventType.SECURITY_SCANNED, BaggageStatus.SECURITY_SCREENING);
        EVENT_TO_STATUS.put(EventType.SORTED, BaggageStatus.SORTED);
        EVENT_TO_STATUS.put(EventType.LOADED, BaggageStatus.LOADED);
        EVENT_TO_STATUS.put(EventType.DEPARTED, BaggageStatus.IN_TRANSIT);
        EVENT_TO_STATUS.put(EventType.ARRIVED, BaggageStatus.ARRIVED);
        EVENT_TO_STATUS.put(EventType.UNLOADED, BaggageStatus.UNLOADED);
        EVENT_TO_STATUS.put(EventType.CLAIMED, BaggageStatus.CLAIMED);
    }

    public boolean isValidTransition(BaggageStatus currentStatus, BaggageStatus newStatus) {
        if (currentStatus == null) {
            return newStatus == BaggageStatus.CREATED || newStatus == BaggageStatus.CHECKED_IN;
        }
        if (currentStatus == newStatus) {
            return true; // Re-scanning same state (e.g. duplicate scan) processed separately by Anomaly Engine
        }
        Set<BaggageStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(currentStatus, Collections.emptySet());
        return allowed.contains(newStatus);
    }

    public BaggageStatus determineNextStatus(EventType eventType, BaggageStatus currentStatus) {
        BaggageStatus targetStatus = EVENT_TO_STATUS.get(eventType);
        if (targetStatus == null) {
            throw new IllegalArgumentException("Unknown event type: " + eventType);
        }

        if (!isValidTransition(currentStatus, targetStatus)) {
            throw new InvalidStateTransitionException(
                String.format("Baggage cannot move from state '%s' to '%s' via event '%s'",
                    currentStatus, targetStatus, eventType)
            );
        }
        return targetStatus;
    }
}
