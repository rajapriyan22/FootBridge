package com.foodbridge.config;

import com.foodbridge.entity.*;
import com.foodbridge.enums.*;
import com.foodbridge.repository.*;
import com.foodbridge.util.OtpGenerator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final CollectorProfileRepository collectorProfileRepository;
    private final DonationRepository donationRepository;
    private final ClaimRepository claimRepository;
    private final PickupAssignmentRepository pickupAssignmentRepository;
    private final NotificationRepository notificationRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           OrganizationRepository organizationRepository,
                           CollectorProfileRepository collectorProfileRepository,
                           DonationRepository donationRepository,
                           ClaimRepository claimRepository,
                           PickupAssignmentRepository pickupAssignmentRepository,
                           NotificationRepository notificationRepository,
                           AuditLogRepository auditLogRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.collectorProfileRepository = collectorProfileRepository;
        this.donationRepository = donationRepository;
        this.claimRepository = claimRepository;
        this.pickupAssignmentRepository = pickupAssignmentRepository;
        this.notificationRepository = notificationRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            logger.info("Database already seeded with demo data. Skipping initialization.");
            return;
        }

        logger.info("Initializing FoodBridge demo dataset...");

        // 1. Admin
        User admin = new User("admin@foodbridge.org", passwordEncoder.encode("Admin@123"), "Elena Vance (Platform Admin)", "+91 98765 00001", RoleName.ROLE_ADMIN);
        admin = userRepository.save(admin);

        // 2. Providers
        User providerUser1 = new User("provider@hotel.com", passwordEncoder.encode("Provider@123"), "Chef Marcus Sterling", "+91 98111 22334", RoleName.ROLE_PROVIDER);
        providerUser1 = userRepository.save(providerUser1);

        Organization providerOrg1 = new Organization();
        providerOrg1.setUser(providerUser1);
        providerOrg1.setName("Grand Palace Hotel & Banquets");
        providerOrg1.setOrgType(OrgType.HOTEL);
        providerOrg1.setRegNumber("DEL-HOTEL-2021-892");
        providerOrg1.setAddress("Grand Palace Hotel, Connaught Place, New Delhi");
        providerOrg1.setLatitude(28.6315);
        providerOrg1.setLongitude(77.2167);
        providerOrg1.setContactPhone("+91 98111 22334");
        providerOrg1.setContactEmail("surplus@grandpalace.com");
        providerOrg1.setDescription("5-star luxury hospitality generating regular surplus from evening banquet conferences and buffets.");
        providerOrg1.setVerificationStatus(VerificationStatus.VERIFIED);
        providerOrg1.setVerifiedAt(LocalDateTime.now().minusDays(30));
        providerOrg1 = organizationRepository.save(providerOrg1);

        User providerUser2 = new User("bakery@foodbridge.com", passwordEncoder.encode("Provider@123"), "Aarav Gupta", "+91 98222 33445", RoleName.ROLE_PROVIDER);
        providerUser2 = userRepository.save(providerUser2);

        Organization providerOrg2 = new Organization();
        providerOrg2.setUser(providerUser2);
        providerOrg2.setName("City Artisan Bakery & Cafe");
        providerOrg2.setOrgType(OrgType.BAKERY);
        providerOrg2.setRegNumber("DEL-BAKE-2022-441");
        providerOrg2.setAddress("42 Market Street, Khan Market, New Delhi");
        providerOrg2.setLatitude(28.5985);
        providerOrg2.setLongitude(77.2285);
        providerOrg2.setContactPhone("+91 98222 33445");
        providerOrg2.setContactEmail("contact@cityartisan.com");
        providerOrg2.setDescription("Organic sourdough, whole grain breads, muffins, and evening pastry surplus.");
        providerOrg2.setVerificationStatus(VerificationStatus.VERIFIED);
        providerOrg2.setVerifiedAt(LocalDateTime.now().minusDays(20));
        providerOrg2 = organizationRepository.save(providerOrg2);

        User providerUser3 = new User("mess@campus.edu", passwordEncoder.encode("Provider@123"), "Sunita Mehra", "+91 98333 44556", RoleName.ROLE_PROVIDER);
        providerUser3 = userRepository.save(providerUser3);

        Organization providerOrg3 = new Organization();
        providerOrg3.setUser(providerUser3);
        providerOrg3.setName("Apex University Hostel Mess");
        providerOrg3.setOrgType(OrgType.HOSTEL);
        providerOrg3.setRegNumber("CAMPUS-MESS-09");
        providerOrg3.setAddress("Block B, Apex University Campus, South Ex, New Delhi");
        providerOrg3.setLatitude(28.5714);
        providerOrg3.setLongitude(77.2215);
        providerOrg3.setContactPhone("+91 98333 44556");
        providerOrg3.setContactEmail("mess@apexuniversity.edu");
        providerOrg3.setDescription("University dining facility preparing nutritious batch meals daily.");
        providerOrg3.setVerificationStatus(VerificationStatus.VERIFIED);
        providerOrg3.setVerifiedAt(LocalDateTime.now().minusDays(10));
        providerOrg3 = organizationRepository.save(providerOrg3);

        // 3. NGOs
        User ngoUser1 = new User("hope@kitchen.org", passwordEncoder.encode("Ngo@123"), "Sister Martha & Team", "+91 98444 55667", RoleName.ROLE_NGO);
        ngoUser1 = userRepository.save(ngoUser1);

        Organization ngoOrg1 = new Organization();
        ngoOrg1.setUser(ngoUser1);
        ngoOrg1.setName("Hope Community Kitchen");
        ngoOrg1.setOrgType(OrgType.COMMUNITY_KITCHEN);
        ngoOrg1.setRegNumber("NGO-TRUST-88901");
        ngoOrg1.setAddress("14 Relief Road, Nizamuddin East, New Delhi");
        ngoOrg1.setLatitude(28.5892);
        ngoOrg1.setLongitude(77.2483);
        ngoOrg1.setContactPhone("+91 98444 55667");
        ngoOrg1.setContactEmail("help@hopekitchen.org");
        ngoOrg1.setDescription("Serving hot, nourishing meals to over 250 daily wage workers and urban homeless communities daily.");
        ngoOrg1.setServiceArea("Central & South Delhi");
        ngoOrg1.setBeneficiaryCapacity(250);
        ngoOrg1.setSupportingDocs("Registration Certificate 80G/12A and FCRA valid through 2028");
        ngoOrg1.setVerificationStatus(VerificationStatus.VERIFIED);
        ngoOrg1.setVerifiedAt(LocalDateTime.now().minusDays(25));
        ngoOrg1.setVerificationNotes("Official 80G tax exemption, FCRA compliance, and food safety standards verified by FoodBridge Trust Authority.");
        ngoOrg1 = organizationRepository.save(ngoOrg1);

        User ngoUser2 = new User("care@shelter.org", passwordEncoder.encode("Ngo@123"), "Rajesh Kumar", "+91 98555 66778", RoleName.ROLE_NGO);
        ngoUser2 = userRepository.save(ngoUser2);

        Organization ngoOrg2 = new Organization();
        ngoOrg2.setUser(ngoUser2);
        ngoOrg2.setName("Shelter Care Foundation");
        ngoOrg2.setOrgType(OrgType.SHELTER);
        ngoOrg2.setRegNumber("DL-SOC-2023-118");
        ngoOrg2.setAddress("88 Harmony Enclave, Lajpat Nagar, New Delhi");
        ngoOrg2.setLatitude(28.5677);
        ngoOrg2.setLongitude(77.2433);
        ngoOrg2.setContactPhone("+91 98555 66778");
        ngoOrg2.setContactEmail("admin@sheltercare.org");
        ngoOrg2.setDescription("Night shelter and care center for youth, seniors, and disadvantaged families.");
        ngoOrg2.setServiceArea("South Delhi");
        ngoOrg2.setBeneficiaryCapacity(120);
        ngoOrg2.setSupportingDocs("Society Registration Certificate #DL-SOC-2023-118");
        ngoOrg2.setVerificationStatus(VerificationStatus.PENDING_VERIFICATION);
        ngoOrg2.setVerificationNotes("Application under administrative review. Pending verification of municipal sanitary certificate.");
        ngoOrg2 = organizationRepository.save(ngoOrg2);

        // 4. Collectors
        User collectorUser1 = new User("alex@collector.com", passwordEncoder.encode("Collector@123"), "Alex Rivera", "+91 98666 77889", RoleName.ROLE_COLLECTOR);
        collectorUser1 = userRepository.save(collectorUser1);

        CollectorProfile collector1 = new CollectorProfile();
        collector1.setUser(collectorUser1);
        collector1.setOrganization(ngoOrg1);
        collector1.setDesignation("Lead Logistics Volunteer");
        collector1.setIdProofType("Driving License");
        collector1.setIdProofNumber("DL-0420190038812");
        collector1.setStatus(CollectorStatus.APPROVED);
        collector1.setApprovalNotes("Approved by Hope Community Kitchen logistics lead. Inspected vehicle and thermal food containers.");
        collector1 = collectorProfileRepository.save(collector1);

        User collectorUser2 = new User("samir@collector.com", passwordEncoder.encode("Collector@123"), "Samir Patel", "+91 98777 88990", RoleName.ROLE_COLLECTOR);
        collectorUser2 = userRepository.save(collectorUser2);

        CollectorProfile collector2 = new CollectorProfile();
        collector2.setUser(collectorUser2);
        collector2.setOrganization(ngoOrg1);
        collector2.setDesignation("Community Volunteer Driver");
        collector2.setIdProofType("Govt Aadhaar");
        collector2.setIdProofNumber("XXXX-XXXX-9912");
        collector2.setStatus(CollectorStatus.PENDING);
        collector2.setApprovalNotes("Newly registered volunteer. Pending identity document verification.");
        collector2 = collectorProfileRepository.save(collector2);

        // 5. Pre-seeded Donations spanning lifecycle
        // Donation 1: AVAILABLE
        Donation d1 = new Donation();
        d1.setProviderOrganization(providerOrg1);
        d1.setFoodName("Surplus Banquet Dinner Buffet (Paneer Makhani, Jeera Pulao, Dal Makhani)");
        d1.setCategory(FoodCategory.COOKED_MEALS);
        d1.setFoodType(FoodType.VEGETARIAN);
        d1.setQuantity(60.0);
        d1.setUnit(QuantityUnit.SERVINGS);
        d1.setPreparationTime(LocalDateTime.now().minusHours(2));
        d1.setAvailableFrom(LocalDateTime.now().minusHours(1));
        d1.setPickupDeadline(LocalDateTime.now().plusHours(4));
        d1.setStorageRequirements("Packed in insulated food containers at 65°C. Immediate consumption or refrigeration advised.");
        d1.setDescription("High quality buffet surplus from annual corporate symposium. Packed into food-grade hot casseroles immediately after service.");
        d1.setPickupAddress("Grand Palace Hotel Service Gate 2, Connaught Place, New Delhi");
        d1.setLatitude(28.6315);
        d1.setLongitude(77.2167);
        d1.setStatus(DonationStatus.AVAILABLE);
        donationRepository.save(d1);

        // Donation 2: AVAILABLE
        Donation d2 = new Donation();
        d2.setProviderOrganization(providerOrg2);
        d2.setFoodName("Freshly Baked Artisan Baguettes & Sourdough Loaves");
        d2.setCategory(FoodCategory.BAKERY_BREAD);
        d2.setFoodType(FoodType.VEGAN);
        d2.setQuantity(35.0);
        d2.setUnit(QuantityUnit.PACKETS);
        d2.setPreparationTime(LocalDateTime.now().minusHours(5));
        d2.setAvailableFrom(LocalDateTime.now().minusHours(1));
        d2.setPickupDeadline(LocalDateTime.now().plusHours(8));
        d2.setStorageRequirements("Room temperature, dry cool storage.");
        d2.setDescription("Fresh artisan bread baked this morning. Unsold evening retail surplus in sanitary paper packaging.");
        d2.setPickupAddress("42 Market Street, Khan Market, New Delhi");
        d2.setLatitude(28.5985);
        d2.setLongitude(77.2285);
        d2.setStatus(DonationStatus.AVAILABLE);
        donationRepository.save(d2);

        // Donation 3: CLAIMED
        Donation d3 = new Donation();
        d3.setProviderOrganization(providerOrg2);
        d3.setFoodName("Organic Farm Apples, Bananas & Seasonal Oranges");
        d3.setCategory(FoodCategory.RAW_PRODUCE);
        d3.setFoodType(FoodType.VEGAN);
        d3.setQuantity(30.0);
        d3.setUnit(QuantityUnit.KG);
        d3.setPreparationTime(LocalDateTime.now().minusHours(6));
        d3.setAvailableFrom(LocalDateTime.now().minusHours(2));
        d3.setPickupDeadline(LocalDateTime.now().plusHours(5));
        d3.setStorageRequirements("Cool dry place");
        d3.setDescription("Fresh surplus fruit crates received from farmer partner. Ripe and ready for distribution.");
        d3.setPickupAddress("42 Market Street, Khan Market, New Delhi");
        d3.setLatitude(28.5985);
        d3.setLongitude(77.2285);
        d3.setStatus(DonationStatus.CLAIMED);
        d3 = donationRepository.save(d3);

        Claim c3 = new Claim();
        c3.setDonation(d3);
        c3.setNgoOrganization(ngoOrg1);
        c3.setClaimQuantity(30.0);
        c3.setStatus(ClaimStatus.ACTIVE);
        c3.setNotes("Will be distributed to children at evening nutrition center.");
        claimRepository.save(c3);

        // Donation 4: PICKUP_ASSIGNED with real OTP
        Donation d4 = new Donation();
        d4.setProviderOrganization(providerOrg3);
        d4.setFoodName("Campus Mess Cooked Meal: Mixed Veg Khichdi & Tomato Soup");
        d4.setCategory(FoodCategory.COOKED_MEALS);
        d4.setFoodType(FoodType.VEGETARIAN);
        d4.setQuantity(45.0);
        d4.setUnit(QuantityUnit.KG);
        d4.setPreparationTime(LocalDateTime.now().minusHours(3));
        d4.setAvailableFrom(LocalDateTime.now().minusHours(1));
        d4.setPickupDeadline(LocalDateTime.now().plusHours(3));
        d4.setStorageRequirements("Hot insulated urns");
        d4.setDescription("Nutritious hostel batch meal surplus. Hot and packed.");
        d4.setPickupAddress("Block B, Apex University Campus, South Ex, New Delhi");
        d4.setLatitude(28.5714);
        d4.setLongitude(77.2215);
        d4.setStatus(DonationStatus.PICKUP_ASSIGNED);
        d4 = donationRepository.save(d4);

        Claim c4 = new Claim();
        c4.setDonation(d4);
        c4.setNgoOrganization(ngoOrg1);
        c4.setClaimQuantity(45.0);
        c4.setStatus(ClaimStatus.ACTIVE);
        c4 = claimRepository.save(c4);

        String otpCode = "582914";
        PickupAssignment p4 = new PickupAssignment();
        p4.setClaim(c4);
        p4.setCollector(collectorUser1);
        p4.setOtpCode(otpCode);
        p4.setOtpHash(OtpGenerator.hashOtp(otpCode));
        p4.setStatus(PickupStatus.ASSIGNED);
        p4.setOtpExpiresAt(d4.getPickupDeadline());
        p4.setNotes("Assigned to Alex Rivera with refrigerated van.");
        pickupAssignmentRepository.save(p4);

        // Donation 5: DELIVERED (feeder for real impact metrics!)
        Donation d5 = new Donation();
        d5.setProviderOrganization(providerOrg1);
        d5.setFoodName("High-Protein Steamed Lentil Rice & Vegetable Medley");
        d5.setCategory(FoodCategory.COOKED_MEALS);
        d5.setFoodType(FoodType.VEGETARIAN);
        d5.setQuantity(75.0);
        d5.setUnit(QuantityUnit.KG);
        d5.setPreparationTime(LocalDateTime.now().minusDays(1).minusHours(4));
        d5.setAvailableFrom(LocalDateTime.now().minusDays(1).minusHours(3));
        d5.setPickupDeadline(LocalDateTime.now().minusDays(1).plusHours(2));
        d5.setStorageRequirements("Food-grade stainless containers");
        d5.setDescription("Banquet meal surplus rescued and redistributed.");
        d5.setPickupAddress("Grand Palace Hotel, Connaught Place, New Delhi");
        d5.setLatitude(28.6315);
        d5.setLongitude(77.2167);
        d5.setStatus(DonationStatus.DELIVERED);
        d5 = donationRepository.save(d5);

        Claim c5 = new Claim();
        c5.setDonation(d5);
        c5.setNgoOrganization(ngoOrg1);
        c5.setClaimQuantity(75.0);
        c5.setStatus(ClaimStatus.COMPLETED);
        c5 = claimRepository.save(c5);

        String completedOtp = "729145";
        PickupAssignment p5 = new PickupAssignment();
        p5.setClaim(c5);
        p5.setCollector(collectorUser1);
        p5.setOtpCode(completedOtp);
        p5.setOtpHash(OtpGenerator.hashOtp(completedOtp));
        p5.setStatus(PickupStatus.DELIVERED);
        p5.setAcceptedAt(LocalDateTime.now().minusDays(1).minusHours(2));
        p5.setCollectedAt(LocalDateTime.now().minusDays(1).minusHours(1));
        p5.setDeliveredAt(LocalDateTime.now().minusDays(1));
        p5.setVerifiedByActorEmail(providerUser1.getEmail());
        p5.setNotes("Delivered in pristine condition to Hope Community Kitchen.");
        pickupAssignmentRepository.save(p5);

        // Notifications
        notificationRepository.save(new Notification(
                providerUser1, "Welcome to FoodBridge!",
                "Your provider account is active. Start posting surplus food donations to make a direct impact.",
                "WELCOME", "/dashboard/create-donation"));

        notificationRepository.save(new Notification(
                ngoUser1, "Organization Verified",
                "Hope Community Kitchen has been officially verified by FoodBridge. You can now browse and claim donations.",
                "VERIFICATION_RESULT", "/dashboard/browse"));

        notificationRepository.save(new Notification(
                collectorUser1, "Pickup Task Ready",
                "You have an active pickup assigned at Apex University Campus. OTP Code: 582914",
                "PICKUP_ASSIGNED", "/dashboard/collector"));

        // Audit Logs
        auditLogRepository.save(new AuditLog("system@foodbridge.org", "SYSTEM", "DATA_SEED", "System", 1L, "Initialized system demo state"));
        auditLogRepository.save(new AuditLog("admin@foodbridge.org", "ROLE_ADMIN", "VERIFICATION_APPROVED", "Organization", ngoOrg1.getId(), "Approved NGO verification for Hope Community Kitchen"));
        auditLogRepository.save(new AuditLog("chef.marcus@hotel.com", "ROLE_PROVIDER", "DONATION_DELIVERED", "Donation", d5.getId(), "Donation successfully delivered to Hope Community Kitchen"));

        logger.info("FoodBridge demo dataset initialization complete! Admin, providers, NGOs, and collectors seeded.");
    }
}
