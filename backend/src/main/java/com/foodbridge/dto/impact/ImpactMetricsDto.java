package com.foodbridge.dto.impact;

import java.util.Map;

public class ImpactMetricsDto {
    private double totalKgDonated;
    private double totalKgDelivered;
    private long totalMealsRescued;
    private long totalDonationsPosted;
    private long totalDonationsDelivered;
    private long totalProvidersConnected;
    private long totalNgosConnected;
    private long totalPickupsCompleted;
    private double deliverySuccessRate;
    private double co2EmissionsSavedKg; // Calculated ~2.5 kg CO2 saved per kg edible food rescued
    private Map<String, Double> distributionByCategory;
    private boolean isLiveCalculated;

    public ImpactMetricsDto() {}

    public double getTotalKgDonated() { return totalKgDonated; }
    public void setTotalKgDonated(double totalKgDonated) { this.totalKgDonated = totalKgDonated; }

    public double getTotalKgDelivered() { return totalKgDelivered; }
    public void setTotalKgDelivered(double totalKgDelivered) { this.totalKgDelivered = totalKgDelivered; }

    public long getTotalMealsRescued() { return totalMealsRescued; }
    public void setTotalMealsRescued(long totalMealsRescued) { this.totalMealsRescued = totalMealsRescued; }

    public long getTotalDonationsPosted() { return totalDonationsPosted; }
    public void setTotalDonationsPosted(long totalDonationsPosted) { this.totalDonationsPosted = totalDonationsPosted; }

    public long getTotalDonationsDelivered() { return totalDonationsDelivered; }
    public void setTotalDonationsDelivered(long totalDonationsDelivered) { this.totalDonationsDelivered = totalDonationsDelivered; }

    public long getTotalProvidersConnected() { return totalProvidersConnected; }
    public void setTotalProvidersConnected(long totalProvidersConnected) { this.totalProvidersConnected = totalProvidersConnected; }

    public long getTotalNgosConnected() { return totalNgosConnected; }
    public void setTotalNgosConnected(long totalNgosConnected) { this.totalNgosConnected = totalNgosConnected; }

    public long getTotalPickupsCompleted() { return totalPickupsCompleted; }
    public void setTotalPickupsCompleted(long totalPickupsCompleted) { this.totalPickupsCompleted = totalPickupsCompleted; }

    public double getDeliverySuccessRate() { return deliverySuccessRate; }
    public void setDeliverySuccessRate(double deliverySuccessRate) { this.deliverySuccessRate = deliverySuccessRate; }

    public double getCo2EmissionsSavedKg() { return co2EmissionsSavedKg; }
    public void setCo2EmissionsSavedKg(double co2EmissionsSavedKg) { this.co2EmissionsSavedKg = co2EmissionsSavedKg; }

    public Map<String, Double> getDistributionByCategory() { return distributionByCategory; }
    public void setDistributionByCategory(Map<String, Double> distributionByCategory) { this.distributionByCategory = distributionByCategory; }

    public boolean isLiveCalculated() { return isLiveCalculated; }
    public void setLiveCalculated(boolean liveCalculated) { isLiveCalculated = liveCalculated; }
}
