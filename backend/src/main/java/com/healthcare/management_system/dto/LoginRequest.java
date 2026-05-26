package com.healthcare.management_system.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginRequest {

    private String email;

    // Support both frontend variations (email and usernameOrEmail)
    private String usernameOrEmail;

    @NotBlank(message = "Password is required")
    private String password;

    @jakarta.validation.constraints.Size(max = 30, message = "Hospital code must be at most 30 characters")
    private String hospitalCode;
}
