package com.foodbridge.dto.organization;

import com.foodbridge.enums.OrgType;

public class UpdateOrgRequest {
    private String name;
    private OrgType orgType;
    private String regNumber;
    private String address;
    private Double latitude;
    private Double longitude;
    private String contactPhone;
    private String contactEmail;
    private String description;
    private String serviceArea;
    private Integer beneficiaryCapacity;
    private String supportingDocs;

    public UpdateOrgRequest() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public OrgType getOrgType() { return orgType; }
    public void setOrgType(OrgType orgType) { this.orgType = orgType; }

    public String getRegNumber() { return regNumber; }
    public void setRegNumber(String regNumber) { this.regNumber = regNumber; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }

    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getServiceArea() { return serviceArea; }
    public void setServiceArea(String serviceArea) { this.serviceArea = serviceArea; }

    public Integer getBeneficiaryCapacity() { return beneficiaryCapacity; }
    public void setBeneficiaryCapacity(Integer beneficiaryCapacity) { this.beneficiaryCapacity = beneficiaryCapacity; }

    public String getSupportingDocs() { return supportingDocs; }
    public void setSupportingDocs(String supportingDocs) { this.supportingDocs = supportingDocs; }
}
