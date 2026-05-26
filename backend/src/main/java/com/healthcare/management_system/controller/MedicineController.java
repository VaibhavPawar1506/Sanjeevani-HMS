package com.healthcare.management_system.controller;

import com.healthcare.management_system.dto.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/medicines")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Medicines", description = "Pharmacy Medicine Catalog APIs")
public class MedicineController {

    private static final List<MedicineMock> MEDICINES_CATALOG = new ArrayList<>();

    static {
        MEDICINES_CATALOG.add(new MedicineMock(
                1L,
                "Dolo 650 Tablet",
                "Paracetamol 650mg",
                "Micro Labs Ltd",
                "Tablets",
                "Dolo 650 Tablet helps relieve pain and fever by blocking the release of certain chemical messengers responsible for pain and fever.",
                false,
                120,
                30.0,
                35.0
        ));
        MEDICINES_CATALOG.add(new MedicineMock(
                2L,
                "Novamox 500 Capsule",
                "Amoxicillin 500mg",
                "Cipla Ltd",
                "Capsules",
                "Novamox 500 Capsule is a penicillin-type antibiotic used to treat a variety of bacterial infections.",
                true,
                85,
                120.0,
                145.0
        ));
        MEDICINES_CATALOG.add(new MedicineMock(
                3L,
                "Benadryl Cough Syrup 150ml",
                "Diphenhydramine",
                "Johnson & Johnson",
                "Syrups",
                "Benadryl Cough Syrup provides fast relief from cough, throat irritation, and runny nose.",
                false,
                64,
                105.0,
                115.0
        ));
        MEDICINES_CATALOG.add(new MedicineMock(
                4L,
                "Combiflam Tablet",
                "Ibuprofen + Paracetamol",
                "Sanofi India Ltd",
                "Tablets",
                "Combiflam Tablet contains two painkiller medicines. They work together to reduce pain, fever, and inflammation.",
                false,
                200,
                45.0,
                48.0
        ));
        MEDICINES_CATALOG.add(new MedicineMock(
                5L,
                "Vicks Vaporub 50g",
                "Menthol + Camphor + Eucalyptus Oil",
                "Procter & Gamble",
                "Ointments",
                "Vicks Vaporub is used for relief from nasal congestion, sore throat, and cough associated with common cold.",
                false,
                95,
                155.0,
                160.0
        ));
        MEDICINES_CATALOG.add(new MedicineMock(
                6L,
                "Lantus Solostar Disposable Pen",
                "Insulin Glargine 100IU/ml",
                "Sanofi India Ltd",
                "Injections",
                "Lantus Solostar is a long-acting type of insulin used to treat type 1 and type 2 diabetes mellitus.",
                true,
                25,
                1450.0,
                1620.0
        ));
        MEDICINES_CATALOG.add(new MedicineMock(
                7L,
                "Dr. Trust Digital Thermometer",
                "Body Temperature Scanner",
                "Nureca Ltd",
                "Devices",
                "Dr. Trust Digital Thermometer provides quick, highly accurate readings of human body temperature.",
                false,
                40,
                280.0,
                350.0
        ));
        MEDICINES_CATALOG.add(new MedicineMock(
                8L,
                "ORSL Apple Rehydration Drink 200ml",
                "Electrolytes + Vitamin C",
                "Johnson & Johnson",
                "Wellness",
                "ORSL Apple Drink is an electrolyte drink that helps restore lost water and energy in the body.",
                false,
                150,
                40.0,
                42.0
        ));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'ADMIN', 'RECEPTIONIST', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAllMedicines(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size) {
        
        Map<String, Object> response = new HashMap<>();
        response.put("content", MEDICINES_CATALOG);
        response.put("totalElements", MEDICINES_CATALOG.size());
        response.put("totalPages", 1);
        response.put("size", size);
        response.put("number", page);
        
        return ResponseEntity.ok(ApiResponse.success("Medicines retrieved successfully", response));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR', 'ADMIN', 'RECEPTIONIST', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<MedicineMock>> getMedicineById(@PathVariable Long id) {
        for (MedicineMock medicine : MEDICINES_CATALOG) {
            if (medicine.getId().equals(id)) {
                return ResponseEntity.ok(ApiResponse.success("Medicine details retrieved successfully", medicine));
            }
        }
        return ResponseEntity.status(404).body(ApiResponse.error("Medicine not found with id: " + id));
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MedicineMock {
        private Long id;
        private String name;
        private String genericName;
        private String manufacturer;
        private String category;
        private String description;
        private boolean prescriptionRequired;
        private int stock;
        private double price;
        private double mrp;
    }
}
