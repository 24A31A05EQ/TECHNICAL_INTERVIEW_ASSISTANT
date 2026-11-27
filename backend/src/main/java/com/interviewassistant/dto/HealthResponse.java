package com.interviewassistant.dto;

import java.time.Instant;

/**
 * Response payload for the backend health-check endpoint.
 */
public record HealthResponse(
        String status,
        String service,
        Instant timestamp
) {
}
