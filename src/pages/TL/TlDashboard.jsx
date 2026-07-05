import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import {
  ListChecks,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCcw,
  User as UserIcon,
  Search,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Calendar,
  ArrowUpDown,
  TrendingUp,
  Activity,
  Bell,
  X,
  BellRing,
  CheckCheck,
  Trash2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const TASKS_PER_PAGE = 8;
const API = "http://localhost:5000";

// ── Helpers ────────────────────────────────────────────────────────────────
const getStatus = (task) => {
  if (task.status === "Completed") return "Completed";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(task.end_date);
  return end < today ? "Completed" : "In Progress";
};

const getStatusStyle = (status) => {
  switch (status) {
    case "Completed":
      return { bg: "#e8faf3", color: "#0e9f6e", border: "#a7f3d0", dot: "#10b981" };
    case "In Progress":
      return { bg: "#eff6ff", color: "#2563eb", border: "#bfdbfe", dot: "#3b82f6" };
    default:
      return { bg: "#fffbeb", color: "#d97706", border: "#fde68a", dot: "#f59e0b" };
  }
};

const getPriorityStyle = (priority) => {
  const p = priority || "Medium";
  const map = {
    Urgent: { bg: "#fff1f2", color: "#be123c", border: "#fecdd3" },
    High:   { bg: "#fff7ed", color: "#c2410c", border: "#fed7aa" },
    Medium: { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
    Low:    { bg: "#f8fafc", color: "#475569", border: "#e2e8f0" },
  };
  return map[p] || map.Medium;
};

// ── Mini Sparkline Bar ─────────────────────────────────────────────────────
const MiniBar = ({ value, max, color }) => (
  <div style={{ width: "100%", height: 6, background: "#f1f5f9", borderRadius: 99, overflow: "hidden" }}>
    <div
      style={{
        height: "100%",
        width: `${max > 0 ? (value / max) * 100 : 0}%`,
        background: color,
        borderRadius: 99,
        transition: "width 1s ease",
      }}
    />
  </div>
);

// ── KPI Card ───────────────────────────────────────────────────────────────
const KpiCard = ({ label, value, icon, color, lightColor, progress, description, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    style={{
      background: "white",
      borderRadius: 20,
      border: "1px solid #f1f5f9",
      padding: "22px 24px",
      boxShadow: "0 1px 8px rgba(0,0,0,0.05)",
      position: "relative",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      gap: 14,
    }}
  >
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: color, borderRadius: "20px 20px 0 0" }} />
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
      <div>
        <p style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 6px" }}>
          {label}
        </p>
        <h3 style={{ fontSize: 36, fontWeight: 800, color: "#0f172a", letterSpacing: "-2px", lineHeight: 1, margin: 0 }}>
          {value}
        </h3>
      </div>
      <div style={{ width: 44, height: 44, borderRadius: 14, background: lightColor, display: "flex", alignItems: "center", justifyContent: "center", color, flexShrink: 0 }}>
        {icon}
      </div>
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600 }}>{description}</span>
        <span style={{ fontSize: 11, fontWeight: 700, color }}>{progress}%</span>
      </div>
      <MiniBar value={progress} max={100} color={color} />
    </div>
  </motion.div>
);

// ── Notification Modal ─────────────────────────────────────────────────────
const NotificationModal = ({ notifications, onClose, onMarkAllRead, onClearAll, onMarkOneRead }) => {
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0,
          background: "rgba(15,23,42,0.45)",
          zIndex: 200, backdropFilter: "blur(4px)",
        }}
      />
      <div
        style={{
          position: "fixed", top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          width: "min(480px, 92vw)",
          background: "white", borderRadius: 24,
          boxShadow: "0 32px 80px rgba(0,0,0,0.18)",
          zIndex: 201, overflow: "hidden",
          fontFamily: "'Inter', system-ui, sans-serif",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(135deg,#1e1b4b 0%,#312e81 60%,#4c1d95 100%)",
            padding: "24px 24px 20px",
            position: "relative", overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, borderRadius: "50%", background: "rgba(139,92,246,0.15)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: -20, left: 40, width: 80, height: 80, borderRadius: "50%", background: "rgba(99,102,241,0.1)", pointerEvents: "none" }} />

          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <BellRing size={20} color="white" />
              </div>
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 800, color: "white", margin: "0 0 3px", letterSpacing: "-0.3px" }}>
                  Notifications
                </h2>
                <p style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", margin: 0 }}>
                  {unread > 0 ? `${unread} unread · ` : "All caught up · "}
                  {notifications.length} total
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              style={{ width: 32, height: 32, borderRadius: 10, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0, flexShrink: 0 }}
            >
              <X size={15} color="rgba(255,255,255,0.8)" />
            </button>
          </div>

          {notifications.length > 0 && (
            <div style={{ display: "flex", gap: 8, marginTop: 16, position: "relative" }}>
              <button
                onClick={onMarkAllRead}
                style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.85)", background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", padding: "6px 12px", borderRadius: 8, cursor: "pointer", fontFamily: "inherit" }}
              >
                <CheckCheck size={12} /> Mark all read
              </button>
              <button
                onClick={onClearAll}
                style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.6)", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", padding: "6px 12px", borderRadius: 8, cursor: "pointer", fontFamily: "inherit" }}
              >
                <Trash2 size={12} /> Clear all
              </button>
            </div>
          )}
        </div>

        {/* List */}
        <div style={{ maxHeight: 400, overflowY: "auto", padding: "8px 0" }}>
          {notifications.length === 0 ? (
            <div style={{ padding: "52px 24px", textAlign: "center" }}>
              <div style={{ width: 56, height: 56, borderRadius: 18, background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
                <Bell size={24} style={{ color: "#cbd5e1" }} />
              </div>
              <p style={{ fontSize: 14, fontWeight: 700, color: "#334155", margin: "0 0 6px" }}>All caught up!</p>
              <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>No new notifications yet.</p>
            </div>
          ) : (
            notifications.map((notif, i) => (
              <div
                key={notif.id}
                onClick={() => onMarkOneRead(notif.id)}
                style={{
                  display: "flex", gap: 12, alignItems: "flex-start",
                  padding: "14px 20px",
                  background: notif.read ? "white" : "linear-gradient(90deg,#faf5ff 0%,#f5f3ff 100%)",
                  borderBottom: i < notifications.length - 1 ? "1px solid #f8fafc" : "none",
                  cursor: "pointer",
                  borderLeft: notif.read ? "3px solid transparent" : "3px solid #7c3aed",
                  transition: "background 0.15s",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "#f8f7ff"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = notif.read ? "white" : "linear-gradient(90deg,#faf5ff 0%,#f5f3ff 100%)"; }}
              >
                <div style={{
                  width: 40, height: 40, borderRadius: 13, flexShrink: 0,
                  background: `linear-gradient(135deg, ${notif.avatarColor || "#7c3aed"}, ${notif.avatarColor2 || "#6366f1"})`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 14, fontWeight: 800, color: "white",
                  boxShadow: "0 2px 8px rgba(124,58,237,0.2)",
                }}>
                  {(notif.assignedBy || "H").charAt(0).toUpperCase()}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                    <p style={{ fontSize: 12, fontWeight: 700, color: "#0f172a", margin: 0 }}>New task assigned</p>
                    {!notif.read && (
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#7c3aed", flexShrink: 0 }} />
                    )}
                  </div>
                  <p style={{ fontSize: 12, color: "#475569", margin: "0 0 6px", lineHeight: 1.4 }}>
                    <span style={{ fontWeight: 700, color: "#7c3aed" }}>{notif.assignedBy || "HR"}</span>
                    {" assigned you "}
                    <span style={{ fontWeight: 600, color: "#1e293b" }}>"{notif.title}"</span>
                  </p>
                  <span style={{ fontSize: 10, fontWeight: 600, color: "#94a3b8" }}>
                    {notif.date} · {notif.time}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: "12px 20px", borderTop: "1px solid #f1f5f9", background: "#fafbfc", textAlign: "center" }}>
          <p style={{ fontSize: 11, color: "#94a3b8", margin: 0, fontWeight: 600 }}>
            Click a notification to mark it as read
          </p>
        </div>
      </div>
    </>
  );
};

// ── Main Component ─────────────────────────────────────────────────────────
const TlDashboard = () => {
  const [tasks, setTasks]               = useState([]);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState(null);
  const [searchQuery, setSearchQuery]   = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy]             = useState("deadline");
  const [expandedTaskId, setExpandedTaskId] = useState(null);
  const [currentPage, setCurrentPage]   = useState(1);

  // ── Notification state — EmpDashboard exact same pattern ─────────────────
  const [notifications, setNotifications]   = useState([]);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [seenTaskIds, setSeenTaskIds] = useState(() => {
    try {
      const stored = localStorage.getItem("tl_seenTaskIds");
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch { return new Set(); }
  });

  const empId = localStorage.getItem("empId");
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Avatar gradient palette cycling
  const avatarPalettes = [
    ["#7c3aed", "#6366f1"], ["#059669", "#0d9488"], ["#d97706", "#f59e0b"],
    ["#dc2626", "#e11d48"], ["#2563eb", "#0284c7"], ["#7c3aed", "#ec4899"],
  ];

  // ── Notification helpers ─────────────────────────────────────────────────
  const markAllRead  = () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  const markOneRead  = (id) => setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
  const clearAll     = () => setNotifications([]);

  // Close modal on Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") setShowNotifModal(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // ── Task fetch + notification detection ──────────────────────────────────
  const fetchTasks = useCallback(async (id) => {
    try {
      setLoading(true);
      setError(null);
      // const res = await axios.get(`${API}/tasks/tl/${id}`);
      const res = await axios.get(`${API}/tasks/tl-only/${id}`);
      const fetched = res.data || [];

      const formatted = fetched.map((t) => {
        const status = getStatus(t);
        return {
          ...t,
          deadline: new Date(t.end_date).toLocaleDateString("en-US", {
            month: "short", day: "numeric", year: "numeric",
          }),
          currentStatus: status,
          statusStyle: getStatusStyle(status),
        };
      });
      setTasks(formatted);

      // ── Detect new tasks → build notifications (same as EmpDashboard) ──
      setSeenTaskIds((prev) => {
        const newNotifs = [];
        fetched.forEach((t, idx) => {
          if (!prev.has(String(t.id))) {
            const palette = avatarPalettes[idx % avatarPalettes.length];
            newNotifs.push({
              id: String(t.id),
              title: t.title,
              assignedBy: t.assigned_by || t.created_by || "HR",
              time: t.created_at
                ? new Date(t.created_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
                : "Just now",
              date: t.created_at
                ? new Date(t.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                : "Today",
              read: false,
              avatarColor: palette[0],
              avatarColor2: palette[1],
            });
          }
        });
        if (newNotifs.length > 0) {
          setNotifications((prev2) => [...newNotifs, ...prev2].slice(0, 30));
        }
        const updated = new Set([...prev, ...fetched.map((t) => String(t.id))]);
        try { localStorage.setItem("tl_seenTaskIds", JSON.stringify([...updated])); } catch {}
        return updated;
      });

    } catch {
      setError("Could not load tasks. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, [empId]);

  useEffect(() => {
    if (!empId || empId === "null") return;
    fetchTasks(empId);
    window.addEventListener("taskUpdated", () => fetchTasks(empId));
    const interval = setInterval(() => fetchTasks(empId), 5000);
    return () => {
      clearInterval(interval);
      window.removeEventListener("taskUpdated", () => fetchTasks(empId));
    };
  }, [empId, fetchTasks]);

  useEffect(() => {
    setCurrentPage(1);
    setExpandedTaskId(null);
  }, [searchQuery, statusFilter, sortBy]);

  // ── Derived stats ────────────────────────────────────────────────────────
  const total          = tasks.length;
  const completed      = tasks.filter((t) => t.currentStatus === "Completed").length;
  const pending        = total - completed;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const typeMap = {};
  tasks.forEach((t) => {
    const k = t.type || "General";
    if (!typeMap[k]) typeMap[k] = { type: k, total: 0, done: 0 };
    typeMap[k].total++;
    if (t.currentStatus === "Completed") typeMap[k].done++;
  });
  const chartData = Object.values(typeMap).slice(0, 6);

  const stats = [
    {
      label: "Total Tasks", value: total,
      icon: <ListChecks size={20} />, color: "#7c3aed", lightColor: "#ede9fe",
      description: "Assigned this cycle", progress: 100,
    },
    {
      label: "Completed", value: completed,
      icon: <CheckCircle2 size={20} />, color: "#10b981", lightColor: "#d1fae5",
      description: "Finished tasks", progress: completionRate,
    },
    {
      label: "In Progress", value: pending,
      icon: <Clock size={20} />, color: "#f59e0b", lightColor: "#fef3c7",
      description: "Still in progress",
      progress: total > 0 ? Math.round((pending / total) * 100) : 0,
    },
  ];

  // ── Filter / Sort / Paginate ─────────────────────────────────────────────
  const filteredTasks = tasks
    .filter((task) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        task.title?.toLowerCase().includes(q) ||
        task.assigned?.toLowerCase().includes(q) ||
        task.desc?.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "All" || task.currentStatus === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === "title")    return a.title.localeCompare(b.title);
      if (sortBy === "deadline") return new Date(a.end_date) - new Date(b.end_date);
      return 0;
    });

  const totalPages     = Math.max(1, Math.ceil(filteredTasks.length / TASKS_PER_PAGE));
  const safePage       = Math.min(currentPage, totalPages);
  const paginatedTasks = filteredTasks.slice(
    (safePage - 1) * TASKS_PER_PAGE,
    safePage * TASKS_PER_PAGE
  );
  const startIndex = filteredTasks.length === 0 ? 0 : (safePage - 1) * TASKS_PER_PAGE + 1;
  const endIndex   = Math.min(safePage * TASKS_PER_PAGE, filteredTasks.length);

  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    setExpandedTaskId(null);
  };

  const getPageNumbers = () => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (safePage <= 3)   return [1, 2, 3, 4, "...", totalPages];
    if (safePage >= totalPages - 2)
      return [1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, "...", safePage - 1, safePage, safePage + 1, "...", totalPages];
  };

  // ── Sub-components ───────────────────────────────────────────────────────
  const PagBtn = ({ onClick, disabled, icon, label, active }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: 32, height: 32, borderRadius: 9,
        border: active ? "none" : "1px solid #e2e8f0",
        background: active ? "#7c3aed" : "white",
        color: active ? "white" : "#64748b",
        fontSize: 12, fontWeight: 700,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.4 : 1,
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: active ? "0 2px 8px rgba(124,58,237,0.3)" : "none",
        fontFamily: "inherit", transition: "all 0.15s",
      }}
    >
      {icon || label}
    </button>
  );

  const Pagination = () => (
    <div style={{
      display: "flex", flexWrap: "wrap", alignItems: "center",
      justifyContent: "space-between", gap: 12,
      padding: "14px 24px", borderTop: "1px solid #f1f5f9", background: "#fafbfc",
    }}>
      <p style={{ fontSize: 12, color: "#94a3b8", fontWeight: 600, margin: 0 }}>
        {filteredTasks.length === 0
          ? "No tasks"
          : `Showing ${startIndex}–${endIndex} of ${filteredTasks.length} tasks`}
      </p>
      {totalPages > 1 && (
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <PagBtn onClick={() => goToPage(safePage - 1)} disabled={safePage === 1} icon={<ChevronLeft size={14} />} />
          {getPageNumbers().map((page, i) =>
            page === "..." ? (
              <span key={`e${i}`} style={{ width: 32, textAlign: "center", fontSize: 12, color: "#94a3b8" }}>···</span>
            ) : (
              <PagBtn key={page} onClick={() => goToPage(page)} active={safePage === page} label={page} />
            )
          )}
          <PagBtn onClick={() => goToPage(safePage + 1)} disabled={safePage === totalPages} icon={<ChevronRight size={14} />} />
        </div>
      )}
    </div>
  );

  // ── RENDER ───────────────────────────────────────────────────────────────
  return (
    <div style={{ background: "#f6f7fb", minHeight: "100vh", fontFamily: "'Inter', system-ui, sans-serif", paddingBottom: 64 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        .tl-row:hover { background: #f8f9ff !important; }
        .tl-filter-btn { transition: all 0.15s; }
        .tl-filter-btn:hover { background: #ede9fe !important; color: #7c3aed !important; }
        .tl-task-row:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.07) !important; }
        .bell-btn:hover { background: #ede9fe !important; border-color: #c4b5fd !important; transform: scale(1.05); }
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes pulse   { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
        @keyframes bellWiggle {
          0%,100% { transform: rotate(0deg); }
          20%     { transform: rotate(-14deg); }
          40%     { transform: rotate(12deg); }
          60%     { transform: rotate(-8deg); }
          80%     { transform: rotate(6deg); }
        }
        .bell-btn:hover svg { animation: bellWiggle 0.5s ease; }
      `}</style>

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "28px 24px" }}>

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16, marginBottom: 32 }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#ede9fe", border: "1px solid #c4b5fd", borderRadius: 99, padding: "4px 12px", marginBottom: 10 }}>
              <Activity size={11} style={{ color: "#7c3aed" }} />
              <span style={{ fontSize: 10, fontWeight: 800, color: "#7c3aed", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Team Lead Dashboard
              </span>
            </div>
            <h1 style={{ fontSize: "clamp(22px,4vw,30px)", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.5px", margin: "0 0 4px" }}>
              Team Lead Overview
            </h1>
            <p style={{ fontSize: 13, color: "#64748b", fontWeight: 500, margin: 0 }}>
              Track your team's tasks and progress in real time
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <AnimatePresence>
              {loading && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, color: "#7c3aed", background: "#ede9fe", padding: "6px 14px", borderRadius: 99, border: "1px solid #c4b5fd" }}
                >
                  <RefreshCcw size={11} style={{ animation: "spin 1s linear infinite" }} /> Syncing…
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bell button */}
            <button
              className="bell-btn"
              onClick={() => setShowNotifModal(true)}
              title="Notifications"
              style={{
                position: "relative", width: 44, height: 44, borderRadius: 13,
                background: unreadCount > 0 ? "#ede9fe" : "white",
                border: unreadCount > 0 ? "1px solid #c4b5fd" : "1px solid #f1f5f9",
                boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", padding: 0, transition: "all 0.18s",
              }}
            >
              <Bell size={18} color={unreadCount > 0 ? "#7c3aed" : "#64748b"} />
              {unreadCount > 0 && (
                <span style={{
                  position: "absolute", top: 5, right: 5,
                  minWidth: 18, height: 18, borderRadius: 99,
                  background: "#ef4444", border: "2px solid white",
                  fontSize: 9, fontWeight: 800, color: "white",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  padding: "0 4px", lineHeight: 1,
                }}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {/* TL ID chip */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, background: "white", padding: "8px 16px 8px 8px", borderRadius: 16, border: "1px solid #f1f5f9", boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
              <div style={{ width: 38, height: 38, background: "linear-gradient(135deg,#7c3aed,#6366f1)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(124,58,237,0.3)" }}>
                <UserIcon size={17} color="white" />
              </div>
              <div>
                <span style={{ display: "block", fontSize: 9, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Team Leader</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#7c3aed" }}>ID: {empId}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── KPI Cards + Chart ────────────────────────────────────────────── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1.4fr", gap: 20, marginBottom: 24, alignItems: "stretch" }}>
          {stats.map((s, i) => (
            <KpiCard key={i} {...s} delay={i * 0.07} />
          ))}

          <div style={{ background: "white", borderRadius: 20, border: "1px solid #f1f5f9", padding: "22px 24px", boxShadow: "0 1px 8px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: "#ede9fe", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <TrendingUp size={15} style={{ color: "#7c3aed" }} />
                </div>
                <div>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", margin: 0 }}>Tasks by Type</h3>
                  <p style={{ fontSize: 11, color: "#94a3b8", margin: 0 }}>Completion breakdown</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, fontSize: 11, fontWeight: 600 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 4, color: "#64748b" }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: "#c4b5fd", display: "inline-block" }} /> Total
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 4, color: "#64748b" }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: "#7c3aed", display: "inline-block" }} /> Done
                </span>
              </div>
            </div>
            {chartData.length === 0 ? (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#cbd5e1" }}>
                <TrendingUp size={28} style={{ marginBottom: 8 }} />
                <p style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", margin: 0 }}>No data yet</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={130}>
                <BarChart data={chartData} barCategoryGap="30%" barGap={3}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
                  <XAxis dataKey="type" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: "white", border: "1px solid #f1f5f9", borderRadius: 12, fontSize: 12, boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }} cursor={{ fill: "rgba(124,58,237,0.04)" }} />
                  <Bar dataKey="total" name="Total" fill="#c4b5fd" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="done"  name="Done"  fill="#7c3aed" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* ── Task Panel ──────────────────────────────────────────────────── */}
        <div style={{ background: "white", borderRadius: 20, border: "1px solid #f1f5f9", boxShadow: "0 1px 8px rgba(0,0,0,0.05)", overflow: "hidden" }}>

          <div style={{ padding: "20px 24px", borderBottom: "1px solid #f8fafc" }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: "#ede9fe", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <ListChecks size={15} style={{ color: "#7c3aed" }} />
                </div>
                <div>
                  <h2 style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                    All Tasks
                    <span style={{ background: "#ede9fe", color: "#7c3aed", fontSize: 11, fontWeight: 700, padding: "2px 10px", borderRadius: 99 }}>
                      {filteredTasks.length}
                    </span>
                  </h2>
                  <p style={{ fontSize: 11, color: "#94a3b8", margin: 0 }}>Manage and track team assignments</p>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
                <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", pointerEvents: "none" }} />
                <input
                  type="text"
                  placeholder="Search tasks or assignees..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ width: "100%", boxSizing: "border-box", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: "9px 14px 9px 36px", fontSize: 13, color: "#334155", outline: "none", fontFamily: "inherit" }}
                />
              </div>

              <div style={{ display: "flex", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: 3 }}>
                {["All", "In Progress", "Completed"].map((s) => (
                  <button
                    key={s}
                    className="tl-filter-btn"
                    onClick={() => setStatusFilter(s)}
                    style={{
                      padding: "7px 14px", borderRadius: 9, border: "none", cursor: "pointer",
                      fontSize: 12, fontWeight: 700, fontFamily: "inherit",
                      background: statusFilter === s ? "white" : "transparent",
                      color: statusFilter === s ? "#7c3aed" : "#94a3b8",
                      boxShadow: statusFilter === s ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div style={{ position: "relative" }}>
                <ArrowUpDown size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", pointerEvents: "none" }} />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: "9px 28px 9px 30px", fontSize: 12, fontWeight: 700, color: "#475569", appearance: "none", cursor: "pointer", outline: "none", fontFamily: "inherit" }}
                >
                  <option value="deadline">Deadline</option>
                  <option value="title">Name</option>
                </select>
                <ChevronDown size={12} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", pointerEvents: "none" }} />
              </div>
            </div>
          </div>

          <div style={{ overflowX: "auto", padding: "8px 24px 4px" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 6px" }}>
              <thead>
                <tr>
                  {["Task", "Priority", "Deadline", "Status"].map((h, i) => (
                    <th key={h} style={{ padding: "8px 14px", fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.07em", textAlign: i === 3 ? "right" : "left", whiteSpace: "nowrap" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginatedTasks.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: "center", padding: "60px 0" }}>
                      <ListChecks size={28} style={{ color: "#cbd5e1", margin: "0 auto 10px", display: "block" }} />
                      <p style={{ fontWeight: 700, color: "#64748b", fontSize: 13, margin: "0 0 4px" }}>No tasks found</p>
                      <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>Try adjusting filters</p>
                    </td>
                  </tr>
                ) : (
                  paginatedTasks.map((task, idx) => {
                    const isExpanded = expandedTaskId === task.id;
                    const ss = task.statusStyle;
                    const ps = getPriorityStyle(task.priority);
                    return (
                      <React.Fragment key={task.id || idx}>
                        <motion.tr
                          layout="position"
                          className="tl-task-row"
                          onClick={() => setExpandedTaskId(isExpanded ? null : task.id)}
                          style={{ background: isExpanded ? "#fafaff" : "white", cursor: "pointer", borderRadius: 14, boxShadow: "0 1px 4px rgba(0,0,0,0.04)", transition: "all 0.15s" }}
                        >
                          <td style={{ padding: "14px 14px", borderRadius: "14px 0 0 14px", border: "1px solid #f1f5f9", borderRight: "none", maxWidth: 280 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              {isExpanded
                                ? <ChevronUp   size={14} style={{ color: "#7c3aed", flexShrink: 0 }} />
                                : <ChevronDown size={14} style={{ color: "#cbd5e1", flexShrink: 0 }} />
                              }
                              <div style={{ minWidth: 0 }}>
                                <p style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", margin: "0 0 2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                  {task.title}
                                </p>
                                <p style={{ fontSize: 11, color: "#94a3b8", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                  {task.desc || "Click to see details"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td style={{ padding: "14px 14px", border: "1px solid #f1f5f9", borderLeft: "none", borderRight: "none" }}>
                            <span style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", padding: "4px 10px", borderRadius: 8, background: ps.bg, color: ps.color, border: `1px solid ${ps.border}` }}>
                              {task.priority || "Medium"}
                            </span>
                          </td>

                          <td style={{ padding: "14px 14px", border: "1px solid #f1f5f9", borderLeft: "none", borderRight: "none" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div style={{ width: 30, height: 30, borderRadius: 9, background: "#ede9fe", border: "1px solid #c4b5fd", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "#7c3aed", flexShrink: 0 }}>
                                {task.assigned?.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p style={{ fontSize: 12, fontWeight: 700, color: "#334155", margin: "0 0 2px" }}>{task.assigned}</p>
                                <p style={{ fontSize: 11, color: "#94a3b8", margin: 0, display: "flex", alignItems: "center", gap: 4 }}>
                                  <Calendar size={10} style={{ color: "#c4b5fd" }} />
                                  Due {task.deadline}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td style={{ padding: "14px 14px", borderRadius: "0 14px 14px 0", border: "1px solid #f1f5f9", borderLeft: "none", textAlign: "right" }}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, padding: "5px 12px", borderRadius: 99, background: ss.bg, color: ss.color, border: `1px solid ${ss.border}` }}>
                              <span style={{ width: 6, height: 6, borderRadius: "50%", background: ss.dot, animation: task.currentStatus === "In Progress" ? "pulse 1.5s ease-in-out infinite" : "none" }} />
                              {task.currentStatus}
                            </span>
                          </td>
                        </motion.tr>

                        <AnimatePresence>
                          {isExpanded && (
                            <motion.tr
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.15 }}
                            >
                              <td colSpan={4} style={{ padding: "0 8px 8px" }}>
                                <div style={{ background: "#fafaff", borderRadius: 14, border: "1px solid #ede9fe", padding: "18px 20px", display: "grid", gridTemplateColumns: "1fr auto", gap: 20 }}>
                                  <div>
                                    <p style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 8px" }}>Description</p>
                                    <p style={{ fontSize: 12, color: "#475569", lineHeight: 1.6, margin: 0 }}>
                                      {task.description || task.desc || "No description provided for this task."}
                                    </p>
                                  </div>
                                  <div style={{ display: "flex", gap: 24, flexShrink: 0, flexWrap: "wrap" }}>
                                    {[
                                      { label: "Priority", value: task.priority || "Medium" },
                                      { label: "Type",     value: task.type || "General" },
                                      { label: "Task ID",  value: `#${task.id}`, purple: true },
                                    ].map(({ label, value, purple }) => (
                                      <div key={label} style={{ textAlign: "center" }}>
                                        <p style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", margin: "0 0 4px" }}>{label}</p>
                                        <p style={{ fontSize: 13, fontWeight: 700, color: purple ? "#7c3aed" : "#0f172a", margin: 0 }}>{value}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </td>
                            </motion.tr>
                          )}
                        </AnimatePresence>
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <Pagination />
        </div>
      </div>

      {/* ── Notification Modal ───────────────────────────────────────────── */}
      {showNotifModal && (
        <NotificationModal
          notifications={notifications}
          onClose={() => setShowNotifModal(false)}
          onMarkAllRead={markAllRead}
          onClearAll={clearAll}
          onMarkOneRead={markOneRead}
        />
      )}

      {/* ── Error Toast ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: "#0f172a", color: "white", padding: "12px 20px", borderRadius: 16, boxShadow: "0 8px 32px rgba(0,0,0,0.2)", display: "flex", alignItems: "center", gap: 10, zIndex: 50, border: "1px solid #1e293b", maxWidth: "90vw" }}
          >
            <AlertCircle size={16} style={{ color: "#f87171", flexShrink: 0 }} />
            <span style={{ fontSize: 13, fontWeight: 600 }}>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TlDashboard;