import {
  Bell,
  BookOpen,
  ClipboardList,
  Compass,
  History,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  PackageCheck,
  PlusCircle,
  Settings,
  Shield,
  ShoppingBag,
  Truck,
  Upload,
  User,
  X,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';
import { logoutStudent } from '../../services/authService';
import { BrandLogo } from '../common/BrandLogo';

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { to: '/dashboard', label: 'Student Dashboard', icon: LayoutDashboard },
      { to: '/notifications', label: 'Notifications', icon: Bell, badgeKey: 'unread' },
    ],
  },
  {
    title: 'Campus Marketplace',
    items: [
      { to: '/marketplace', label: 'Browse Marketplace', icon: ShoppingBag },
      { to: '/marketplace/new', label: 'Create Listing', icon: PlusCircle },
      { to: '/my-listings', label: 'My Listings & Purchases', icon: ClipboardList },
      { to: '/inquiries', label: 'Product Inquiries', icon: MessageSquare },
    ],
  },
  {
    title: 'Study Resources',
    items: [
      { to: '/resources', label: 'Digital Resources', icon: BookOpen },
      { to: '/resources/upload', label: 'Upload Resources', icon: Upload },
    ],
  },
  {
    title: 'Campus Delivery',
    items: [
      { to: '/delivery/request', label: 'Deliver My Package', icon: PackageCheck },
      { to: '/delivery/tracking', label: 'Delivery Tracking', icon: Compass },
      { to: '/partner/dashboard', label: 'Partner Dashboard', icon: Truck },
      { to: '/delivery/history', label: 'Delivery History', icon: History },
      { to: '/partner/earnings', label: 'Earnings Dashboard', icon: IndianRupee },
    ],
  },
  {
    title: 'Account',
    items: [
      { to: '/profile', label: 'Student Profile', icon: User },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function Sidebar({ mobileOpen, onClose }) {
  const { isAdmin, profile } = useAuth();
  const { unreadCount } = useNotifications();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutStudent();
      toast.info('Signed Out', 'You have been logged out of Campus Connect.');
      navigate('/login');
    } catch (err) {
      toast.error('Logout failed', err.message);
    }
  };

  const navContent = (
    <div className="flex flex-col h-full bg-[#0B1F3A] text-slate-200">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <BrandLogo to="/dashboard" dark size="sm" />
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#2563EB] text-white shadow-xs'
                          : 'text-slate-300 hover:bg-white/8 hover:text-white'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badgeKey === 'unread' && unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#FF6B4A] text-white min-w-[20px] text-center">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}

        {isAdmin && (
          <div>
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-amber-300/90 mb-1.5">
              Administration
            </p>
            <NavLink
              to="/admin"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#FF6B4A] text-white shadow-xs'
                    : 'text-amber-100 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Shield className="w-4 h-4 shrink-0" />
              <span>Admin Dashboard</span>
            </NavLink>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-white/10 shrink-0 space-y-2">
        {profile && (
          <div className="px-3 py-2 rounded-xl bg-white/5 text-xs">
            <p className="font-semibold text-white truncate">{profile.full_name}</p>
            <p className="text-slate-400 truncate">{profile.hostel_name || profile.college_name}</p>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">{navContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0B1F3A]/60 backdrop-blur-[1px]"
            onClick={onClose}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">{navContent}</aside>
        </div>
      )}
    </>
  );
}
