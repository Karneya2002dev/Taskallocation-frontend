import React, { useState } from "react";
import {
  LayoutDashboard,
  Users,
  UserCircle,
  ClipboardList,
  PlusSquare,
  FileText,
  BarChart3,
  LayoutGrid,
  ListChecks,
  Plus,
  UserCircle2,
  LogOut,
} from "lucide-react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import useUser from "../../hooks/useUser";

const RoleBasedSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const user = useUser();

  // ✅ LOADING GUARD
  if (!user) {
    return (
      <div className="w-64 h-screen flex items-center justify-center bg-white border-r">
        Loading...
      </div>
    );
  }

  // ✅ NORMALIZE ROLE
  const role = user?.role?.toUpperCase();

  // ✅ MENU CONFIG (ALL ROLES)
  const roleMenus = {
    HR: [
      { name: "Dashboard", path: "/hr-dashboard", icon: <LayoutDashboard size={20} /> },
      { name: "Users", path: "/hr-users", icon: <Users size={20} /> },
      { name: "Teams", path: "/hr-teams", icon: <UserCircle size={20} /> },
      { name: "Tasks", path: "/hr-tasks", icon: <ClipboardList size={20} /> },
      { name: "Create Task", path: "/hr-create-task", icon: <PlusSquare size={20} /> },
      { name: "Reports", path: "/hr-reports", icon: <FileText size={20} /> },
      { name: "Performance", path: "/hr-performance", icon: <BarChart3 size={20} /> },
    ],

    TL: [
      { name: "Dashboard", path: "/tl-dashboard", icon: <LayoutGrid size={20} /> },
      { name: "My Tasks", path: "/tl-tasks", icon: <ListChecks size={20} /> },
      { name: "Create Task", path: "/tl-create-task", icon: <Plus size={20} /> },
      { name: "Team", path: "/tl-team", icon: <UserCircle2 size={20} /> },
    ],

    EMPLOYEE: [
      { name: "Dashboard", path: "/employee-dashboard", icon: <LayoutGrid size={20} /> },
      { name: "My Tasks", path: "/employee-tasks", icon: <ClipboardList size={20} /> },
      { name: "Reports", path: "/employee-reports", icon: <FileText size={20} /> },
    ],
  };

  // ✅ GET CURRENT MENU
  const menuItems = roleMenus[role] || [];

  // ✅ ROLE LABEL
  const getRoleLabel = () => {
    switch (role) {
      case "HR":
        return "HR Admin";
      case "TL":
        return "Team Leader";
      case "EMPLOYEE":
        return "Employee";
      default:
        return "User";
    }
  };

  // ✅ LOGOUT
  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <>
      <aside className="w-64 h-screen bg-white border-r border-gray-100 flex flex-col py-6 px-4 fixed left-0 top-0">

        {/* LOGO */}
        <div className="flex items-center gap-3 px-2 mb-10">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">
            T
          </div>
          <span className="text-xl font-bold text-slate-800">TaskFlow</span>
        </div>

        {/* MENU */}
        <nav className="flex-1 space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-3 rounded-xl transition ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 font-semibold"
                    : "text-slate-500 hover:bg-slate-50"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={isActive ? "text-indigo-600" : "text-slate-400"}>
                    {item.icon}
                  </span>
                  <span>{item.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* USER */}
        <div className="pt-6 border-t border-gray-100">
          <div className="flex items-center gap-3 px-2 mb-6">
            <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-slate-400">
                {getRoleLabel()}
              </p>
            </div>
          </div>

          {/* LOGOUT */}
          <button
            onClick={() => setShowLogoutModal(true)}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-slate-50 border rounded-xl text-sm font-bold hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* LOGOUT MODAL */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[300px] text-center">
            <h3 className="font-bold mb-2">Confirm Logout</h3>
            <p className="text-sm text-gray-500 mb-4">
              Are you sure you want to logout?
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="w-full border py-2 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="w-full bg-red-500 text-white py-2 rounded"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default RoleBasedSidebar;