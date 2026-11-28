# FoodBridge — Smart Food Surplus Rescue & Redistribution Platform

[![Java](https://img.shields.io/badge/Java-21-orange.svg)](https://openjdk.org/projects/jdk/21/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.3-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-purple.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8.svg)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

FoodBridge is a full-stack, enterprise-grade web application engineered to bridge the gap between commercial surplus food providers (hotels, restaurants, banquet halls, caterers, university messes) and verified non-governmental organizations (NGOs, community kitchens, shelters).

Designed with robust security, transactional claiming concurrency control, physical custody verification via SHA-256 hashed 6-digit OTPs, smart matching heuristics, and live impact telemetry.

---

## Architecture Overview

```
                      +---------------------------------------+
                      |       React 18 + Vite Frontend        |
                      |  Tailwind CSS + Lucide + Context API  |
                      +-------------------+-------------------+
                                          | REST + JWT Bearer
                                          v
                      +---------------------------------------+
                      |     Spring Boot 3.2.3 Backend (Java 21)|
                      |---------------------------------------|
                      |  Security (Stateless JWT, BCrypt, RBAC)|
                      |  Controllers & OpenAPI REST Contracts |
                      |  Service Layer (Business & State M/C) |
                      |  Optimistic Locking (@Version)        |
                      |  Smart Matching Heuristic Engine      |
                      |  Cryptographic OTP Engine (SHA-256)   |
                      +-------------------+-------------------+
                                          | Spring Data JPA
                                          v
                      +---------------------------------------+
                      |       Relational Persistence Engine   |
                      |  - MySQL 8.x / Local Dev H2 Compatibility|
                      +---------------------------------------+
```

---

## Key Features & Engineering Highlights

### 1. Multi-Role RBAC (4 Distinct Personas)
- **PROVIDER (Hotels, Restaurants, Messes):** Post food surplus with quantity, shelf-life, dietary tags, pickup deadline, and geolocation. Handover custody via 6-digit OTP verification.
- **NGO (Shelters, Community Kitchens):** Submit verification documentation, explore surplus inventory, claim donations with concurrency protection, and dispatch authorized collectors.
- **COLLECTOR (Field Drivers & Volunteers):** Submit identity proofs, request NGO affiliation, accept assigned transit routes, present secure OTPs to donors, and confirm final drop-off.
- **ADMIN (Platform Oversight):** Vet NGO legal documentation, review collector onboarding, audit security logs, monitor real-time redistribution metrics.

### 2. Transaction-Safe Claiming & Concurrency Protection
- Enforces strict database transaction isolation and JPA `@Version` optimistic locking to prevent race conditions when multiple recipient organizations attempt to claim the same surplus listing simultaneously.
- State transitions follow a strict finite state machine: `AVAILABLE` -> `CLAIMED` -> `PICKUP_ASSIGNED` -> `COLLECTED` -> `DELIVERED`.

### 3. Cryptographic Pickup OTP Security (Physical Custody Transfer)
- Handover authentication utilizes a high-entropy 6-digit numerical token generated via `java.security.SecureRandom`.
- Only the SHA-256 hash digest is validated at verification time; brute-force attacks are thwarted with a maximum 5-attempt retry threshold and deadline expiry enforcement.
- Plaintext OTP tokens are restricted exclusively to the assigned collector's mobile device and authorized donor console.

### 4. Smart Matching Heuristic Algorithm
- Automatically computes compatibility scores between surplus listings and recipient organizations using a weighted multi-factor heuristic:
  $$\text{Score} = 0.4 \times \text{Proximity (Haversine)} + 0.3 \times \text{Capacity Match} + 0.3 \times \text{Perishability Urgency}$$
- Directs time-sensitive hot meals to nearby high-capacity community kitchens to eliminate spoilages.

### 5. Live Impact Telemetry
- Unlike static mock dashboards, all impact indicators (Total Kg Rescued, Meals Provided, Landfill Methane/CO2 Avoidance) are computed dynamically through SQL aggregations across completed deliveries.

---

## Pre-Seeded Demo Accounts

The application automatically seeds a comprehensive test dataset on startup via `DataInitializer`:

| Role | Email | Password | Organization / Persona |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin@foodbridge.org` | `Admin@123` | FoodBridge Head Admin |
| **PROVIDER** | `provider@hotel.com` | `Provider@123` | Grand Palace Hotel & Convention Centre |
| **PROVIDER** | `bakery@foodbridge.com` | `Provider@123` | Artisan Bakers Collective |
| **NGO** | `hope@kitchen.org` | `Ngo@123` | Hope Community Kitchen |
| **NGO** | `care@shelter.org` | `Ngo@123` | Care & Warmth Shelter Foundation |
| **COLLECTOR**| `alex@collector.com` | `Collector@123` | Alex Rivera (Approved Driver - Hope Kitchen) |
| **COLLECTOR**| `samir@collector.com` | `Collector@123` | Samir Patel (Approved Driver - Care Shelter) |

> **Pro Tip:** The frontend login screen features **1-Click Quick Demo Buttons** for each role to facilitate instant evaluator demonstrations without manual typing.

---

## Quick Start Guide

### Prerequisites
- **Java:** OpenJDK 21 or higher
- **Node.js:** v18.x or higher & npm
- **Database:** Runs out-of-the-box using the embedded H2 database (MySQL mode) with zero configuration. Can seamlessly point to a live MySQL instance via profile configuration.

---

### Running the Backend

1. Navigate to the `backend` directory:
   ```powershell
   cd backend
   ```

2. Run with Maven Wrapper:
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```
   *(Or execute the pre-packaged executable jar from the root)*:
   ```powershell
   java -jar backend/target/foodbridge-backend-1.0.0.jar
   ```

3. Backend will start at: `http://localhost:8080`
   - In-memory H2 Console (for debugging): `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:foodbridge`, User: `sa`, Password: blank)
   - To connect to a live MySQL 8 database, run with `--spring.profiles.active=mysql`.

---

### Running the Frontend

1. Navigate to the `frontend` directory:
   ```powershell
   cd frontend
   ```

2. Start the Vite development server:
   ```powershell
   npm run dev
   ```

3. Open your browser at: `http://localhost:5173`

---

## Core API Endpoints

### Public Endpoints
- `GET /api/impact/public` — Live platform social impact metrics
- `GET /api/donations/public` — Catalog of active surplus food listings
- `POST /api/auth/login` — JWT authentication token generation
- `POST /api/auth/register` — Role-based user onboarding

### Provider Operations (`ROLE_PROVIDER`)
- `POST /api/donations` — Create new surplus food listing
- `GET /api/donations/my-donations` — Provider's listed donations
- `POST /api/pickups/verify-otp` — Verify collector's 6-digit OTP code to confirm physical handover

### NGO Operations (`ROLE_NGO`)
- `GET /api/donations/available` — Search, filter, and discover available surplus
- `POST /api/claims` — Claim available surplus listing
- `GET /api/claims/my-claims` — Track active NGO claims
- `GET /api/recommendations/donations/{id}` — Smart matching ranking
- `POST /api/pickups/assign` — Dispatch an approved collector to a claim
- `GET /api/collectors/my-ngo-approved-collectors` — Active affiliated driver pool

### Collector Operations (`ROLE_COLLECTOR`)
- `GET /api/pickups/my-tasks` — Assigned collection itineraries with secure OTP codes
- `POST /api/pickups/confirm-delivery` — Confirm final food receipt and delivery weight

### Administrative Operations (`ROLE_ADMIN`)
- `GET /api/admin/metrics` — High-level platform statistics
- `GET /api/admin/pending-ngos` — Unverified NGO documentation queues
- `POST /api/admin/ngos/{id}/review` — Approve/Reject NGO compliance documents
- `GET /api/admin/audit-logs` — Tamper-evident administrative activity logs

---

## License
MIT License. Created for portfolio and evaluation demonstration.
