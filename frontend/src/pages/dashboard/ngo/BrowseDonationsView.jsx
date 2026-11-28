import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, Utensils, Clock, 
  MapPin, Building2, Sparkles, AlertCircle, CheckCircle2, ArrowRight 
} from 'lucide-react';
import api from '../../../services/api';
import { DonationCard } from '../../../components/cards/DonationCard';
import { ConfirmationModal } from '../../../components/common/ConfirmationModal';
import { SmartMatchBadge } from '../../../components/common/SmartMatchBadge';

export const BrowseDonationsView = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [foodType, setFoodType] = useState('');
  const [myOrg, setMyOrg] = useState(null);

  // Claim modal
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [claimNotes, setClaimNotes] = useState('');
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimError, setClaimError] = useState('');

  // Details Modal
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [activeRecommendation, setActiveRecommendation] = useState(null);

  const fetchAvailableDonations = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      if (foodType) params.foodType = foodType;

      const res = await api.get('/donations/available', { params });
      if (res.data?.data) {
        setDonations(res.data.data);
      }
    } catch (err) {
      console.warn('Error fetching available surplus:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyOrg = async () => {
    try {
      const res = await api.get('/organizations/me');
      if (res.data?.data) {
        setMyOrg(res.data.data);
      }
    } catch (err) {
      console.warn('Error fetching NGO profile:', err.message);
    }
  };

  useEffect(() => {
    fetchMyOrg();
  }, []);

  useEffect(() => {
    fetchAvailableDonations();
  }, [category, foodType]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAvailableDonations();
  };

  const handleOpenClaim = (donation) => {
    setSelectedDonation(donation);
    setClaimNotes('Allocated for evening community kitchen meal distribution');
    setClaimError('');
    setClaimModalOpen(true);
  };

  const handleConfirmClaim = async () => {
    if (!selectedDonation) return;
    setClaimLoading(true);
    setClaimError('');

    try {
      await api.post('/claims', {
        donationId: selectedDonation.id,
        quantity: selectedDonation.quantity,
        notes: claimNotes,
      });

      setClaimModalOpen(false);
      fetchAvailableDonations();
      alert(`Successfully claimed ${selectedDonation.foodName}! Please assign an authorized collector.`);
    } catch (err) {
      setClaimError(err.response?.data?.message || 'Failed to claim donation.');
    } finally {
      setClaimLoading(false);
    }
  };

  const handleViewDetails = async (donation) => {
    setSelectedDonation(donation);
    setActiveRecommendation(null);
    setDetailsModalOpen(true);

    try {
      const recRes = await api.get(`/recommendations/donations/${donation.id}`);
      if (recRes.data?.data && recRes.data.data.length > 0) {
        // Find recommendation for this NGO or pick first
        const match = recRes.data.data.find((r) => r.ngoId === myOrg?.id) || recRes.data.data[0];
        setActiveRecommendation(match);
      }
    } catch (err) {
      console.warn('Could not load smart recommendation:', err.message);
    }
  };

  const isVerified = myOrg?.verificationStatus === 'VERIFIED';

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Browse Food Surplus</h1>
          <p className="text-xs text-slate-500 mt-1">
            Discover wholesome surplus food published by partner hotels, restaurants, and campuses.
          </p>
        </div>
        {!isVerified && (
          <div className="text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            Verification required before claiming food
          </div>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search food, cuisine, or donor..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">All Categories</option>
            <option value="COOKED_MEALS">Cooked Meals</option>
            <option value="BAKERY_BREAD">Bakery & Bread</option>
            <option value="RAW_PRODUCE">Raw Produce</option>
            <option value="DAIRY_PRODUCTS">Dairy</option>
            <option value="PACKAGED_GOODS">Packaged Goods</option>
          </select>

          <select
            value={foodType}
            onChange={(e) => setFoodType(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">All Diets</option>
            <option value="VEGETARIAN">Vegetarian</option>
            <option value="VEGAN">Vegan</option>
            <option value="NON_VEGETARIAN">Non-Vegetarian</option>
          </select>

          {(category || foodType || search) && (
            <button
              onClick={() => {
                setCategory('');
                setFoodType('');
                setSearch('');
              }}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 px-2 py-1"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Surplus Grid */}
      {donations.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 text-slate-400">
          <Utensils className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <h4 className="font-bold text-slate-800 text-sm">No available donations matching criteria</h4>
          <p className="text-xs text-slate-400 mt-1">Check back soon as providers post fresh batch surpluses continuously.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {donations.map((d) => (
            <DonationCard
              key={d.id}
              donation={d}
              onClaim={handleOpenClaim}
              onViewDetails={handleViewDetails}
              showClaimBtn={true}
            />
          ))}
        </div>
      )}

      {/* Claim Confirmation Modal */}
      <ConfirmationModal
        isOpen={claimModalOpen}
        onClose={() => setClaimModalOpen(false)}
        onConfirm={handleConfirmClaim}
        title="Confirm Surplus Claim"
        confirmText="Claim Full Donation"
        confirmVariant="emerald"
        loading={claimLoading}
      >
        {selectedDonation && (
          <div className="space-y-4">
            {!isVerified && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>Notice: Your NGO is pending verification. Only verified NGOs can finalize food claims.</span>
              </div>
            )}

            <div className="p-4 bg-slate-50 rounded-xl space-y-2 text-xs border border-slate-100">
              <div className="flex justify-between font-bold text-slate-800">
                <span>{selectedDonation.foodName}</span>
                <span className="text-emerald-600">{selectedDonation.quantity} {selectedDonation.unit}</span>
              </div>
              <p className="text-slate-500">Donor: {selectedDonation.providerOrgName}</p>
              <p className="text-slate-500">Address: {selectedDonation.pickupAddress}</p>
              <p className="text-slate-500">
                Deadline: {new Date(selectedDonation.pickupDeadline).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Redistribution Notes (Optional)</label>
              <input
                type="text"
                value={claimNotes}
                onChange={(e) => setClaimNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            {claimError && (
              <p className="text-xs font-semibold text-rose-600">{claimError}</p>
            )}
          </div>
        )}
      </ConfirmationModal>

      {/* View Details & Smart Recommendation Modal */}
      {detailsModalOpen && selectedDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 space-y-5 border border-slate-100 overflow-hidden">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold text-slate-400">Listing #{selectedDonation.id}</span>
                <h3 className="text-xl font-bold text-slate-900">{selectedDonation.foodName}</h3>
              </div>
              <button
                onClick={() => setDetailsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              <div>
                <span className="text-slate-400 font-medium">Quantity</span>
                <p className="font-bold text-emerald-600 text-sm mt-0.5">{selectedDonation.quantity} {selectedDonation.unit}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Dietary Type</span>
                <p className="font-bold text-slate-800 text-sm mt-0.5">{selectedDonation.foodType?.replace('_', ' ')}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Available From</span>
                <p className="font-bold text-slate-700 text-xs mt-0.5">{new Date(selectedDonation.availableFrom).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Pickup Deadline</span>
                <p className="font-bold text-rose-600 text-xs mt-0.5">{new Date(selectedDonation.pickupDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>

            <div className="text-xs text-slate-600 space-y-1">
              <span className="font-bold text-slate-700 block">Storage Instructions:</span>
              <p className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">{selectedDonation.storageRequirements || 'Room temperature'}</p>
            </div>

            {/* Smart Matching Score Badge */}
            {activeRecommendation && (
              <SmartMatchBadge recommendation={activeRecommendation} />
            )}

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                onClick={() => setDetailsModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>
              {selectedDonation.status === 'AVAILABLE' && (
                <button
                  onClick={() => {
                    setDetailsModalOpen(false);
                    handleOpenClaim(selectedDonation);
                  }}
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs"
                >
                  Proceed to Claim
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
