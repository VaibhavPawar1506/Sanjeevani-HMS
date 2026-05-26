package com.healthcare.management_system.controller;

import com.healthcare.management_system.dto.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/sos")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "SOS", description = "SOS Emergency Panic Button and Ambulance Telemetry stubs")
public class SOSController {

    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'ADMIN', 'RECEPTIONIST', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Object>> getActiveEmergency() {
        // Return success with null data to indicate no active emergency exists
        return ResponseEntity.ok(ApiResponse.success("No active emergency alerts found", null));
    }

    @PostMapping("/trigger")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'ADMIN', 'RECEPTIONIST', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> triggerSOS(@RequestBody Map<String, Object> request) {
        double latitude = request.containsKey("latitude") ? ((Number) request.get("latitude")).doubleValue() : 18.9750;
        double longitude = request.containsKey("longitude") ? ((Number) request.get("longitude")).doubleValue() : 72.8258;

        // Build premium simulated active emergency telemetry response
        Map<String, Object> emergency = new HashMap<>();
        emergency.put("id", 1L);
        emergency.put("latitude", latitude);
        emergency.put("longitude", longitude);
        emergency.put("status", "DISPATCHED");
        emergency.put("allergies", "Penicillin Allergy");
        emergency.put("existingDiseases", "Hypertension (Controlled with Amlodipine)");
        emergency.put("emergencyContact", "Jane Doe (Spouse) - +91-9999999999");

        Map<String, Object> ambulance = new HashMap<>();
        ambulance.put("id", 101L);
        ambulance.put("vehicleNumber", "MH-12-SG-5501");
        ambulance.put("status", "EN_ROUTE");
        // Place the ambulance slightly nearby for simulated live tracking
        ambulance.put("currentLatitude", latitude + 0.005);
        ambulance.put("currentLongitude", longitude + 0.005);
        ambulance.put("driverName", "Ramesh Shinde (Trauma Care Lead)");
        ambulance.put("driverPhone", "+91-9876543210");

        emergency.put("dispatchedAmbulance", ambulance);

        return ResponseEntity.ok(ApiResponse.success("SOS Alert Triggered successfully! Ambulance dispatched.", emergency));
    }
}
