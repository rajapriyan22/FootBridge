import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  HeartHandshake, Utensils, Building2, Truck, 
  ArrowRight, AlertCircle, CheckCircle2, Shield 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole = searchParams.get('role') || 'ROLE_PROVIDER';
  const [selectedRole, setSelectedRole] = useState(
    initialRole === 'PROVIDER' ? 'ROLE_PROVIDER' :
    initialRole === 'NGO' ? 'ROLE_NGO' :
    initialRole === 'COLLECTOR' ? 'ROLE_COLLECTOR' : initialRole
  );

  const [availableNgos, setAvailableNgos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    // Org fields (Provider/NGO)
    orgName: '',
    orgType: 'RESTAURANT',
    regNumber: '',
    address: '',
    serviceArea: '',
    beneficiaryCapacity: 100,
    description: '',
    supportingDocs: '',
    // Collector fields
    designation: 'Volunteer',
    affiliatedNgoId: '',
    idProofType: 'Aadhaar / National ID',
    idProofNumber: '',
  });

  useEffect(() => {
    // Load NGOs for collector selection
    const loadNgos = async () => {
      try {
        const res = await api.get('/organizations/public-ngos');
        if (res.data?.data) {
          setAvailableNgos(res.data.data);
          if (res.data.data.length > 0) {
            setForm((prev) => ({ ...prev, affiliatedNgoId: res.data.data[0].id }));
          }
        }
      } catch (err) {
        console.warn('Could not load NGOs:', err.message);
      }
    };
    loadNgos();
  }, []);

  const handleRoleChange = (role) => {
    setSelectedRole(role);
    if (role === 'ROLE_PROVIDER') {
      setForm((prev) => ({ ...prev, orgType: 'RESTAURANT' }));
    } else if (role === 'ROLE_NGO') {
      setForm((prev) => ({ ...prev, orgType: 'COMMUNITY_KITCHEN' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const payload = {
      ...form,
      role: selectedRole,
      beneficiaryCapacity: Number(form.beneficiaryCapacity),
      affiliatedNgoId: form.affiliatedNgoId ? Number(form.affiliatedNgoId) : null,
    };

    const res = await register(payload);
    setLoading(false);

    if (res.success) {
      if (selectedRole === 'ROLE_PROVIDER') navigate('/dashboard/provider');
      else if (selectedRole === 'ROLE_NGO') navigate('/dashboard/ngo');
      else if (selectedRole === 'ROLE_COLLECTOR') navigate('/dashboard/collector');
      else navigate('/dashboard');
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-500/20">
          <HeartHandshake className="w-7 h-7" />
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Create Your FoodBridge Account
        </h2>
        <p className="text-xs text-slate-500">
          Join our decentralized rescue network. Choose your organization type below.
        </p>
      </div>

      {/* Role Picker Tabs */}
      <div className="grid grid-cols-3 gap-2 bg-slate-200/70 p-1.5 rounded-2xl">
        <button
          type="button"
          onClick={() => handleRoleChange('ROLE_PROVIDER')}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 p-3 rounded-xl text-xs font-bold transition ${
            selectedRole === 'ROLE_PROVIDER'
              ? 'bg-white text-amber-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Utensils className="w-4 h-4 text-amber-600" />
          <span>Food Provider</span>
        </button>

        <button
          type="button"
          onClick={() => handleRoleChange('ROLE_NGO')}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 p-3 rounded-xl text-xs font-bold transition ${
            selectedRole === 'ROLE_NGO'
              ? 'bg-white text-emerald-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Building2 className="w-4 h-4 text-emerald-600" />
          <span>Verified NGO</span>
        </button>

        <button
          type="button"
          onClick={() => handleRoleChange('ROLE_COLLECTOR')}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 p-3 rounded-xl text-xs font-bold transition ${
            selectedRole === 'ROLE_COLLECTOR'
              ? 'bg-white text-blue-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Truck className="w-4 h-4 text-blue-600" />
          <span>Collector</span>
        </button>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs font-semibold text-rose-700">
          <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Registration Form Card */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 border-b border-slate-100 pb-2">
            1. User Account Credentials
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Representative Name</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="Sister Martha / Chef Marcus"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="contact@organization.org"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="+91 98765 43210"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password (min 6 chars)</label>
              <input
                type="password"
                required
                minLength="6"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Role specific section */}
          {(selectedRole === 'ROLE_PROVIDER' || selectedRole === 'ROLE_NGO') && (
            <>
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 border-b border-slate-100 pb-2 pt-3">
                2. Organization Profile
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Organization Name</label>
                  <input
                    type="text"
                    required
                    value={form.orgName}
                    onChange={(e) => setForm({ ...form, orgName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="Grand Palace Hotel / Hope Shelter"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Organization Type</label>
                  <select
                    value={form.orgType}
                    onChange={(e) => setForm({ ...form, orgType: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    {selectedRole === 'ROLE_PROVIDER' ? (
                      <>
                        <option value="RESTAURANT">Restaurant</option>
                        <option value="HOTEL">Hotel & Banquet</option>
                        <option value="HOSTEL">Hostel / Campus Mess</option>
                        <option value="BAKERY">Bakery & Cafe</option>
                        <option value="CAFETERIA">Cafeteria</option>
                        <option value="CATERER">Caterer & Events</option>
                      </>
                    ) : (
                      <>
                        <option value="COMMUNITY_KITCHEN">Community Kitchen</option>
                        <option value="SHELTER">Homeless Shelter</option>
                        <option value="NGO">Charitable NGO / Trust</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Physical Address</label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  placeholder="Street, Area, City"
                />
              </div>

              {selectedRole === 'ROLE_NGO' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Registration / 80G Number</label>
                    <input
                      type="text"
                      required
                      value={form.regNumber}
                      onChange={(e) => setForm({ ...form, regNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="NGO-TRUST-88901"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Beneficiary Capacity</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={form.beneficiaryCapacity}
                      onChange={(e) => setForm({ ...form, beneficiaryCapacity: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      placeholder="e.g. 250 people"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description / Mission</label>
                <textarea
                  rows="2"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  placeholder="Describe your dining operations or beneficiary services..."
                />
              </div>
            </>
          )}

          {/* Collector Specific */}
          {selectedRole === 'ROLE_COLLECTOR' && (
            <>
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 border-b border-slate-100 pb-2 pt-3">
                2. Collector Affiliation & Identity
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Designation</label>
                  <input
                    type="text"
                    required
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="Logistics Lead / Volunteer Driver"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Select Affiliated NGO</label>
                  <select
                    value={form.affiliatedNgoId}
                    onChange={(e) => setForm({ ...form, affiliatedNgoId: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    {availableNgos.map((ngo) => (
                      <option key={ngo.id} value={ngo.id}>{ngo.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ID Proof Type</label>
                  <select
                    value={form.idProofType}
                    onChange={(e) => setForm({ ...form, idProofType: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="Driving License">Driving License</option>
                    <option value="Govt Aadhaar / National ID">Govt Aadhaar / National ID</option>
                    <option value="Employee / NGO ID">Employee / NGO ID Card</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ID Proof Number</label>
                  <input
                    type="text"
                    required
                    value={form.idProofNumber}
                    onChange={(e) => setForm({ ...form, idProofNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="DL-0420190038812"
                  />
                </div>
              </div>
            </>
          )}

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 ${
                loading ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {loading ? 'Creating Account...' : 'Complete Registration'} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="text-center pt-2 text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-emerald-600 hover:underline">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
};
