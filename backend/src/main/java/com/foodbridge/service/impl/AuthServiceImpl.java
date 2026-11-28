package com.foodbridge.service.impl;

import com.foodbridge.dto.auth.JwtResponse;
import com.foodbridge.dto.auth.LoginRequest;
import com.foodbridge.dto.auth.RegisterRequest;
import com.foodbridge.dto.auth.UserSummaryDto;
import com.foodbridge.entity.CollectorProfile;
import com.foodbridge.entity.Organization;
import com.foodbridge.entity.User;
import com.foodbridge.enums.CollectorStatus;
import com.foodbridge.enums.OrgType;
import com.foodbridge.enums.RoleName;
import com.foodbridge.enums.VerificationStatus;
import com.foodbridge.exception.BadRequestException;
import com.foodbridge.exception.UnauthorizedException;
import com.foodbridge.repository.CollectorProfileRepository;
import com.foodbridge.repository.OrganizationRepository;
import com.foodbridge.repository.UserRepository;
import com.foodbridge.security.JwtTokenProvider;
import com.foodbridge.security.SecurityUtils;
import com.foodbridge.security.UserPrincipal;
import com.foodbridge.service.AuditLogService;
import com.foodbridge.service.AuthService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final CollectorProfileRepository collectorProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final AuditLogService auditLogService;

    public AuthServiceImpl(UserRepository userRepository,
                           OrganizationRepository organizationRepository,
                           CollectorProfileRepository collectorProfileRepository,
                           PasswordEncoder passwordEncoder,
                           JwtTokenProvider tokenProvider,
                           AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.collectorProfileRepository = collectorProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
        this.auditLogService = auditLogService;
    }

    @Override
    @Transactional
    public JwtResponse login(LoginRequest request) {
        String inputEmail = request.getEmail().toLowerCase().trim();
        RoleName requestedRole = request.getRole();

        // 1. Try exact email match
        Optional<User> userOpt = userRepository.findByEmail(inputEmail);

        // 2. If a specific role was requested and either exact match failed or belongs to a different role,
        // check for matching typo variations (e.g. missing or extra .com in @gmail)
        if (requestedRole != null) {
            if (userOpt.isEmpty() || userOpt.get().getRole() != requestedRole) {
                if (inputEmail.endsWith("@gmail.com")) {
                    String altEmail = inputEmail.replace("@gmail.com", "@gmail");
                    Optional<User> altUser = userRepository.findByEmail(altEmail);
                    if (altUser.isPresent() && altUser.get().getRole() == requestedRole) {
                        userOpt = altUser;
                    }
                } else if (inputEmail.endsWith("@gmail")) {
                    String altEmail = inputEmail + ".com";
                    Optional<User> altUser = userRepository.findByEmail(altEmail);
                    if (altUser.isPresent() && altUser.get().getRole() == requestedRole) {
                        userOpt = altUser;
                    }
                }
            }
        }

        User user = userOpt.orElseThrow(() -> new BadRequestException("Invalid email or password"));

        // If a specific role was requested and user's role does not match
        if (requestedRole != null && user.getRole() != requestedRole) {
            String roleName = user.getRole().name().replace("ROLE_", "");
            throw new BadRequestException("This account is registered as a " + roleName +
                    ". Please click the '" + roleName.substring(0, 1) + roleName.substring(1).toLowerCase() +
                    "' button above to sign in.");
        }

        if (!user.isActive()) {
            throw new UnauthorizedException("Your account has been deactivated. Please contact support.");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadRequestException("Invalid email or password");
        }

        UserPrincipal principal = UserPrincipal.create(user);
        String token = tokenProvider.generateToken(principal);

        JwtResponse response = new JwtResponse(token, user.getId(), user.getEmail(), user.getFullName(), user.getRole());

        // Attach organization details if applicable
        organizationRepository.findByUser(user).ifPresent(org -> {
            response.setOrganizationId(org.getId());
            response.setOrganizationName(org.getName());
            response.setVerificationStatus(org.getVerificationStatus());
        });

        // Attach collector details if applicable
        collectorProfileRepository.findByUser(user).ifPresent(col -> {
            response.setCollectorStatus(col.getStatus());
            if (col.getOrganization() != null) {
                response.setOrganizationId(col.getOrganization().getId());
                response.setOrganizationName(col.getOrganization().getName());
            }
        });

        auditLogService.log(user.getEmail(), user.getRole().name(), "USER_LOGIN", "User", user.getId(), "User logged in successfully");

        return response;
    }

    @Override
    @Transactional
    public JwtResponse register(RegisterRequest request) {
        if (request.getRole() == RoleName.ROLE_ADMIN) {
            throw new BadRequestException("Administrator registration is not permitted.");
        }

        String email = request.getEmail().toLowerCase().trim();
        if (userRepository.existsByEmail(email)) {
            throw new BadRequestException("An account with this email address already exists.");
        }

        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName().trim());
        user.setPhone(request.getPhone());
        user.setRole(request.getRole());
        user.setActive(true);
        user = userRepository.save(user);

        final JwtResponse response = new JwtResponse();
        response.setUserId(user.getId());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setRole(user.getRole());

        if (request.getRole() == RoleName.ROLE_PROVIDER || request.getRole() == RoleName.ROLE_NGO) {
            Organization org = new Organization();
            org.setUser(user);
            org.setName(request.getOrgName() != null ? request.getOrgName() : user.getFullName());
            org.setOrgType(request.getOrgType() != null ? request.getOrgType() : 
                    (request.getRole() == RoleName.ROLE_NGO ? OrgType.NGO : OrgType.RESTAURANT));
            org.setRegNumber(request.getRegNumber());
            org.setAddress(request.getAddress() != null ? request.getAddress() : "Address not provided");
            org.setLatitude(request.getLatitude());
            org.setLongitude(request.getLongitude());
            org.setContactPhone(request.getPhone());
            org.setContactEmail(user.getEmail());
            org.setDescription(request.getDescription());
            org.setServiceArea(request.getServiceArea());
            org.setBeneficiaryCapacity(request.getBeneficiaryCapacity());
            org.setSupportingDocs(request.getSupportingDocs());

            // Providers are verified by default; NGOs require admin verification
            if (request.getRole() == RoleName.ROLE_PROVIDER) {
                org.setVerificationStatus(VerificationStatus.VERIFIED);
                org.setVerifiedAt(java.time.LocalDateTime.now());
            } else {
                org.setVerificationStatus(VerificationStatus.PENDING_VERIFICATION);
            }

            org = organizationRepository.save(org);
            response.setOrganizationId(org.getId());
            response.setOrganizationName(org.getName());
            response.setVerificationStatus(org.getVerificationStatus());

        } else if (request.getRole() == RoleName.ROLE_COLLECTOR) {
            CollectorProfile profile = new CollectorProfile();
            profile.setUser(user);
            profile.setDesignation(request.getDesignation() != null ? request.getDesignation() : "Volunteer");
            profile.setIdProofType(request.getIdProofType());
            profile.setIdProofNumber(request.getIdProofNumber());
            profile.setStatus(CollectorStatus.PENDING);

            if (request.getAffiliatedNgoId() != null) {
                java.util.Optional<Organization> ngoOpt = organizationRepository.findById(request.getAffiliatedNgoId());
                if (ngoOpt.isPresent()) {
                    Organization ngo = ngoOpt.get();
                    profile.setOrganization(ngo);
                    response.setOrganizationId(ngo.getId());
                    response.setOrganizationName(ngo.getName());
                }
            }

            profile = collectorProfileRepository.save(profile);
            response.setCollectorStatus(profile.getStatus());
        }

        UserPrincipal principal = UserPrincipal.create(user);
        String token = tokenProvider.generateToken(principal);
        response.setToken(token);

        auditLogService.log(user.getEmail(), user.getRole().name(), "USER_REGISTER", "User", user.getId(), 
                "User registered with role " + user.getRole().name());

        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public UserSummaryDto getCurrentUserProfile() {
        Long userId = SecurityUtils.getCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BadRequestException("User profile not found"));

        UserSummaryDto dto = new UserSummaryDto();
        dto.setId(user.getId());
        dto.setEmail(user.getEmail());
        dto.setFullName(user.getFullName());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole());
        dto.setActive(user.isActive());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }
}
