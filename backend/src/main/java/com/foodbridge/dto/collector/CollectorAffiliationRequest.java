package com.foodbridge.dto.collector;

import jakarta.validation.constraints.NotNull;

public class CollectorAffiliationRequest {

    @NotNull(message = "Organization ID is required")
    private Long organizationId;

    private String designation; // e.g. "Volunteer", "Driver"
    private String idProofType;
    private String idProofNumber;

    public CollectorAffiliationRequest() {}

    public Long getOrganizationId() { return organizationId; }
    public void setOrganizationId(Long organizationId) { this.organizationId = organizationId; }

    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }

    public String getIdProofType() { return idProofType; }
    public void setIdProofType(String idProofType) { this.idProofType = idProofType; }

    public String getIdProofNumber() { return idProofNumber; }
    public void setIdProofNumber(String idProofNumber) { this.idProofNumber = idProofNumber; }
}
