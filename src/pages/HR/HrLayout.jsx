import React, { useState, useEffect, useRef } from "react";
import { Menu, Bell, CheckCheck, Clock, X, Search } from "lucide-react";
import axios from "axios";
import HRSideBar from "./HRSideBar";

const HRLayout = ({ children }) => {
  const [isOpen, setIsOpen]               = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [openNotify, setOpenNotify]       = useState(false);
  const notifyRef                         = useRef(null);

  const hrId = localStorage.getItem("empId");

const fetchNotifications = async () => {
  if (!hrId) return;
  try {
    const res = await axios.get(`http://localhost:5000/extension-requests`);
    const pending = (Array.isArray(res.data) ? res.data : []).filter(
      (r) => r.status?.toUpperCase() === "PENDING"
    );
    setNotifications(pending);
  } catch (err) {
    console.error("Notification fetch error:", err);
  }
};



  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [hrId]);

  useEffect(() => {
    const handler = (e) => {
      if (notifyRef.current && !notifyRef.current.contains(e.target))
        setOpenNotify(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

const handleApprove = async (id) => {
  try {
    await axios.post(`http://localhost:5000/approve-extension`, { requestId: id });
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  } catch (err) {
    console.error("Approve error:", err);
  }
};

  const handleClearAll = async () => {
  try {
    await Promise.all(
      notifications.map((n) =>
        axios.post(`http://localhost:5000/reject-extension`, { requestId: n.id })
      )
    );
    setNotifications([]);
  } catch (err) {
    console.error("Clear all error:", err);
  }
};
  const handleRemindLater = (id) => {
  setNotifications((prev) => prev.filter((n) => n.id !== id));
  setTimeout(() => {
    fetchNotifications();
  }, 2 * 60 * 60 * 1000); // 2 hours
};

  return (
    <div className="flex min-h-screen bg-[#f4f6f9]">
      <HRSideBar isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* Main content area — offset by sidebar width on lg+ */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64">

        {/* ── TOPBAR ── */}
        <header className="sticky top-0 z-30 h-14 bg-[#343a40] shadow-md flex items-center justify-between px-4 md:px-6 flex-shrink-0">

          {/* Left: mobile hamburger */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsOpen(true)}
              className="lg:hidden p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all"
            >
              <Menu size={20} />
            </button>

            {/* Search bar — desktop */}
            <div className="hidden md:flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/10 rounded-lg px-3 py-1.5 transition-all w-56">
              <Search size={14} className="text-white/40" />
              <input
                type="text"
                placeholder="Search..."
                className="bg-transparent border-none outline-none text-xs text-white placeholder-white/30 w-full"
              />
            </div>
          </div>

          {/* Right: bell + date */}
          <div className="flex items-center gap-2">

            {/* Date */}
            <span className="hidden sm:block text-white/50 text-xs font-medium">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "short",
                day: "numeric",
              })}
            </span>

            <div className="w-px h-5 bg-white/15 mx-1 hidden sm:block" />

            {/* Bell */}
            <div className="relative" ref={notifyRef}>
              <button
                onClick={() => setOpenNotify((prev) => !prev)}
                className="relative p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all"
              >
                <Bell size={18} />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 bg-red-500 text-white text-[9px] font-black flex items-center justify-center rounded-full px-0.5 border-2 border-[#343a40]">
                    {notifications.length > 9 ? '9+' : notifications.length}
                  </span>
                )}
              </button>

              {/* Dropdown */}
              {openNotify && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 shadow-2xl rounded-xl overflow-hidden z-50">

                  {/* Header */}
                  <div className="px-4 py-3 bg-[#343a40] flex items-center justify-between">
                    <div>
                      <p className="font-bold text-white text-sm">Notifications</p>
                      <p className="text-[10px] text-white/50 mt-0.5">
                        {notifications.length} pending
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {notifications.length > 0 && (
                        <button
                          onClick={handleClearAll}
                          className="text-[10px] font-bold text-white/60 hover:text-white transition-colors"
                        >
                          Clear all
                        </button>
                      )}
                      <button
                        onClick={() => setOpenNotify(false)}
                        className="p-1 hover:bg-white/10 rounded-lg text-white/40 hover:text-white transition-all"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>

                  {/* List */}
                  <div className="max-h-96 overflow-y-auto divide-y divide-gray-50">
                    {notifications.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                        <CheckCheck size={24} className="mb-2 text-emerald-400" />
                        <p className="text-xs font-bold">All caught up!</p>
                        <p className="text-[10px] text-gray-400 mt-1">No pending notifications</p>
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="p-4 hover:bg-gray-50 transition-colors">
                          <div className="flex items-start gap-3 mb-3">
                            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0 mt-0.5">
                              <Bell size={13} className="text-amber-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-gray-700 leading-snug">
                                {n.message}
                              </p>
                              <p className="text-[10px] text-gray-400 mt-1">
                                {new Date(n.created_at).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2 ml-11">
                            <button
                              onClick={() => handleMarkRead(n.id)}
                              className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-bold bg-emerald-500 hover:bg-emerald-600 text-white transition-all"
                            >
                              <CheckCheck size={11} /> Mark Read
                            </button>
                            <button
                              onClick={() => handleRemindLater(n.id)}
                              className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-bold bg-gray-100 hover:bg-gray-200 text-gray-600 border border-gray-200 transition-all"
                            >
                              <Clock size={11} /> Later
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6 max-w-[1600px] mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

export default HRLayout;