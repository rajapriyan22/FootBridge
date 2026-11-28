import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  HeartHandshake, LayoutDashboard, PlusCircle, Utensils, 
  Building2, Truck, ShieldCheck, KeyRound, Clock, 
  FileText, Users, LogOut, Bell, Menu, X, ChevronRight, CheckCircle2 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { NotificationDrawer } from '../../components/common/NotificationDrawer';

export const DashboardLayout = () => {
  const { user, logout, isProvider, isNgo, isCollector, isAdmin } = useAuth();
  const { unreadCount } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Define sidebar menu items based on user role
  const getNavItems = () => {
    if (isProvider) {
      return [
        { label: 'Overview', path: '/dashboard/provider', icon: LayoutDashboard },
        { label: 'Create Donation', path: '/dashboard/provider/create', icon: PlusCircle },
        { label: 'My Donations', path: '/dashboard/provider/donations', icon: Utensils },
        { label: 'Pickup Handover & OTP', path: '/dashboard/provider/handover', icon: KeyRound },
      ];
    } else if (isNgo) {
      return [
        { label: 'Overview', path: '/dashboard/ngo', icon: LayoutDashboard },
        { label: 'Browse Surplus', path: '/dashboard/ngo/browse', icon: Utensils },
        { label: 'My Claims & Deliveries', path: '/dashboard/ngo/claims', icon: Building2 },
        { label: 'Collectors & Volunteers', path: '/dashboard/ngo/collectors', icon: Users },
        { label: 'Verification Status', path: '/dashboard/ngo/verification', icon: ShieldCheck },
      ];
    } else if (isCollector) {
      return [
        { label: 'Overview', path: '/dashboard/collector', icon: LayoutDashboard },
        { label: 'Assigned Pickups', path: '/dashboard/collector/tasks', icon: Truck },
      ];
    } else if (isAdmin) {
      return [
        { label: 'Platform Overview', path: '/dashboard/admin', icon: LayoutDashboard },
        { label: 'NGO Verifications', path: '/dashboard/admin/ngos', icon: ShieldCheck },
        { label: 'Collector Approvals', path: '/dashboard/admin/collectors', icon: Users },
        { label: 'User Directory', path: '/dashboard/admin/users', icon: Users },
        { label: 'System Audit Logs', path: '/dashboard/admin/audit-logs', icon: FileText },
      ];
    }
    return [];
  };

  const navItems = getNavItems();

  const getRoleLabel = () => {
    if (isProvider) return 'Food Provider';
    if (isNgo) return 'Verified NGO';
    if (isCollector) return 'Collector / Logistics';
    if (isAdmin) return 'Platform Admin';
    return 'User';
  };

  return (
    <div className="min-h-screen bg-slate-100/70 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-slate-900 text-slate-300 border-r border-slate-800 flex-shrink-0">
        {/* Brand */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-white text-lg tracking-tight">
              Food<span className="text-emerald-400">Bridge</span>
            </span>
          </Link>
        </div>

        {/* User Badge Info */}
        <div className="p-4 border-b border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-sm">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            <div className="truncate">
              <p className="font-bold text-xs text-white truncate">{user?.fullName}</p>
              <p className="text-[11px] text-emerald-400 font-semibold truncate">{getRoleLabel()}</p>
            </div>
          </div>
          {user?.organizationName && (
            <p className="mt-2 text-[11px] text-slate-400 truncate bg-slate-800/50 px-2.5 py-1 rounded-md">
              {user.organizationName}
            </p>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            ← Public Website
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between shadow-xs z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <span className="text-sm font-extrabold text-slate-800">
              {getRoleLabel()} Dashboard
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setNotificationsOpen(true)}
              className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-emerald-500 text-white text-[10px] font-extrabold rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <span className="hidden sm:block text-xs font-semibold text-slate-600 border-l border-slate-200 pl-3">
              {user?.email}
            </span>
          </div>
        </header>

        {/* Mobile Sidebar overlay */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex">
            <div className="w-64 bg-slate-900 text-slate-300 p-4 flex flex-col h-full shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <span className="font-extrabold text-white text-lg">FoodBridge</span>
                <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 py-4 space-y-1">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg text-slate-300 hover:bg-slate-800"
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                ))}
              </nav>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full py-2 text-xs font-bold text-rose-400 bg-rose-500/10 rounded-lg text-center"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Outlet for Dashboard views */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      <NotificationDrawer
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
    </div>
  );
};
