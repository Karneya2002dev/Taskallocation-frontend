import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import {
  ListChecks, Clock, Timer, CheckCircle2, Calendar,
  LayoutDashboard, Send, AlertCircle, TrendingUp,
  User as UserIcon, BarChart3, Target, Zap, Bell, X,
  BellRing, Trash2, CheckCheck,
} from "lucide-react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  RadialBarChart, RadialBar, AreaChart, Area,
} from "recharts";
import useUser from "../../hooks/useUser";

const API = "http://localhost:5000";

// ── Tooltip Components ───────────────────────────────────────────────────────
const CustomBarTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: "white", border: "1px solid #f1f5f9", borderRadius: 12, padding: "10px 14px", fontSize: 12, boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
        <p style={{ fontWeight: 700, color: "#334155", marginBottom: 4 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, fontWeight: 600, margin: "2px 0" }}>
            {p.name}: <span style={{ color: "#1e293b" }}>{p.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: "white", border: "1px solid #f1f5f9", borderRadius: 12, padding: "10px 14px", fontSize: 12, boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
        <p style={{ fontWeight: 700, color: payload[0].payload.fill, marginBottom: 2 }}>{payload[0].name}</p>
        <p style={{ color: "#334155", fontWeight: 600 }}>{payload[0].value} tasks</p>
      </div>
    );
  }
  return null;
};

const renderDonutLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.08) return null;
  const RADIAN = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// ── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, icon, color, lightColor, pct, barColor }) => (
  <div
    style={{
      background: "white", borderRadius: 20, border: "1px solid #f1f5f9",
      padding: "20px 20px 16px", boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
      position: "relative", overflow: "hidden",
      transition: "transform 0.2s, box-shadow 0.2s",
    }}
    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.09)"; }}
    onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 1px 6px rgba(0,0,0,0.05)"; }}
  >
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: barColor, borderRadius: "20px 20px 0 0" }} />
    <div style={{ width: 36, height: 36, borderRadius: 11, background: lightColor, display: "flex", alignItems: "center", justifyContent: "center", color, marginBottom: 12 }}>
      {icon}
    </div>
    <p style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 4px" }}>{label}</p>
    <h3 style={{ fontSize: 30, fontWeight: 800, color: "#0f172a", letterSpacing: "-1.5px", lineHeight: 1, margin: "0 0 12px" }}>{value}</h3>
    <div style={{ height: 4, background: "#f1f5f9", borderRadius: 99, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${pct}%`, background: barColor, borderRadius: 99, transition: "width 1s ease" }} />
    </div>
  </div>
);

// ── Notification Modal ───────────────────────────────────────────────────────
const NotificationModal = ({ notifications, onClose, onMarkAllRead, onClearAll, onMarkOneRead }) => {
  const unread = notifications.filter(n => !n.read).length;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)",
          zIndex: 200, backdropFilter: "blur(4px)",
          animation: "fadeIn 0.18s ease",
        }}
      />

      {/* Modal */}
      <div style={{
        position: "fixed", top: "50%", left: "50%",
        transform: "translate(-50%, -50%)",
        width: "min(480px, 92vw)",
        background: "white", borderRadius: 24,
        boxShadow: "0 32px 80px rgba(0,0,0,0.18)",
        zIndex: 201, overflow: "hidden",
        animation: "slideUp 0.22s cubic-bezier(0.34,1.56,0.64,1)",
      }}>

        {/* Modal Header */}
        <div style={{
          background: "linear-gradient(135deg,#1e1b4b 0%,#312e81 60%,#4c1d95 100%)",
          padding: "24px 24px 20px", position: "relative", overflow: "hidden",
        }}>
          {/* decorative circles */}
          <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, borderRadius: "50%", background: "rgba(139,92,246,0.15)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: -20, left: 40, width: 80, height: 80, borderRadius: "50%", background: "rgba(99,102,241,0.1)", pointerEvents: "none" }} />

          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <BellRing size={20} color="white" />
              </div>
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 800, color: "white", margin: "0 0 3px", letterSpacing: "-0.3px" }}>Notifications</h2>
                <p style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", margin: 0 }}>
                  {unread > 0 ? `${unread} unread · ` : "All caught up · "}{notifications.length} total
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

          {/* Action row */}
          {notifications.length > 0 && (
            <div style={{ display: "flex", gap: 8, marginTop: 16, position: "relative" }}>
              <button
                onClick={onMarkAllRead}
                style={{
                  display: "flex", alignItems: "center", gap: 5,
                  fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.85)",
                  background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)",
                  padding: "6px 12px", borderRadius: 8, cursor: "pointer", fontFamily: "inherit",
                }}
              >
                <CheckCheck size={12} /> Mark all read
              </button>
              <button
                onClick={onClearAll}
                style={{
                  display: "flex", alignItems: "center", gap: 5,
                  fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.6)",
                  background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                  padding: "6px 12px", borderRadius: 8, cursor: "pointer", fontFamily: "inherit",
                }}
              >
                <Trash2 size={12} /> Clear all
              </button>
            </div>
          )}
        </div>

        {/* Notification List */}
        <div style={{ maxHeight: 400, overflowY: "auto", padding: "8px 0" }}>
          {notifications.length === 0 ? (
            <div style={{ padding: "52px 24px", textAlign: "center" }}>
              <div style={{ width: 56, height: 56, borderRadius: 18, background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
                <Bell size={24} style={{ color: "#cbd5e1" }} />
              </div>
              <p style={{ fontSize: 14, fontWeight: 700, color: "#334155", margin: "0 0 6px" }}>All caught up!</p>
              <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>No new task assignments yet.</p>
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
                  cursor: "pointer", transition: "background 0.15s",
                  borderLeft: notif.read ? "3px solid transparent" : "3px solid #7c3aed",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "#f8f7ff"; }}
                onMouseLeave={e => { e.currentTarget.style.background = notif.read ? "white" : "linear-gradient(90deg,#faf5ff 0%,#f5f3ff 100%)"; }}
              >
                {/* Avatar */}
                <div style={{
                  width: 40, height: 40, borderRadius: 13, flexShrink: 0,
                  background: `linear-gradient(135deg, ${notif.avatarColor || "#7c3aed"}, ${notif.avatarColor2 || "#6366f1"})`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 14, fontWeight: 800, color: "white",
                  boxShadow: "0 2px 8px rgba(124,58,237,0.2)",
                }}>
                  {(notif.assignedBy || "M").charAt(0).toUpperCase()}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                    <p style={{ fontSize: 12, fontWeight: 700, color: "#0f172a", margin: 0 }}>
                      New task assigned
                    </p>
                    {!notif.read && (
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#7c3aed", flexShrink: 0 }} />
                    )}
                  </div>
                  <p style={{ fontSize: 12, color: "#475569", margin: "0 0 6px", lineHeight: 1.4 }}>
                    <span style={{ fontWeight: 700, color: "#7c3aed" }}>{notif.assignedBy || "Your Manager"}</span>
                    {" "}assigned you{" "}
                    <span style={{ fontWeight: 600, color: "#1e293b" }}>"{notif.title}"</span>
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 10, fontWeight: 600, color: "#94a3b8" }}>
                      {notif.date} · {notif.time}
                    </span>
                    {notif.taskType && (
                      <span style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", background: "#ede9fe", color: "#7c3aed", padding: "2px 7px", borderRadius: 5, border: "1px solid #c4b5fd" }}>
                        {notif.taskType}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal Footer */}
        <div style={{ padding: "12px 20px", borderTop: "1px solid #f1f5f9", background: "#fafbfc", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <p style={{ fontSize: 11, color: "#94a3b8", margin: 0, fontWeight: 600 }}>
            Click a notification to mark it as read
          </p>
        </div>
      </div>
    </>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
const EmpDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [extensionTask, setExtensionTask] = useState("");
  const [reason, setReason] = useState("");
  const [activeView, setActiveView] = useState("overview");

  // ── Notification State ─────────────────────────────────────────────────────
  const [notifications, setNotifications] = useState([]);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [seenTaskIds, setSeenTaskIds] = useState(() => {
    try {
      const stored = localStorage.getItem("emp_seenTaskIds");
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch { return new Set(); }
  });

  const user = useUser();
  const empId = localStorage.getItem("empId");

  const unreadCount = notifications.filter(n => !n.read).length;

  // Avatar gradient palette cycling
  const avatarPalettes = [
    ["#7c3aed", "#6366f1"], ["#059669", "#0d9488"], ["#d97706", "#f59e0b"],
    ["#dc2626", "#e11d48"], ["#2563eb", "#0284c7"], ["#7c3aed", "#ec4899"],
  ];

  // ── API calls ──────────────────────────────────────────────────────────────
  const fetchTasks = useCallback(async () => {
    try {
      if (!empId) return;
      const res = await axios.get(`${API}/tasks/employee/${empId}`);
      const fetched = res.data || [];
      setTasks(fetched);

      // Detect new tasks and build notifications
      setSeenTaskIds(prev => {
        const newNotifs = [];
        fetched.forEach((t, idx) => {
          if (!prev.has(String(t.id))) {
            const palette = avatarPalettes[idx % avatarPalettes.length];
            newNotifs.push({
              id: String(t.id),
              title: t.title,
              assignedBy: t.assigned_by || t.created_by || t.manager_name || "Your Manager",
              taskType: t.type || null,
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
          setNotifications(prev2 => [...newNotifs, ...prev2].slice(0, 30));
        }
        const updated = new Set([...prev, ...fetched.map(t => String(t.id))]);
        try { localStorage.setItem("emp_seenTaskIds", JSON.stringify([...updated])); } catch {}
        return updated;
      });
    } catch (err) {
      console.error("Task Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  }, [empId]);

  useEffect(() => {
    fetchTasks();
    window.addEventListener("taskUpdated", fetchTasks);
    const interval = setInterval(fetchTasks, 5000);
    return () => { clearInterval(interval); window.removeEventListener("taskUpdated", fetchTasks); };
  }, [fetchTasks]);

  // Close modal on Escape key
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") setShowNotifModal(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  const markOneRead = (id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  const clearAll = () => setNotifications([]);

  const markCompleted = async (taskId) => {
    if (!window.confirm("Mark this task as completed? 🎉")) return;
    try {
      const res = await axios.put(`${API}/tasks/update-status/${taskId}`);
      if (res.data.success) { fetchTasks(); alert("Task Completed 🎉"); }
    } catch { alert("Failed to complete task"); }
  };

  const handleExtensionRequest = async (e) => {
    e.preventDefault();
    if (!extensionTask || !reason) return alert("Please fill all fields");
    try {
      await axios.post(`${API}/extension-requests`, {
        taskId: extensionTask, empId, reason,
        requestedEndDate: new Date(new Date().setDate(new Date().getDate() + 2)),
      });
      alert("✅ Extension request sent!");
      setExtensionTask(""); setReason("");
    } catch { alert("❌ Failed to send request"); }
  };

  // ── Derived data ────────────────────────────────────────────────────────────
  const total = tasks.length;
  const norm = (s) => s?.toLowerCase();
  const completed = tasks.filter(t => norm(t.status) === "completed").length;
  const inProgress = tasks.filter(t => norm(t.status) === "in progress").length;
  const pending = tasks.filter(t => !t.status || norm(t.status) === "pending").length;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;

  const pieData = [
    { name: "Completed", value: completed, fill: "#10b981" },
    { name: "In Progress", value: inProgress, fill: "#7c3aed" },
    { name: "Pending", value: pending, fill: "#f59e0b" },
  ].filter(d => d.value > 0);

  const typeMap = {};
  tasks.forEach(t => {
    const k = t.type || "General";
    if (!typeMap[k]) typeMap[k] = { type: k, total: 0, done: 0 };
    typeMap[k].total++;
    if (norm(t.status) === "completed") typeMap[k].done++;
  });
  const typeData = Object.values(typeMap).slice(0, 6);

  const radialData = [
    { name: "Done", value: completionRate, fill: "#10b981" },
    { name: "Active", value: total ? Math.round((inProgress / total) * 100) : 0, fill: "#7c3aed" },
    { name: "Queue", value: total ? Math.round((pending / total) * 100) : 0, fill: "#f59e0b" },
  ];

  const deadlineMap = {};
  tasks.forEach(t => {
    if (!t.end_date) return;
    const d = new Date(t.end_date);
    const key = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    if (!deadlineMap[key]) deadlineMap[key] = { date: key, fullDate: d, tasks: 0, done: 0 };
    deadlineMap[key].tasks++;
    if (norm(t.status) === "completed") deadlineMap[key].done++;
  });
  const deadlineData = Object.values(deadlineMap).sort((a, b) => a.fullDate - b.fullDate).slice(0, 10);

  const getStatusCfg = (status) => {
    const s = status?.toLowerCase();
    if (s === "completed") return { bg: "#064e3b", color: "#34d399", border: "#065f46", dot: "#10b981" };
    if (s === "in progress") return { bg: "#312e81", color: "#818cf8", border: "#3730a3", dot: "#6366f1" };
    return { bg: "#78350f", color: "#fbbf24", border: "#92400e", dot: "#f59e0b" };
  };

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#f6f7fb", flexDirection: "column", gap: 16, fontFamily: "'Inter', system-ui, sans-serif" }}>
      <div style={{ width: 40, height: 40, border: "3px solid #e2e8f0", borderTopColor: "#7c3aed", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <p style={{ color: "#94a3b8", fontSize: 14, fontWeight: 600 }}>Loading Dashboard…</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  // ── RENDER ──────────────────────────────────────────────────────────────────
  return (
    <div style={{ background: "#f6f7fb", minHeight: "100vh", fontFamily: "'Inter', system-ui, sans-serif", paddingBottom: 64 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        .emp-card { background: white; border-radius: 20px; border: 1px solid #f1f5f9; box-shadow: 0 1px 6px rgba(0,0,0,0.05); transition: box-shadow 0.2s; }
        .emp-card:hover { box-shadow: 0 6px 24px rgba(0,0,0,0.08); }
        .task-row { transition: all 0.18s; }
        .task-row:hover { border-color: #c4b5fd !important; transform: translateY(-1px); box-shadow: 0 4px 16px rgba(0,0,0,0.07) !important; }
        .ext-row { transition: all 0.15s; cursor: pointer; }
        .ext-row:hover { background: rgba(255,255,255,0.1) !important; }
        textarea:focus { outline: none; border-color: rgba(139,92,246,0.5) !important; box-shadow: 0 0 0 3px rgba(124,58,237,0.08); }
        .bell-btn:hover { background: #ede9fe !important; border-color: #c4b5fd !important; transform: scale(1.05); }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.45; } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes slideUp { from { opacity:0; transform: translate(-50%,-46%) scale(0.96); } to { opacity:1; transform: translate(-50%,-50%) scale(1); } }
        @keyframes bellWiggle { 0%,100% { transform:rotate(0deg); } 20% { transform:rotate(-14deg); } 40% { transform:rotate(12deg); } 60% { transform:rotate(-8deg); } 80% { transform:rotate(6deg); } }
        .bell-btn:hover svg { animation: bellWiggle 0.5s ease; }
      `}</style>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "28px 20px" }}>

        {/* ── HEADER ──────────────────────────────────────────────────────── */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16, marginBottom: 32 }}>
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#ede9fe", border: "1px solid #c4b5fd", borderRadius: 99, padding: "4px 12px", marginBottom: 10 }}>
              <LayoutDashboard size={11} style={{ color: "#7c3aed" }} />
              <span style={{ fontSize: 10, fontWeight: 800, color: "#7c3aed", textTransform: "uppercase", letterSpacing: "0.08em" }}>Productivity Portal</span>
            </div>
            <h1 style={{ fontSize: "clamp(22px,4vw,30px)", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.5px", margin: "0 0 4px" }}>
              Welcome back,{" "}
              <span style={{ color: "#7c3aed" }}>{user?.name?.split(" ")[0] || "Partner"}</span>
            </h1>
            <p style={{ fontSize: 13, color: "#64748b", fontWeight: 500, margin: 0 }}>
              Your tasks, analytics, and extension requests — all in one place.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>

            {/* ── Bell Button ─────────────────────────────────────────────── */}
            <button
              className="bell-btn"
              onClick={() => setShowNotifModal(true)}
              title="View notifications"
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

            {/* ── Employee ID chip ────────────────────────────────────────── */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, background: "white", padding: "8px 16px 8px 8px", borderRadius: 16, border: "1px solid #f1f5f9", boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
              <div style={{ width: 38, height: 38, background: "linear-gradient(135deg,#7c3aed,#6366f1)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(124,58,237,0.3)" }}>
                <UserIcon size={17} color="white" />
              </div>
              <div>
                <span style={{ display: "block", fontSize: 9, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em" }}>Employee ID</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#7c3aed" }}>{empId || "EMP-XXXX"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── STAT CARDS ──────────────────────────────────────────────────── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 14, marginBottom: 24 }}>
          {[
            { label: "Total",     value: total,      icon: <ListChecks size={16} />, color: "#7c3aed", lightColor: "#ede9fe", barColor: "#7c3aed", pct: 100 },
            { label: "Active",    value: inProgress, icon: <Timer size={16} />,      color: "#2563eb", lightColor: "#dbeafe", barColor: "#3b82f6", pct: total ? Math.round((inProgress/total)*100) : 0 },
            { label: "In Queue",  value: pending,    icon: <Clock size={16} />,       color: "#d97706", lightColor: "#fef3c7", barColor: "#f59e0b", pct: total ? Math.round((pending/total)*100) : 0 },
            { label: "Completed", value: completed,  icon: <CheckCircle2 size={16} />, color: "#059669", lightColor: "#d1fae5", barColor: "#10b981", pct: completionRate },
          ].map((s, i) => <StatCard key={i} {...s} />)}
        </div>

        {/* ── VIEW TABS ───────────────────────────────────────────────────── */}
        <div style={{ display: "flex", gap: 4, background: "white", border: "1px solid #f1f5f9", borderRadius: 14, padding: 4, width: "fit-content", marginBottom: 22, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          {[
            { key: "overview", label: "Analytics",  icon: <BarChart3 size={13} /> },
            { key: "tasks",    label: "My Tasks",   icon: <ListChecks size={13} /> },
            { key: "request",  label: "Extension",  icon: <Send size={13} /> },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveView(tab.key)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "8px 16px", borderRadius: 10, border: "none", cursor: "pointer",
                fontSize: 12, fontWeight: 700, fontFamily: "inherit",
                background: activeView === tab.key ? "#7c3aed" : "transparent",
                color: activeView === tab.key ? "white" : "#94a3b8",
                boxShadow: activeView === tab.key ? "0 2px 8px rgba(124,58,237,0.3)" : "none",
                transition: "all 0.18s",
              }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* ═══════════ ANALYTICS VIEW ════════════════════════════════════════ */}
        {activeView === "overview" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 20 }}>

              {/* Task Distribution Donut */}
              <div className="emp-card" style={{ padding: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                  <div style={{ width: 34, height: 34, background: "#ede9fe", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <TrendingUp size={15} style={{ color: "#7c3aed" }} />
                  </div>
                  <div>
                    <h2 style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", margin: 0 }}>Task Distribution</h2>
                    <p style={{ fontSize: 11, color: "#94a3b8", margin: 0 }}>Status breakdown</p>
                  </div>
                </div>
                {total === 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 200, color: "#cbd5e1" }}>
                    <ListChecks size={32} style={{ marginBottom: 8 }} />
                    <p style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8" }}>No tasks yet</p>
                  </div>
                ) : (
                  <>
                    <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
                      <ResponsiveContainer width={220} height={220}>
                        <PieChart>
                          <Pie data={pieData} cx="50%" cy="50%" innerRadius={58} outerRadius={88} dataKey="value" labelLine={false} label={renderDonutLabel} strokeWidth={0}>
                            {pieData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                          </Pie>
                          <Tooltip content={<CustomPieTooltip />} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
                        <span style={{ fontSize: 28, fontWeight: 800, color: "#0f172a", letterSpacing: "-1px" }}>{completionRate}%</span>
                        <span style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" }}>Done</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }}>
                      {[
                        { color: "#10b981", label: "Completed",   value: completed },
                        { color: "#7c3aed", label: "In Progress", value: inProgress },
                        { color: "#f59e0b", label: "Pending",     value: pending },
                      ].map(l => (
                        <div key={l.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={{ width: 8, height: 8, borderRadius: "50%", background: l.color, flexShrink: 0 }} />
                            <span style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>{l.label}</span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ width: 80, height: 4, background: "#f1f5f9", borderRadius: 99, overflow: "hidden" }}>
                              <div style={{ height: "100%", width: `${total ? (l.value / total) * 100 : 0}%`, background: l.color, borderRadius: 99 }} />
                            </div>
                            <span style={{ fontSize: 11, fontWeight: 700, color: "#1e293b", minWidth: 16, textAlign: "right" }}>{l.value}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Tasks by Type Bar */}
              <div className="emp-card" style={{ padding: 24 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 34, height: 34, background: "#ede9fe", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <BarChart3 size={15} style={{ color: "#7c3aed" }} />
                    </div>
                    <div>
                      <h2 style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", margin: 0 }}>Tasks by Type</h2>
                      <p style={{ fontSize: 11, color: "#94a3b8", margin: 0 }}>Completed vs total</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 12, fontSize: 11, fontWeight: 600 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 4, color: "#64748b" }}>
                      <span style={{ width: 8, height: 8, borderRadius: 2, background: "#c4b5fd", display: "inline-block" }} /> Total
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: 4, color: "#64748b" }}>
                      <span style={{ width: 8, height: 8, borderRadius: 2, background: "#7c3aed", display: "inline-block" }} /> Done
                    </span>
                  </div>
                </div>
                {typeData.length === 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 200, color: "#94a3b8" }}>
                    <BarChart3 size={28} style={{ marginBottom: 8 }} />
                    <p style={{ fontSize: 13, fontWeight: 600 }}>No type data yet</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={typeData} barCategoryGap="30%" barGap={4}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
                      <XAxis dataKey="type" tick={{ fontSize: 11, fill: "#94a3b8", fontWeight: 600 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} />
                      <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "rgba(124,58,237,0.04)" }} />
                      <Bar dataKey="total" name="Total" fill="#c4b5fd" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="done" name="Completed" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Row 2: Deadline Area + Performance Radial */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 20, background: "#0f172a", padding: 20, borderRadius: 20 }}>
              <div className="emp-card" style={{ padding: 24, background: "#1e293b", borderRadius: 16, border: "1px solid #334155" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                  <div style={{ width: 34, height: 34, background: "#065f46", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Calendar size={15} style={{ color: "#34d399" }} />
                  </div>
                  <div>
                    <h2 style={{ fontSize: 13, fontWeight: 700, color: "#f8fafc", margin: 0 }}>Deadline Timeline</h2>
                    <p style={{ fontSize: 11, color: "#94a3b8", margin: 0 }}>Task volume by due date</p>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={deadlineData}>
                    <defs>
                      <linearGradient id="gTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#818cf8" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }} />
                    <Area type="monotone" dataKey="tasks" stroke="#818cf8" fill="url(#gTotal)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="emp-card" style={{ padding: 24, background: "#1e293b", borderRadius: 16, border: "1px solid #334155" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                  <div style={{ width: 34, height: 34, background: "#78350f", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Target size={15} style={{ color: "#fbbf24" }} />
                  </div>
                  <div>
                    <h2 style={{ fontSize: 13, fontWeight: 700, color: "#f8fafc", margin: 0 }}>Performance Rings</h2>
                    <p style={{ fontSize: 11, color: "#94a3b8", margin: 0 }}>Status as % of total</p>
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <ResponsiveContainer width={220} height={220}>
                    <RadialBarChart data={radialData} startAngle={90} endAngle={-270} innerRadius={30} outerRadius={95} barSize={14}>
                      <RadialBar cornerRadius={6} dataKey="value" background={{ fill: "#334155" }} />
                    </RadialBarChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ display: "flex", justifyContent: "center", gap: 14 }}>
                  <span style={{ color: "#34d399", fontSize: 11 }}>● Completed</span>
                  <span style={{ color: "#818cf8", fontSize: 11 }}>● Active</span>
                  <span style={{ color: "#fbbf24", fontSize: 11 }}>● Queue</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════ MY TASKS VIEW ══════════════════════════════════════════ */}
        {activeView === "tasks" && (
          <div className="emp-card" style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 34, height: 34, background: "#ede9fe", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <ListChecks size={15} style={{ color: "#7c3aed" }} />
                </div>
                <div>
                  <h2 style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", margin: 0 }}>Active Assignments</h2>
                  <p style={{ fontSize: 11, color: "#94a3b8", margin: 0 }}>{total} task{total !== 1 ? "s" : ""} assigned</p>
                </div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#7c3aed", background: "#ede9fe", padding: "5px 14px", borderRadius: 99, border: "1px solid #c4b5fd" }}>
                {completionRate}% done
              </span>
            </div>

            {tasks.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 24px", border: "1.5px dashed #e2e8f0", borderRadius: 16 }}>
                <ListChecks size={32} style={{ color: "#cbd5e1", margin: "0 auto 12px", display: "block" }} />
                <p style={{ color: "#94a3b8", fontWeight: 600, fontSize: 13 }}>No active tasks in your queue.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {tasks.map(task => {
                  const cfg = getStatusCfg(task.status);
                  return (
                    <div
                      key={task.id}
                      className="task-row"
                      style={{
                        background: "white", borderRadius: 16,
                        border: "1px solid #f1f5f9", padding: "14px 18px",
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        gap: 12, flexWrap: "wrap",
                        boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, flex: 1, minWidth: 0 }}>
                        <div style={{ width: 38, height: 38, borderRadius: 11, background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          {norm(task.status) === "completed" ? <CheckCircle2 size={16} /> : <ListChecks size={16} />}
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <h3 style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", margin: "0 0 4px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{task.title}</h3>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                            <span style={{ fontSize: 11, color: "#94a3b8", display: "flex", alignItems: "center", gap: 4, fontWeight: 600 }}>
                              <Calendar size={10} style={{ color: "#c4b5fd" }} />
                              Due: <strong style={{ color: "#475569" }}>{task.end_date || "Open"}</strong>
                            </span>
                            {task.type && (
                              <span style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", background: "#f8fafc", color: "#64748b", padding: "2px 8px", borderRadius: 6, border: "1px solid #e2e8f0" }}>
                                {task.type}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                        <span style={{
                          fontSize: 10, fontWeight: 800, textTransform: "uppercase",
                          padding: "4px 12px", borderRadius: 99,
                          background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
                          display: "flex", alignItems: "center", gap: 4,
                        }}>
                          <span style={{ width: 5, height: 5, borderRadius: "50%", background: cfg.dot, animation: norm(task.status) === "in progress" ? "pulse 1.5s infinite" : "none" }} />
                          {task.status || "Pending"}
                        </span>
                        {norm(task.status) !== "completed" && (
                          <button
                            onClick={() => markCompleted(task.id)}
                            style={{
                              fontSize: 11, fontWeight: 700,
                              background: "#d1fae5", color: "#065f46",
                              border: "1px solid #a7f3d0",
                              padding: "5px 12px", borderRadius: 10,
                              cursor: "pointer", fontFamily: "inherit",
                              transition: "all 0.15s",
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = "#a7f3d0"; }}
                            onMouseLeave={e => { e.currentTarget.style.background = "#d1fae5"; }}
                          >
                            Mark Done
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ═══════════ EXTENSION REQUEST VIEW ════════════════════════════════ */}
        {activeView === "request" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 20 }}>
            <div style={{ background: "linear-gradient(160deg,#1e1b4b 0%,#0f172a 100%)", borderRadius: 24, padding: 28, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: -50, right: -50, width: 150, height: 150, borderRadius: "50%", background: "rgba(99,102,241,0.08)", pointerEvents: "none" }} />
              <div style={{ position: "absolute", bottom: -40, left: -30, width: 120, height: 120, borderRadius: "50%", background: "rgba(139,92,246,0.06)", pointerEvents: "none" }} />

              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20, position: "relative" }}>
                <div style={{ padding: 9, background: "rgba(99,102,241,0.15)", borderRadius: 12, border: "1px solid rgba(99,102,241,0.25)" }}>
                  <AlertCircle size={17} style={{ color: "#818cf8" }} />
                </div>
                <div>
                  <h2 style={{ fontSize: 15, fontWeight: 700, color: "white", margin: 0 }}>Request Extension</h2>
                  <p style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", margin: 0 }}>Select a task and explain the delay</p>
                </div>
              </div>

              <p style={{ fontSize: 10, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10, position: "relative" }}>
                Select Assignment
              </p>
              <div style={{ maxHeight: 200, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6, position: "relative", marginBottom: 16 }}>
                {tasks.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "28px 16px", background: "rgba(255,255,255,0.04)", borderRadius: 14, border: "1px dashed rgba(255,255,255,0.1)" }}>
                    <CheckCircle2 size={22} style={{ color: "#818cf8", margin: "0 auto 8px", display: "block" }} />
                    <p style={{ fontSize: 12, fontWeight: 700, color: "white", margin: "0 0 4px" }}>No Active Assignments</p>
                    <p style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", margin: 0 }}>Nothing pending an extension.</p>
                  </div>
                ) : (
                  tasks.map(t => (
                    <div
                      key={t.id}
                      className="ext-row"
                      onClick={() => setExtensionTask(t.id)}
                      style={{
                        padding: "10px 12px", borderRadius: 12, cursor: "pointer",
                        border: extensionTask === t.id ? "1.5px solid rgba(255,255,255,0.6)" : "1.5px solid rgba(255,255,255,0.07)",
                        background: extensionTask === t.id ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.04)",
                      }}
                    >
                      <p style={{ fontSize: 12, fontWeight: 700, color: extensionTask === t.id ? "white" : "rgba(255,255,255,0.65)", margin: "0 0 4px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</p>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ fontSize: 9, fontWeight: 800, textTransform: "uppercase", padding: "2px 8px", borderRadius: 99, background: "rgba(99,102,241,0.18)", color: "#a5b4fc" }}>{t.status || "Pending"}</span>
                        <span style={{ fontSize: 10, color: "rgba(255,255,255,0.3)" }}>Due: {t.end_date || "N/A"}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <label style={{ fontSize: 10, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.08em", display: "block", marginBottom: 8, position: "relative" }}>
                Reason for Delay
              </label>
              <textarea
                style={{ width: "100%", background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.85)", fontSize: 12, borderRadius: 12, padding: "12px 14px", height: 90, resize: "none", fontFamily: "inherit", boxSizing: "border-box", display: "block", marginBottom: 14, position: "relative" }}
                placeholder="Briefly explain why more time is needed..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <button
                onClick={handleExtensionRequest}
                style={{ width: "100%", background: "linear-gradient(135deg,#7c3aed,#6366f1)", border: "none", color: "white", padding: "13px", borderRadius: 13, fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 16px rgba(124,58,237,0.4)", position: "relative" }}
              >
                <Send size={14} /> Submit Extension Request
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="emp-card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", margin: "0 0 16px" }}>Extension Guidelines</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {[
                    { color: "#7c3aed", bg: "#ede9fe", icon: <Zap size={13} />,         title: "Request early",        desc: "Submit extension requests at least 24h before the deadline." },
                    { color: "#d97706", bg: "#fef3c7", icon: <AlertCircle size={13} />,  title: "Be specific",          desc: "Clearly explain the reason so your TL can make an informed decision." },
                    { color: "#059669", bg: "#d1fae5", icon: <CheckCircle2 size={13} />, title: "One request per task", desc: "Multiple extension requests for the same task may not be approved." },
                  ].map((tip, i) => (
                    <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                      <div style={{ width: 32, height: 32, borderRadius: 9, background: tip.bg, color: tip.color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        {tip.icon}
                      </div>
                      <div>
                        <p style={{ fontSize: 12, fontWeight: 700, color: "#1e293b", margin: "0 0 2px" }}>{tip.title}</p>
                        <p style={{ fontSize: 11, color: "#64748b", margin: 0, lineHeight: 1.5 }}>{tip.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="emp-card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", margin: "0 0 14px" }}>Quick Stats</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {[
                    { label: "Total Tasks", value: total,      color: "#7c3aed" },
                    { label: "Completed",   value: completed,  color: "#059669" },
                    { label: "In Progress", value: inProgress, color: "#2563eb" },
                    { label: "Pending",     value: pending,    color: "#d97706" },
                  ].map(s => (
                    <div key={s.label} style={{ background: "#f8fafc", borderRadius: 14, padding: "14px 16px", border: "1px solid #f1f5f9" }}>
                      <p style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", margin: "0 0 4px" }}>{s.label}</p>
                      <p style={{ fontSize: 24, fontWeight: 800, color: s.color, margin: 0, letterSpacing: "-0.5px" }}>{s.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── NOTIFICATION MODAL ──────────────────────────────────────────────── */}
      {showNotifModal && (
        <NotificationModal
          notifications={notifications}
          onClose={() => setShowNotifModal(false)}
          onMarkAllRead={markAllRead}
          onClearAll={clearAll}
          onMarkOneRead={markOneRead}
        />
      )}
    </div>
  );
};

export default EmpDashboard;