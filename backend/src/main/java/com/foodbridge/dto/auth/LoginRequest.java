package com.foodbridge.dto.auth;

import com.foodbridge.enums.RoleName;
import jakarta.validation.constraints.NotBlank;

public class LoginRequest {
    @NotBlank(message = "Email is required")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;

    private RoleName role;

    public LoginRequest() {}

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public RoleName getRole() { return role; }
    public void setRole(RoleName role) { this.role = role; }
}
