package com.foodbridge.dto.admin;

public class AdminDashboardStatsDto {
    private long totalUsers;
    private long totalProviders;
    private long totalNgos;
    private long pendingNgoVerifications;
    private long verifiedNgos;
    private long pendingCollectorVerifications;
    private long verifiedCollectors;

    private long totalDonations;
    private long availableDonations;
    private long claimedDonations;
    private long completedDonations;
    private long expiredDonations;
    private long cancelledDonations;

    private double totalQuantityDonated;
    private double totalQuantityDelivered;
    private double deliverySuccessRate;

    public AdminDashboardStatsDto() {}

    public long getTotalUsers() { return totalUsers; }
    public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }

    public long getTotalProviders() { return totalProviders; }
    public void setTotalProviders(long totalProviders) { this.totalProviders = totalProviders; }

    public long getTotalNgos() { return totalNgos; }
    public void setTotalNgos(long totalNgos) { this.totalNgos = totalNgos; }

    public long getPendingNgoVerifications() { return pendingNgoVerifications; }
    public void setPendingNgoVerifications(long pendingNgoVerifications) { this.pendingNgoVerifications = pendingNgoVerifications; }

    public long getVerifiedNgos() { return verifiedNgos; }
    public void setVerifiedNgos(long verifiedNgos) { this.verifiedNgos = verifiedNgos; }

    public long getPendingCollectorVerifications() { return pendingCollectorVerifications; }
    public void setPendingCollectorVerifications(long pendingCollectorVerifications) { this.pendingCollectorVerifications = pendingCollectorVerifications; }

    public long getVerifiedCollectors() { return verifiedCollectors; }
    public void setVerifiedCollectors(long verifiedCollectors) { this.verifiedCollectors = verifiedCollectors; }

    public long getTotalDonations() { return totalDonations; }
    public void setTotalDonations(long totalDonations) { this.totalDonations = totalDonations; }

    public long getAvailableDonations() { return availableDonations; }
    public void setAvailableDonations(long availableDonations) { this.availableDonations = availableDonations; }

    public long getClaimedDonations() { return claimedDonations; }
    public void setClaimedDonations(long claimedDonations) { this.claimedDonations = claimedDonations; }

    public long getCompletedDonations() { return completedDonations; }
    public void setCompletedDonations(long completedDonations) { this.completedDonations = completedDonations; }

    public long getExpiredDonations() { return expiredDonations; }
    public void setExpiredDonations(long expiredDonations) { this.expiredDonations = expiredDonations; }

    public long getCancelledDonations() { return cancelledDonations; }
    public void setCancelledDonations(long cancelledDonations) { this.cancelledDonations = cancelledDonations; }

    public double getTotalQuantityDonated() { return totalQuantityDonated; }
    public void setTotalQuantityDonated(double totalQuantityDonated) { this.totalQuantityDonated = totalQuantityDonated; }

    public double getTotalQuantityDelivered() { return totalQuantityDelivered; }
    public void setTotalQuantityDelivered(double totalQuantityDelivered) { this.totalQuantityDelivered = totalQuantityDelivered; }

    public double getDeliverySuccessRate() { return deliverySuccessRate; }
    public void setDeliverySuccessRate(double deliverySuccessRate) { this.deliverySuccessRate = deliverySuccessRate; }
}
