import React, { useEffect, useState, useRef } from 'react';
import { Bell, Search, Clock, CheckCircle, X, ChevronRight, Menu } from 'lucide-react';
import axios from 'axios';

const TopBar = ({ onMenuToggle }) => {
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

const fetchNotifications = async () => {
  try {
    const res = await axios.get("http://localhost:5000/extension-requests");
    console.log("All requests:", res.data); // ✅ இதை add பண்ணுங்க
  const pending = res.data.filter(r => r.status?.toUpperCase() === "PENDING");
    console.log("Pending:", pending); // ✅ இதையும்
    setNotifications(pending);
  } catch (err) {
    console.error("Notification fetch error:", err);
  }
};
useEffect(() => {
  fetchNotifications();
  const interval = setInterval(fetchNotifications, 3000);
  
  // ✅ இதை add பண்ணுங்க
  window.addEventListener("extensionRequested", fetchNotifications);
  
  return () => {
    clearInterval(interval);
    window.removeEventListener("extensionRequested", fetchNotifications); // ✅ cleanup
  };
}, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleApprove = async (requestId) => {
    try {
      await axios.post("http://localhost:5000/approve-extension", { requestId });
      fetchNotifications();
      alert("Extension approved!");
    } catch {
      alert("Failed to approve.");
    }
  };

  const handleReject = async (requestId) => {
    try {
      await axios.post("http://localhost:5000/reject-extension", { requestId });
      fetchNotifications();
    } catch {
      alert("Failed to reject.");
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-GB", {
      day: "numeric", month: "short", year: "numeric"
    });
  };

  const initials = (name) => {
    if (!name) return "DA";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        .topbar-root { font-family: 'DM Sans', sans-serif; }
        .notif-scroll::-webkit-scrollbar { width: 4px; }
        .notif-scroll::-webkit-scrollbar-track { background: transparent; }
        .notif-scroll::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
        .search-input::placeholder { color: #94a3b8; }
        .bell-pulse::after {
          content: '';
          position: absolute;
          top: 6px; right: 6px;
          width: 8px; height: 8px;
          background: #ef4444;
          border-radius: 50%;
          animation: bellPing 1.5s ease-in-out infinite;
        }
        @keyframes bellPing {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.5); opacity: 0; }
        }
        .dropdown-enter {
          animation: dropIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes dropIn {
          from { opacity: 0; transform: translateY(-8px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .avatar-ring {
          background: linear-gradient(135deg, #3b82f6, #6366f1);
          padding: 2px;
          border-radius: 50%;
        }
        .avatar-inner {
          background: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>

      <header className="topbar-root h-16 w-full fixed top-0 right-0 z-30 flex items-center justify-between px-4 md:px-6"
        style={{
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(226,232,240,0.8)',
          boxShadow: '0 1px 20px rgba(0,0,0,0.06)',
        }}
      >
        {/* LEFT — logo area / hamburger */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <Menu size={20} />
          </button>

          {/* Brand pill — visible on desktop left zone */}
          <div className="hidden lg:flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)' }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="1" width="6" height="6" rx="1.5" fill="white" fillOpacity="0.9"/>
                <rect x="9" y="1" width="6" height="6" rx="1.5" fill="white" fillOpacity="0.6"/>
                <rect x="1" y="9" width="6" height="6" rx="1.5" fill="white" fillOpacity="0.6"/>
                <rect x="9" y="9" width="6" height="6" rx="1.5" fill="white" fillOpacity="0.9"/>
              </svg>
            </div>
            <span className="text-base font-bold text-slate-800 tracking-tight">HR Dashboard</span>
          </div>
        </div>

        {/* CENTER — Search */}
        <div className="flex-1 max-w-md mx-4 hidden sm:block">
          <div
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 transition-all duration-200"
            style={{
              background: searchFocused ? 'white' : '#f8fafc',
              border: searchFocused ? '1.5px solid #6366f1' : '1.5px solid #e2e8f0',
              boxShadow: searchFocused ? '0 0 0 3px rgba(99,102,241,0.08)' : 'none',
            }}
          >
            <Search size={15} style={{ color: searchFocused ? '#6366f1' : '#94a3b8', flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Search tasks, employees..."
              className="search-input bg-transparent border-none outline-none text-sm flex-1 text-slate-700 font-medium"
              style={{ fontSize: '13.5px' }}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
            <kbd className="hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold text-slate-400"
              style={{ background: '#f1f5f9', border: '1px solid #e2e8f0' }}>
              ⌘K
            </kbd>
          </div>
        </div>

        {/* RIGHT — Actions */}
        <div className="flex items-center gap-1.5 md:gap-2">

          {/* NOTIFICATION BELL */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(prev => !prev)}
              className={`relative p-2.5 rounded-xl transition-all duration-200 ${showDropdown ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'}`}
            >
              <Bell size={18} strokeWidth={2} />
              {notifications.length > 0 && (
                <>
                  <span
                    className="absolute top-1.5 right-1.5 min-w-[16px] h-4 rounded-full border-2 border-white flex items-center justify-center font-black text-white"
                    style={{
                      background: 'linear-gradient(135deg, #f43f5e, #ef4444)',
                      fontSize: '9px',
                      padding: '0 3px',
                    }}
                  >
                    {notifications.length > 9 ? "9+" : notifications.length}
                  </span>
                  <span className="absolute top-1.5 right-1.5 w-3 h-3 bg-red-400 rounded-full opacity-40 animate-ping" />
                </>
              )}
            </button>

            {showDropdown && (
              <div
                className="dropdown-enter absolute right-0 top-12 bg-white rounded-2xl overflow-hidden z-50"
                style={{
                  width: '360px',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.12), 0 4px 16px rgba(0,0,0,0.06)',
                  border: '1px solid rgba(226,232,240,0.8)',
                }}
              >
                {/* Header */}
                <div className="px-5 py-4 flex items-center justify-between"
                  style={{ borderBottom: '1px solid #f1f5f9', background: 'linear-gradient(135deg, #f8faff 0%, #fafafa 100%)' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, #f43f5e20, #ef444420)', border: '1px solid #fecdd3' }}>
                      <Bell size={14} style={{ color: '#f43f5e' }} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800" style={{ fontSize: '13px' }}>Extension Requests</h3>
                      <p style={{ fontSize: '11px', color: '#94a3b8' }}>
                        {notifications.length} pending approval{notifications.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowDropdown(false)}
                    className="p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
                  >
                    <X size={13} style={{ color: '#94a3b8' }} />
                  </button>
                </div>

                {/* List */}
                <div className="notif-scroll overflow-y-auto" style={{ maxHeight: '400px' }}>
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3"
                        style={{ background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)', border: '1px solid #86efac' }}>
                        <CheckCircle size={24} style={{ color: '#16a34a' }} />
                      </div>
                      <p className="font-bold text-slate-700" style={{ fontSize: '13px' }}>All caught up!</p>
                      <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>No pending extension requests.</p>
                    </div>
                  ) : (
                    notifications.map((req, i) => (
                      <div
                        key={req.id}
                        className="px-5 py-4 hover:bg-slate-50 transition-colors"
                        style={{ borderBottom: i < notifications.length - 1 ? '1px solid #f8fafc' : 'none' }}
                      >
                        <div className="flex items-start justify-between gap-3 mb-2.5">
                          <div className="min-w-0">
                            <p className="font-bold text-slate-800 truncate" style={{ fontSize: '13px' }}>
                              {req.task_title || `Task #${req.task_id}`}
                            </p>
                            <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                              Emp ID: <span className="font-bold text-slate-600">{req.emp_id}</span>
                            </p>
                          </div>
                          <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold uppercase"
                            style={{
                              background: '#fffbeb',
                              border: '1px solid #fde68a',
                              color: '#d97706',
                              fontSize: '9px',
                            }}>
                            <Clock size={8} /> Pending
                          </span>
                        </div>

                        <div className="rounded-xl px-3 py-2 mb-3"
                          style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                          <p style={{ fontSize: '12px', color: '#64748b', fontStyle: 'italic' }} className="line-clamp-2">
                            "{req.reason}"
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 mb-3" style={{ fontSize: '11px', color: '#94a3b8' }}>
                          <span>Requested deadline:</span>
                          <span className="font-bold flex items-center gap-0.5" style={{ color: '#6366f1' }}>
                            <ChevronRight size={10} />
                            {formatDate(req.requested_end_date)}
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApprove(req.id)}
                            className="flex-1 py-2 rounded-xl font-bold text-white transition-all"
                            style={{
                              background: 'linear-gradient(135deg, #16a34a, #15803d)',
                              fontSize: '12px',
                              boxShadow: '0 2px 8px rgba(22,163,74,0.25)',
                            }}
                          >
                            ✓ Approve
                          </button>
                          <button
                            onClick={() => handleReject(req.id)}
                            className="flex-1 py-2 rounded-xl font-bold transition-all"
                            style={{
                              background: '#f8fafc',
                              border: '1px solid #e2e8f0',
                              color: '#64748b',
                              fontSize: '12px',
                            }}
                            onMouseEnter={e => {
                              e.target.style.background = '#fef2f2';
                              e.target.style.color = '#dc2626';
                              e.target.style.borderColor = '#fecaca';
                            }}
                            onMouseLeave={e => {
                              e.target.style.background = '#f8fafc';
                              e.target.style.color = '#64748b';
                              e.target.style.borderColor = '#e2e8f0';
                            }}
                          >
                            ✕ Reject
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {notifications.length > 0 && (
                  <div className="px-5 py-3 text-center" style={{ borderTop: '1px solid #f1f5f9', background: '#fafafa' }}>
                    <p style={{ fontSize: '10px', color: '#94a3b8' }}>Auto-refreshes every 15 seconds</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="w-px h-6 mx-1 hidden md:block" style={{ background: '#e2e8f0' }} />

          {/* USER AVATAR */}
          <div className="hidden md:flex items-center gap-2.5 pl-1">
            <div className="avatar-ring w-9 h-9 cursor-pointer">
              <div className="avatar-inner w-full h-full"
                style={{ background: 'linear-gradient(135deg, #ede9fe, #ddd6fe)' }}>
                <span className="font-bold" style={{ fontSize: '12px', color: '#6366f1' }}>
                  {initials(user?.name)}
                </span>
              </div>
            </div>
            <div className="hidden lg:block">
              <p className="font-bold text-slate-800 leading-none" style={{ fontSize: '13px' }}>
                {user?.name || 'Demo Admin'}
              </p>
              <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                {user?.email || 'hr@taskflow.com'}
              </p>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default TopBar;