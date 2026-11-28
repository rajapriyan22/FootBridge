import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  HeartHandshake, Mail, Lock, ArrowRight, 
  AlertCircle, Utensils, Building2, Truck, ShieldCheck,
  CheckCircle2, Info, LogOut, Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const LoginPage = () => {
  const { user, isAuthenticated, login, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Role options
  const roles = [
    {
      id: 'ROLE_PROVIDER',
      label: 'Provider',
      title: 'Food Provider',
      subtitle: 'Restaurants, hotels, cafeterias, hostels & caterers',
      icon: Utensils,
      color: 'amber',
      activeBorder: 'border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/70 text-amber-900',
      badgeBg: 'bg-amber-100 text-amber-800 border-amber-200',
      demoEmail: 'provider@hotel.com',
      demoPassword: 'Provider@123',
      demoLabel: 'Grand Palace Hotel',
    },
    {
      id: 'ROLE_NGO',
      label: 'NGO',
      title: 'Verified NGO',
      subtitle: 'Community kitchens, shelters & charitable kitchens',
      icon: Building2,
      color: 'emerald',
      activeBorder: 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/70 text-emerald-900',
      badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      demoEmail: 'hope@kitchen.org',
      demoPassword: 'Ngo@123',
      demoLabel: 'Hope Kitchen',
    },
    {
      id: 'ROLE_COLLECTOR',
      label: 'Collector',
      title: 'Volunteer Collector',
      subtitle: 'Approved pickup drivers & NGO food volunteers',
      icon: Truck,
      color: 'blue',
      activeBorder: 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/70 text-blue-900',
      badgeBg: 'bg-blue-100 text-blue-800 border-blue-200',
      demoEmail: 'alex@collector.com',
      demoPassword: 'Collector@123',
      demoLabel: 'Alex Rivera',
    },
    {
      id: 'ROLE_ADMIN',
      label: 'Admin',
      title: 'Platform Admin',
      subtitle: 'Verification, compliance review & audit logs',
      icon: ShieldCheck,
      color: 'purple',
      activeBorder: 'border-purple-500 ring-2 ring-purple-500/20 bg-purple-50/70 text-purple-900',
      badgeBg: 'bg-purple-100 text-purple-800 border-purple-200',
      demoEmail: 'admin@foodbridge.org',
      demoPassword: 'Admin@123',
      demoLabel: 'Platform Lead',
    },
  ];

  // Selected role tab: defaults to PROVIDER or query param
  const initialRoleId = searchParams.get('role') === 'NGO' ? 'ROLE_NGO' :
    searchParams.get('role') === 'COLLECTOR' ? 'ROLE_COLLECTOR' :
    searchParams.get('role') === 'ADMIN' ? 'ROLE_ADMIN' : 'ROLE_PROVIDER';

  const [selectedRole, setSelectedRole] = useState(initialRoleId);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const activeRoleConfig = roles.find((r) => r.id === selectedRole) || roles[0];

  const handleRoleSelect = (roleId) => {
    setSelectedRole(roleId);
    setError('');
  };

  const handleFillDemoCredentials = () => {
    setEmail(activeRoleConfig.demoEmail);
    setPassword(activeRoleConfig.demoPassword);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await login(email, password, selectedRole);
    setLoading(false);

    if (res.success) {
      redirectByRole(res.data.role);
    } else {
      setError(res.message);
    }
  };

  const redirectByRole = (role) => {
    switch (role) {
      case 'ROLE_ADMIN':
        navigate('/dashboard/admin');
        break;
      case 'ROLE_PROVIDER':
        navigate('/dashboard/provider');
        break;
      case 'ROLE_NGO':
        navigate('/dashboard/ngo');
        break;
      case 'ROLE_COLLECTOR':
        navigate('/dashboard/collector');
        break;
      default:
        navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-white p-7 sm:p-9 rounded-3xl border border-slate-200 shadow-xl">
        {/* Header */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-500/20">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Sign In to FoodBridge
          </h2>
          <p className="text-xs text-slate-500">
            Step 1: Select your role &bull; Step 2: Enter your email & password
          </p>
        </div>

        {/* Active Session Warning */}
        {isAuthenticated && user && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs space-y-1.5">
            <div className="flex items-center justify-between font-bold text-amber-900">
              <span className="flex items-center gap-1.5">
                <Info className="w-4 h-4 text-amber-600" /> Currently Signed In
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-200/80 text-[10px] text-amber-800">
                {user.role?.replace('ROLE_', '')}
              </span>
            </div>
            <p className="text-amber-800">
              Active account: <strong>{user.email}</strong> ({user.fullName})
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => redirectByRole(user.role)}
                className="flex-1 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-center transition"
              >
                Go to Dashboard
              </button>
              <button
                type="button"
                onClick={logout}
                className="px-3 py-1.5 bg-white border border-amber-300 text-amber-800 hover:bg-amber-100 rounded-lg font-bold transition flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out First
              </button>
            </div>
          </div>
        )}

        {/* STEP 1: Role Selector Tabs */}
        <div>
          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
            1. Select Your Role
          </label>
          <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-100/80 rounded-2xl border border-slate-200/80">
            {roles.map((role) => {
              const Icon = role.icon;
              const isSelected = selectedRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleRoleSelect(role.id)}
                  className={`py-2 px-1 rounded-xl text-center transition flex flex-col items-center justify-center gap-1 ${
                    isSelected
                      ? 'bg-white text-slate-900 font-bold shadow-sm border border-slate-200'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-white/50 font-medium'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${
                    isSelected
                      ? role.color === 'amber' ? 'text-amber-600' :
                        role.color === 'emerald' ? 'text-emerald-600' :
                        role.color === 'blue' ? 'text-blue-600' : 'text-purple-600'
                      : 'text-slate-400'
                  }`} />
                  <span className="text-[11px] tracking-tight">{role.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Role Banner */}
        <div className={`p-3 rounded-2xl border flex items-center justify-between text-xs transition ${
          activeRoleConfig.color === 'amber' ? 'bg-amber-50/70 border-amber-200 text-amber-900' :
          activeRoleConfig.color === 'emerald' ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' :
          activeRoleConfig.color === 'blue' ? 'bg-blue-50/70 border-blue-200 text-blue-900' :
          'bg-purple-50/70 border-purple-200 text-purple-900'
        }`}>
          <div>
            <div className="font-bold flex items-center gap-1.5">
              <span>Logging in as {activeRoleConfig.title}</span>
            </div>
            <p className="text-[11px] opacity-80 mt-0.5">{activeRoleConfig.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={handleFillDemoCredentials}
            className="px-2.5 py-1 bg-white/90 hover:bg-white border rounded-lg text-[10px] font-bold shadow-xs flex items-center gap-1 transition"
            title="Auto-fill demo test credentials for this role"
          >
            <Sparkles className="w-3 h-3 text-amber-500" />
            Fill Demo
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs font-semibold text-rose-700 animate-fade-in">
            <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 2: Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                placeholder={
                  selectedRole === 'ROLE_PROVIDER' ? 'your-provider-email@example.com' :
                  selectedRole === 'ROLE_COLLECTOR' ? 'your-collector-email@example.com' :
                  selectedRole === 'ROLE_NGO' ? 'ngo-representative@kitchen.org' : 'admin@foodbridge.org'
                }
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 ${
              loading ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {loading ? 'Authenticating...' : `Sign In as ${activeRoleConfig.label}`}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-slate-500 pt-1">
          Don't have a {activeRoleConfig.label} account?{' '}
          <Link
            to={`/register?role=${activeRoleConfig.label.toUpperCase()}`}
            className="font-bold text-emerald-600 hover:underline"
          >
            Register as {activeRoleConfig.label}
          </Link>
        </div>
      </div>
    </div>
  );
};
