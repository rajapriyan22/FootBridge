import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  PlusCircle, Utensils, Clock, MapPin, 
  AlertCircle, CheckCircle2, ArrowRight 
} from 'lucide-react';
import api from '../../../services/api';

export const CreateDonationView = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Default times: Prep 1 hr ago, available now, pickup deadline 4 hours from now
  const now = new Date();
  const prepTimeDefault = new Date(now.getTime() - 60 * 60 * 1000).toISOString().slice(0, 16);
  const availableDefault = now.toISOString().slice(0, 16);
  const deadlineDefault = new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString().slice(0, 16);

  const [form, setForm] = useState({
    foodName: '',
    category: 'COOKED_MEALS',
    foodType: 'VEGETARIAN',
    quantity: '',
    unit: 'SERVINGS',
    preparationTime: prepTimeDefault,
    availableFrom: availableDefault,
    pickupDeadline: deadlineDefault,
    storageRequirements: 'Keep hot in insulated thermal containers above 60°C',
    description: '',
    pickupAddress: '',
  });

  useEffect(() => {
    // Pre-populate address from provider organization
    const loadOrg = async () => {
      try {
        const res = await api.get('/organizations/me');
        if (res.data?.data?.address) {
          setForm((prev) => ({ ...prev, pickupAddress: res.data.data.address }));
        }
      } catch (err) {
        console.warn('Could not auto-fill address:', err.message);
      }
    };
    loadOrg();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (Number(form.quantity) <= 0) {
      setError('Quantity must be strictly greater than 0');
      setLoading(false);
      return;
    }

    if (new Date(form.pickupDeadline) <= new Date()) {
      setError('Pickup deadline must be set in the future');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        ...form,
        quantity: Number(form.quantity),
      };
      await api.post('/donations', payload);
      setSuccess(true);
      setTimeout(() => {
        navigate('/dashboard/provider/donations');
      }, 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create donation. Check fields.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Create Surplus Food Donation</h1>
        <p className="text-xs text-slate-500 mt-1">
          Publish edible food surplus for verified NGOs and shelters. Be precise with storage instructions and pickup deadlines.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-xs font-semibold text-rose-700">
          <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <span>Donation published successfully! Redirecting to listings...</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        {/* Section 1: Food Specifics */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
            1. Food Identification
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Food Item Name / Title</label>
            <input
              type="text"
              required
              value={form.foodName}
              onChange={(e) => setForm({ ...form, foodName: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              placeholder="e.g. Banquet Dinner Buffet (Dal Makhani, Rice, Paneer Gravy)"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="COOKED_MEALS">Cooked Meals (Prepared Food)</option>
                <option value="BAKERY_BREAD">Bakery & Bread</option>
                <option value="RAW_PRODUCE">Raw Fruits & Vegetables</option>
                <option value="DAIRY_PRODUCTS">Dairy Products</option>
                <option value="PACKAGED_GOODS">Packaged Dry Goods</option>
                <option value="BEVERAGES">Beverages</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Food Type</label>
              <select
                value={form.foodType}
                onChange={(e) => setForm({ ...form, foodType: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="VEGETARIAN">Vegetarian</option>
                <option value="NON_VEGETARIAN">Non-Vegetarian</option>
                <option value="VEGAN">Vegan</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Quantity (strictly &gt; 0)</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="e.g. 50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Quantity Unit</label>
              <select
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value="SERVINGS">Servings (Individual Portions)</option>
                <option value="KG">Kilograms (Kg)</option>
                <option value="PACKETS">Packets / Boxes</option>
                <option value="LITERS">Liters (L)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Time & Safe Expiry Windows */}
        <div className="space-y-4 pt-2">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
            2. Time & Shelf Life Timing
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Preparation Time</label>
              <input
                type="datetime-local"
                required
                value={form.preparationTime}
                onChange={(e) => setForm({ ...form, preparationTime: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Available From</label>
              <input
                type="datetime-local"
                required
                value={form.availableFrom}
                onChange={(e) => setForm({ ...form, availableFrom: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Pickup Deadline (Future)</label>
              <input
                type="datetime-local"
                required
                value={form.pickupDeadline}
                onChange={(e) => setForm({ ...form, pickupDeadline: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Handling & Location */}
        <div className="space-y-4 pt-2">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
            3. Safe Storage & Pickup Location
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Storage & Handling Requirements</label>
            <input
              type="text"
              value={form.storageRequirements}
              onChange={(e) => setForm({ ...form, storageRequirements: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              placeholder="e.g. Refrigerate at 4°C or consume within 3 hours"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Pickup Address</label>
            <input
              type="text"
              required
              value={form.pickupAddress}
              onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              placeholder="Gate number, kitchen dock, street address"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Description / Preparation Notes</label>
            <textarea
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              placeholder="Additional details regarding ingredients, container packaging, or pickup instructions..."
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/dashboard/provider')}
            className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition shadow-md shadow-emerald-600/20 flex items-center gap-2 ${
              loading ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {loading ? 'Publishing...' : 'Publish Food Surplus'} <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
