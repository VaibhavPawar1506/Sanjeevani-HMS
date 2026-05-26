package com.healthcare.management_system.controller;

import com.healthcare.management_system.dto.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/queue")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Queue", description = "Live Queue Telemetry stubs")
public class QueueController {

    @GetMapping("/active/{patientId}")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'ADMIN', 'RECEPTIONIST', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<Object>>> getActiveToken(@PathVariable Long patientId) {
        // Return an empty list of active tokens to indicate no active queue token currently exists
        return ResponseEntity.ok(ApiResponse.success("Active queue tokens retrieved successfully", new ArrayList<>()));
    }

    @GetMapping("/sessions/{sessionId}/tokens")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'ADMIN', 'RECEPTIONIST', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<Object>>> getSessionTokens(@PathVariable Long sessionId) {
        // Return empty list of session tokens by default
        return ResponseEntity.ok(ApiResponse.success("Session tokens retrieved successfully", new ArrayList<>()));
    }

    @GetMapping("/sessions")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'ADMIN', 'RECEPTIONIST', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<Object>>> getSessions(
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) String date) {
        // Return empty list of sessions by default
        return ResponseEntity.ok(ApiResponse.success("Queue sessions retrieved successfully", new ArrayList<>()));
    }
}
