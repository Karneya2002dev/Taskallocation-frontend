// import React from "react";
// import HRSideBar from "./pages/HR/HRSideBar";
// import TLSidebar from "./pages/TL/TLSidebar";
// import EmpSidebar from "./pages/Employee/EmpSidebar";
// import { getUser } from "./Utility";

// const AppSidebar = () => {
//   const user = getUser();

//   const role = user?.role;

//   if (role === "HR" || role === "HR Admin") {
//     return <HRSideBar />;
//   }

//   if (role === "TL") {
//     return <TLSidebar />;
//   }

//   if (role === "EMP") {
//     return <EmpSidebar />;
//   }

//   // fallback (VERY IMPORTANT → prevents crash)
//   return null;
// };

// export default AppSidebar;


import React, { useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { LogOut } from "lucide-react";
import { sidebarConfig } from "./sidebarConfig";


import { getUser } from "./Utility";

const AppSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [showLogout, setShowLogout] = useState(false);

  const user = getUser();
  const role = user?.role;

  // 🔥 fallback safe role
  const menuItems = sidebarConfig[role] || [];

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <>
      {/* SIDEBAR */}
      <aside className="fixed top-0 left-0 w-64 h-screen bg-white border-r flex flex-col p-4">

        {/* BRAND */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white font-bold">
            T
          </div>
          <span className="font-bold text-xl">TaskFlow</span>
        </div>

        {/* MENU */}
        <nav className="flex-1 space-y-1">

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 font-semibold"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                <Icon size={20} className={isActive ? "text-indigo-600" : "text-slate-400"} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* USER */}
        <div className="border-t pt-4">

          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div>
              <p className="text-sm font-bold">{user?.name || "User"}</p>
              <p className="text-xs text-slate-400 uppercase">{role || "Guest"}</p>
            </div>
          </div>

          <button
            onClick={() => setShowLogout(true)}
            className="w-full flex items-center justify-center gap-2 py-2 bg-slate-50 hover:bg-red-50 rounded-xl font-bold"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* LOGOUT MODAL */}
      {showLogout && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">

          <div className="bg-white p-6 rounded-xl w-[300px] text-center">

            <h2 className="font-bold mb-2">Confirm Logout?</h2>

            <p className="text-sm text-slate-500 mb-4">
              You will be redirected to login page
            </p>

            <div className="flex gap-3">

              <button
                onClick={() => setShowLogout(false)}
                className="w-full py-2 border rounded-lg"
              >
                Cancel
              </button>

              <button
                onClick={handleLogout}
                className="w-full py-2 bg-red-500 text-white rounded-lg"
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

export default AppSidebar;