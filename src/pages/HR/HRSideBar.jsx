import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  UserCircle,
  ClipboardList,
  PlusSquare,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Shield,

  Home,
  Building2,
  UserPlus,
  ClipboardCheck,
  LineChart,
  FileText,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import useUser from '../../hooks/useUser';

const HRSideBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useUser();

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleNavigation = (path) => {
    navigate(path);
    setIsOpen(false);
  };

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
  }, [isOpen]);

  if (!user) {
    return (
      <div className="w-64 h-screen flex items-center justify-center bg-[#1a2035] border-r border-white/5">
        <div className="w-6 h-6 border-2 border-white/10 border-t-[#4f8ef7] rounded-full animate-spin" />
      </div>
    );
  }

  const getRoleInfo = () => {
    switch (user?.role) {
      case "HR":
      case "HR Admin": return { label: "HR Admin", color: "text-[#4f8ef7]", bg: "bg-[#4f8ef7]/10" };
      case "TL":       return { label: "Team Leader", color: "text-[#a78bfa]", bg: "bg-[#a78bfa]/10" };
      case "EMP":
      case "EMPLOYEE": return { label: "Employee", color: "text-[#34d399]", bg: "bg-[#34d399]/10" };
      default:         return { label: "User", color: "text-gray-400", bg: "bg-gray-400/10" };
    }
  };

const navGroups = [
  {
    label: "Overview",
    items: [
      {
        name: 'Dashboard',
        icon: Home,
        path: '/hr-dashboard'
      },
    ]
  },

  {
    label: "Management",
    items: [
      {
        name: 'Users',
        icon: Users,
        path: '/hr-users'
      },
      {
        name: 'Teams',
        icon: Building2,
        path: '/hr-teams'
      },
    ]
  },

  {
    label: "Tasks",
    items: [
      {
        name: 'Create Task',
        icon: UserPlus,
        path: '/hr-create-task'
      },
      {
        name: 'Tasks',
        icon: ClipboardCheck,
        path: '/hr-tasks'
      },
    ]
  },

  {
    label: "Analytics",
    items: [
      {
        name: 'Performance',
        icon: LineChart,
        path: '/hr-performance'
      },
      {
        name: 'Reports',
        icon: FileText,
        path: '/hr-reports'
      },
    ]
  },
];
  const confirmLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    window.history.pushState(null, "", "/");
    navigate("/", { replace: true });
    window.location.reload();
  };

  const roleInfo = getRoleInfo();

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="h-16 flex items-center gap-3 px-5 border-b border-white/5 flex-shrink-0">
        <div className="w-8 h-8 bg-gradient-to-br from-[#4f8ef7] to-[#6366f1] rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/25">
          <Shield size={16} className="text-white" strokeWidth={2.5} />
        </div>
        <div>
          <span className="text-white font-bold text-sm tracking-tight">TaskFlow</span>
          <p className="text-white/30 text-[9px] uppercase tracking-widest font-semibold">HR Portal</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-1.5 text-[9px] font-bold uppercase tracking-widest text-white/25">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = item.icon;
                return (
                  <button
                    key={item.name}
                    onClick={() => handleNavigation(item.path)}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                      transition-all duration-150 group relative
                      ${isActive
                        ? 'bg-[#4f8ef7] text-white shadow-lg shadow-[#4f8ef7]/20'
                        : 'text-white hover:bg-white/5 hover:text-white/90'
                      }
                    `}
                  >
                    <Icon
                      size={16}
                      className={isActive ? 'text-white' : 'text-white/40 group-hover:text-white/70'}
                      strokeWidth={isActive ? 2.5 : 2}
                    />
                    <span className="text-xs font-semibold tracking-wide">{item.name}</span>
                    {isActive && (
                      <ChevronRight size={12} className="ml-auto text-white/60" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Section */}
      <div className="border-t border-white/5 p-4 flex-shrink-0">
        <div className="flex items-center gap-3 mb-3 px-1">
          <div className="w-9 h-9 bg-gradient-to-br from-[#4f8ef7] to-[#6366f1] rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-lg shadow-blue-500/20">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="truncate min-w-0 flex-1">
            <p className="text-white text-xs font-bold truncate">{user?.name || roleInfo.label}</p>
            <span className={`text-[9px] uppercase font-bold tracking-wider ${roleInfo.color}`}>
              {roleInfo.label}
            </span>
          </div>
        </div>

        <button
          onClick={() => setShowLogoutModal(true)}
          className="w-full flex items-center justify-center gap-2 py-2 bg-white/[0.04] hover:bg-rose-500/15 text-white/40 hover:text-rose-400 rounded-lg border border-white/5 hover:border-rose-500/20 transition-all text-xs font-semibold"
        >
          <LogOut size={13} />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-[#1a2035] flex items-center justify-between px-4 z-50 shadow-lg border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-gradient-to-br from-[#4f8ef7] to-[#6366f1] rounded-lg flex items-center justify-center">
            <Shield size={13} className="text-white" />
          </div>
          <span className="font-bold text-white text-sm tracking-tight">TaskFlow HR</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1.5 hover:bg-white/10 rounded-lg text-white/60 hover:text-white transition-all"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-screen bg-[#1a2035] flex flex-col z-50
        transition-transform duration-300 ease-in-out w-60
        border-r border-white/5
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}>
        <SidebarContent />
      </aside>

      {/* Logout Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl text-center">
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4 border border-rose-100">
              <LogOut size={20} />
            </div>
            <h3 className="text-base font-bold text-gray-900 mb-1">Sign Out?</h3>
            <p className="text-xs text-gray-500 mb-6">This will end your current session.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl text-xs font-bold transition-all"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default HRSideBar;