package com.foodbridge.service;

import com.foodbridge.dto.auth.JwtResponse;
import com.foodbridge.dto.auth.LoginRequest;
import com.foodbridge.dto.auth.RegisterRequest;
import com.foodbridge.dto.auth.UserSummaryDto;

public interface AuthService {
    JwtResponse login(LoginRequest request);
    JwtResponse register(RegisterRequest request);
    UserSummaryDto getCurrentUserProfile();
}
