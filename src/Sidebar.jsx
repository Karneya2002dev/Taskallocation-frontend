import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import SIDEBAR_CONFIG from "./sidebarConfig";

const Sidebar = () => {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));
  const role = localStorage.getItem("role");

  const config = SIDEBAR_CONFIG[role];

  if (!config) return null;

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <aside className="w-64 h-screen bg-white border-r border-gray-100 flex flex-col py-6 px-4 fixed left-0 top-0">

      {/* 🔥 LOGO */}
      <div className="flex items-center gap-3 px-2 mb-10">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">
          T
        </div>
        <span className="text-xl font-bold text-slate-800">TaskFlow</span>
      </div>

      {/* 🔥 MENU */}
      <nav className="flex-1 space-y-2">
        {config.menu.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `relative flex items-center gap-4 px-4 py-3 rounded-xl transition ${
                isActive
                  ? "bg-indigo-50 text-indigo-700 font-semibold"
                  : "text-slate-500 hover:bg-slate-50"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {/* Active indicator */}
                {isActive && (
                  <span className="absolute left-0 w-1 h-6 bg-indigo-600 rounded-r-full"></span>
                )}

                {/* Icon */}
                <span className={isActive ? "text-indigo-600" : "text-slate-400"}>
                  {ICONS[item.icon]}
                </span>

                <span>{item.name}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* 🔥 USER INFO */}
      <div className="pt-6 border-t border-gray-100">
        <div className="flex items-center gap-3 px-2 mb-6">
          <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white font-bold">
            {user?.name?.charAt(0) || "U"}
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">
              {user?.name || "User"}
            </p>
            <p className="text-xs text-slate-400">
              {config.title}
            </p>
          </div>
        </div>

        {/* 🔥 LOGOUT */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 font-bold text-sm hover:bg-red-50 hover:text-red-600 transition"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;