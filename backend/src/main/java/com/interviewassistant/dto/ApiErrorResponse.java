package com.interviewassistant.dto;

import java.time.Instant;

/**
 * Standard error payload returned by the global exception handler.
 */
public record ApiErrorResponse(
        int status,
        String error,
        String message,
        Instant timestamp
) {
}
