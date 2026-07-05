import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  CheckCircle2, Clock, AlertCircle, RefreshCw, ListTodo,
  Target, BarChart2, TrendingUp, Zap, Shield,
  AlertTriangle, CheckCircle, ChevronLeft, ChevronRight,
  Calendar, Activity, Users, Award,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";

const API_BASE = "http://localhost:5000";

// ═══════════════════════════════════════════════════════════════
// WORKING DAY UTILITIES
// - All Sundays excluded
// - Only 3rd Saturday of each month excluded
// - All other days are working days
// ═══════════════════════════════════════════════════════════════

const isSunday = (d) => d.getDay() === 0;

const isThirdSaturday = (date) => {
  if (date.getDay() !== 6) return false;
  let satCount = 0;
  for (let day = 1; day <= date.getDate(); day++) {
    if (new Date(date.getFullYear(), date.getMonth(), day).getDay() === 6) satCount++;
  }
  return satCount === 3;
};

const isWorkingDay = (d) => !isSunday(d) && !isThirdSaturday(d);

const countWorkingDays = (startDate, endDate) => {
  const start = new Date(startDate); start.setHours(0, 0, 0, 0);
  const end   = new Date(endDate);   end.setHours(0, 0, 0, 0);
  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    if (isWorkingDay(cur)) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
};

const toISO     = (d) => d.toISOString().split("T")[0];
const toDisplay = (d) => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const toShort   = (d) => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
const toDayName = (d) => d.toLocaleDateString("en-IN", { weekday: "short" });

// ═══════════════════════════════════════════════════════════════
// MONTH WEEKS BUILDER — mirrors PerformanceDashboard
// ═══════════════════════════════════════════════════════════════

const getMonthWeeks = (year, month) => {
  const firstDay = new Date(year, month, 1);
  const lastDay  = new Date(year, month + 1, 0);
  const today    = new Date(); today.setHours(0, 0, 0, 0);

  const weeks = [];
  let weekNum = 1;
  let weekStart = new Date(firstDay);
  const dow = weekStart.getDay();
  if (dow !== 1) weekStart.setDate(weekStart.getDate() + (dow === 0 ? -6 : 1 - dow));

  while (weekStart <= lastDay) {
    const weekEnd      = new Date(weekStart); weekEnd.setDate(weekStart.getDate() + 6);
    const clampedStart = weekStart < firstDay ? new Date(firstDay) : new Date(weekStart);
    const clampedEnd   = weekEnd   > lastDay  ? new Date(lastDay)  : new Date(weekEnd);

    const chips = [];
    const cur = new Date(clampedStart);
    while (cur <= clampedEnd) {
      const d = new Date(cur);
      chips.push({
        label:      toShort(d),
        dayName:    toDayName(d),
        isoDate:    toISO(d),
        isWorking:  isWorkingDay(d),
        isSunday:   isSunday(d),
        isThirdSat: isThirdSaturday(d),
        isToday:    d.getTime() === today.getTime(),
      });
      cur.setDate(cur.getDate() + 1);
    }

    weeks.push({
      weekNum,
      label:             `Week ${weekNum}`,
      start:             toISO(clampedStart),
      end:               toISO(clampedEnd),
      startDisplay:      toDisplay(clampedStart),
      endDisplay:        toDisplay(clampedEnd),
      chips,
      isCurrent:         today >= clampedStart && today <= clampedEnd,
      workingDays:       countWorkingDays(clampedStart, clampedEnd),
      weeklyPerformance: 0,
    });

    weekStart = new Date(weekEnd); weekStart.setDate(weekStart.getDate() + 1);
    weekNum++;
  }
  return weeks;
};

// ═══════════════════════════════════════════════════════════════
// KPI RATING
// ═══════════════════════════════════════════════════════════════

const getKpiRating = (score) => {
  const s = Number(score) || 0;
  if (s >= 90) return { rating: "Excellent",        color: "#15803d", bg: "#dcfce7", border: "#86efac" };
  if (s >= 75) return { rating: "Good",             color: "#1d4ed8", bg: "#dbeafe", border: "#93c5fd" };
  if (s >= 60) return { rating: "Average",          color: "#d97706", bg: "#fef3c7", border: "#fcd34d" };
  return             { rating: "Needs Improvement", color: "#dc2626", bg: "#fee2e2", border: "#fca5a5" };
};

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

// ═══════════════════════════════════════════════════════════════
// TASK UTILITIES
// ═══════════════════════════════════════════════════════════════

const normaliseTask = (task) => {
  let assigneeArr = [];
  try { assigneeArr = JSON.parse(task.assignee || "[]"); } catch { assigneeArr = []; }
  return {
    ...task,
    progress:       Math.min(100, Math.max(0, Number(task.progress) || 0)),
    daily_progress: task.daily_progress || "[]",
    assigneeList:   assigneeArr,
    assignedTo:     assigneeArr.join(", ") || "Unassigned",
  };
};

const isTaskDone = (task) => {
  if (!task) return false;
  const st = (task.status || "").toLowerCase();
  if (st === "completed" || st === "done") return true;
  if (task.progress >= 100) return true;
  try {
    const daily = JSON.parse(task.daily_progress || "[]");
    const last  = daily[daily.length - 1];
    return last != null && Number(last.progress) === 100;
  } catch { return false; }
};

const statusMeta = (p) => {
  const n = Number(p) || 0;
  if (n >= 100) return { label: "Completed",  bg: "#dcfce7", color: "#15803d", border: "#bbf7d0" };
  if (n > 0)    return { label: "In Progress", bg: "#dbeafe", color: "#1d4ed8", border: "#bfdbfe" };
  return              { label: "Pending",      bg: "#f1f5f9", color: "#64748b", border: "#e2e8f0" };
};

const priorityMeta = (p) => {
  const lp = (p || "").toLowerCase();
  if (lp === "high")   return { bg: "#fee2e2", color: "#dc2626", dot: "#ef4444" };
  if (lp === "medium") return { bg: "#fef3c7", color: "#d97706", dot: "#f59e0b" };
  return                      { bg: "#dcfce7", color: "#16a34a", dot: "#22c55e" };
};

const mkInitials = (name) =>
  (name || "U").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—";

const getDaysRemaining = (endDate) => {
  if (!endDate) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const end   = new Date(endDate); end.setHours(0, 0, 0, 0);
  return Math.ceil((end - today) / 86400000);
};

// ═══════════════════════════════════════════════════════════════
// DESIGN TOKENS
// ═══════════════════════════════════════════════════════════════

const T = {
  navy:    "#0f1628",
  navy2:   "#1a2540",
  muted:   "#64748b",
  border:  "#e2e8f0",
  surface: "#f8fafc",
  blue:    "#3b82f6",
  indigo:  "#6366f1",
  white:   "#ffffff",
};

// ═══════════════════════════════════════════════════════════════
// UI PRIMITIVES
// ═══════════════════════════════════════════════════════════════

const KpiBadge = ({ score, size = "sm" }) => {
  const kpi = getKpiRating(score);
  const Icon = score >= 90 ? Award
             : score >= 75 ? CheckCircle2
             : score >= 60 ? Activity
             : AlertCircle;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: size === "lg" ? "4px 12px" : "3px 9px",
      borderRadius: 100, fontSize: size === "lg" ? 11 : 10, fontWeight: 700,
      background: kpi.bg, color: kpi.color, border: `1px solid ${kpi.border}`,
      whiteSpace: "nowrap", flexShrink: 0,
    }}>
      <Icon size={size === "lg" ? 11 : 9} strokeWidth={2.5} />
      {kpi.rating}
    </span>
  );
};

const MiniProgressBar = ({ pct, gradient = "linear-gradient(90deg,#3b82f6,#6366f1)", width = 80 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
    <div style={{ width, height: 6, background: "#f1f5f9", borderRadius: 99, overflow: "hidden", flexShrink: 0 }}>
      <div style={{ height: "100%", width: `${Math.min(pct || 0, 100)}%`, background: gradient, borderRadius: 99 }} />
    </div>
    <span style={{ fontSize: 13, fontWeight: 700, color: T.navy, minWidth: 36 }}>{Math.round(pct || 0)}%</span>
  </div>
);

const SectionCard = ({ children, style }) => (
  <div style={{
    background: T.white, border: `1px solid ${T.border}`,
    borderRadius: 16, boxShadow: "0 1px 6px rgba(0,0,0,0.05)", ...style,
  }}>
    {children}
  </div>
);

const CardHeader = ({ title, subtitle, icon: Icon, right }) => (
  <div style={{
    display: "flex", alignItems: "flex-start", justifyContent: "space-between",
    flexWrap: "wrap", gap: 10, padding: "18px 24px", borderBottom: `1px solid ${T.border}`,
  }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      {Icon && (
        <div style={{ width: 32, height: 32, borderRadius: 9, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon size={15} color={T.blue} strokeWidth={2} />
        </div>
      )}
      <div>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: T.navy, margin: 0 }}>{title}</h3>
        {subtitle && <p style={{ fontSize: 11, color: T.muted, margin: "2px 0 0", fontWeight: 500 }}>{subtitle}</p>}
      </div>
    </div>
    {right}
  </div>
);

// ═══════════════════════════════════════════════════════════════
// STAT CARD
// ═══════════════════════════════════════════════════════════════

const StatCard = ({ label, value, sub, icon: Icon, accent, trend, badge }) => (
  <div
    style={{
      background: T.white, border: `1px solid ${T.border}`, borderRadius: 16,
      padding: "20px", position: "relative", overflow: "hidden",
      boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
      transition: "transform 0.18s, box-shadow 0.18s", cursor: "default",
    }}
    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.09)"; }}
    onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 1px 6px rgba(0,0,0,0.05)"; }}
  >
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: accent, borderRadius: "16px 16px 0 0" }} />
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14, marginTop: 4 }}>
      <div style={{ width: 40, height: 40, borderRadius: 12, background: accent, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon size={18} color="#fff" strokeWidth={2} />
      </div>
      {trend && (
        <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 10, fontWeight: 700, color: "#059669", background: "#ecfdf5", padding: "3px 8px", borderRadius: 100 }}>
          <TrendingUp size={10} /> {trend}
        </span>
      )}
      {badge && !trend && (
        <span style={{ fontSize: 10, fontWeight: 700, color: T.blue, background: "#eff6ff", padding: "3px 8px", borderRadius: 100 }}>{badge}</span>
      )}
    </div>
    <p style={{ fontSize: 10, fontWeight: 700, color: T.muted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>{label}</p>
    <h3 style={{ fontSize: 24, fontWeight: 800, color: T.navy, lineHeight: 1, margin: 0 }}>{value}</h3>
    {sub && <p style={{ fontSize: 11, color: T.muted, margin: "6px 0 0", fontWeight: 500 }}>{sub}</p>}
  </div>
);

// ═══════════════════════════════════════════════════════════════
// WEEK SELECTOR
// ═══════════════════════════════════════════════════════════════

const WeekSelector = ({ weeks, selectedWeekIndex, onSelectWeek }) => (
  <SectionCard style={{ marginBottom: 20 }}>
    <CardHeader
      title="Select Week"
      icon={Calendar}
      subtitle="Red = Sunday · Blue = 3rd Saturday (excluded) · Green = Working day"
    />
    <div style={{ padding: "16px 24px" }}>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {weeks.map((week, idx) => {
          const isActive  = selectedWeekIndex === idx;
          const isCurrent = week.isCurrent;
          return (
            <div
              key={week.weekNum}
              onClick={() => onSelectWeek(idx)}
              style={{
                flex: "1 1 auto", minWidth: 90,
                border: `1.5px solid ${isActive ? "#a78bfa" : isCurrent ? "#6366f1" : T.border}`,
                borderRadius: 10, padding: "10px 8px", cursor: "pointer",
                background: isActive ? "linear-gradient(135deg,#ede9fe,#ddd6fe)" : isCurrent ? "#f5f3ff" : T.surface,
                boxShadow: isCurrent && !isActive ? "0 0 0 2px #6366f1" : "none",
                transition: "all 0.15s", textAlign: "center",
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 800, color: isActive ? "#4f46e5" : T.navy, marginBottom: 2 }}>{week.label}</div>
              <div style={{ fontSize: 9, color: T.muted, fontWeight: 600, marginBottom: 6 }}>{week.workingDays} Working</div>
              <div style={{ display: "flex", gap: 3, flexWrap: "wrap", justifyContent: "center" }}>
                {week.chips.map((chip) => (
                  <div key={chip.isoDate} style={{
                    borderRadius: 6, padding: "3px 5px", fontSize: 9, fontWeight: 600, textAlign: "center", minWidth: 28,
                    background: chip.isToday ? "#ede9fe" : chip.isSunday ? "#fef2f2" : chip.isThirdSat ? "#eff6ff" : "#f0fdf4",
                    color:      chip.isToday ? "#6366f1" : chip.isSunday ? "#ef4444" : chip.isThirdSat ? "#3b82f6" : "#16a34a",
                  }}>
                    <div>{chip.dayName}</div>
                    <div style={{ fontSize: 8 }}>{chip.label.split(" ")[0]}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {weeks[selectedWeekIndex] && (
        <div style={{ marginTop: 12, padding: "10px 14px", borderRadius: 10, background: T.surface, border: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 8 }}>
          <Calendar size={12} color={T.muted} />
          <span style={{ fontSize: 11, fontWeight: 600, color: T.muted }}>
            {weeks[selectedWeekIndex].startDisplay} — {weeks[selectedWeekIndex].endDisplay}
          </span>
          <span style={{ fontSize: 11, color: T.border }}>|</span>
          <CheckCircle2 size={12} color="#16a34a" />
          <span style={{ fontSize: 11, fontWeight: 600, color: T.muted }}>
            {weeks[selectedWeekIndex].workingDays} Working Days
          </span>
        </div>
      )}
    </div>
  </SectionCard>
);

// ═══════════════════════════════════════════════════════════════
// WEEKLY PERFORMANCE BREAKDOWN
// Weekly% = Σ(daily%) ÷ working days in that week
// Monthly% = Σ(daily%) ÷ total working days in month (backend)
// ═══════════════════════════════════════════════════════════════

const WeeklyPerfBreakdown = ({ weeks, monthlyPerf, totalWorkingDays, selectedWeekIndex }) => {
  if (!weeks.length) return null;

  return (
    <SectionCard>
      <CardHeader
        title="Weekly Performance Breakdown"
        icon={BarChart2}
        subtitle={`Monthly = Σ(daily%) ÷ ${totalWorkingDays || "N"} total working days · Sundays & 3rd Saturdays excluded`}
        right={
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 10, background: "#ede9fe", border: "1px solid #c4b5fd" }}>
            <BarChart2 size={12} color="#6366f1" />
            <span style={{ fontSize: 11, fontWeight: 700, color: "#4f46e5" }}>Monthly: {monthlyPerf}%</span>
          </div>
        }
      />

      {/* Week cards */}
      <div style={{
        display: "grid",
        gridTemplateColumns: `repeat(${Math.min(weeks.length, 4)}, 1fr)`,
        gap: 14, padding: "20px 24px",
      }}>
        {weeks.map((week, idx) => {
          const kpi        = getKpiRating(week.weeklyPerformance);
          const hasData    = (week.weeklyPerformance || 0) > 0;
          const isSelected = selectedWeekIndex === idx;
          return (
            <div key={week.weekNum} style={{
              padding: "16px", borderRadius: 12, textAlign: "center",
              background: isSelected ? "#f5f3ff" : hasData ? "#fafbff" : T.surface,
              border: `1.5px solid ${isSelected ? "#a78bfa" : hasData ? "#e0e7ff" : T.border}`,
            }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: T.muted, textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 8px" }}>
                {week.label}
              </p>
              <p style={{ fontSize: 28, fontWeight: 800, color: hasData ? T.navy : T.muted, margin: "0 0 2px", lineHeight: 1 }}>
                {hasData ? `${week.weeklyPerformance}%` : "—"}
              </p>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 4, margin: "6px 0 8px" }}>
                <Calendar size={10} color={T.muted} />
                <span style={{ fontSize: 10, color: T.muted }}>{week.workingDays} working days</span>
              </div>
              <KpiBadge score={week.weeklyPerformance} />
            </div>
          );
        })}
      </div>

      {/* Monthly footer */}
      <div style={{
        margin: "0 24px 20px", padding: "14px 18px", borderRadius: 12,
        background: `linear-gradient(135deg,${T.navy},${T.navy2})`,
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Activity size={14} color="#94a3b8" />
          <span style={{ fontSize: 11, fontWeight: 600, color: "#ffff" }}>
            Monthly Performance — {totalWorkingDays || "?"} total working days
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10,  }}>
          <MiniProgressBar pct={monthlyPerf} />
          <KpiBadge score={monthlyPerf} />
        </div>
      </div>
    </SectionCard>
  );
};

// ═══════════════════════════════════════════════════════════════
// TASK TABLE
// ═══════════════════════════════════════════════════════════════

const TaskTable = ({ tasks, selectedTask, onSelectTask, priorityFilter, setPriorityFilter }) => {
  const priorities      = ["All", "High", "Medium", "Low"];
  const completedCount  = tasks.filter(isTaskDone).length;
  const inProgressCount = tasks.filter(t => !isTaskDone(t) && (t.progress || 0) > 0).length;
  const pendingCount    = tasks.filter(t => !isTaskDone(t) && (t.progress || 0) === 0).length;

  const filtered = priorityFilter === "All"
    ? tasks
    : tasks.filter(t => (t.priority || "").toLowerCase() === priorityFilter.toLowerCase());

  const avgProg = tasks.length
    ? Math.round(tasks.reduce((s, t) => s + (isTaskDone(t) ? 100 : t.progress), 0) / tasks.length)
    : 0;

  return (
    <SectionCard>
      <div style={{
        padding: "16px 24px", borderBottom: `1px solid ${T.border}`,
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ListTodo size={15} color={T.blue} strokeWidth={2} />
          </div>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: T.navy, margin: 0 }}>Task Overview</h3>
          <span style={{ fontSize: 11, color: T.muted }}>({filtered.length} tasks)</span>
          <div style={{ display: "flex", gap: 6 }}>
            {[
              { label: `${completedCount} Done`,        bg: "#dcfce7", color: "#15803d", Icon: CheckCircle2 },
              { label: `${inProgressCount} In Progress`,bg: "#dbeafe", color: "#1d4ed8", Icon: Clock },
              { label: `${pendingCount} Pending`,       bg: "#fef3c7", color: "#d97706", Icon: AlertCircle },
            ].map(p => (
              <span key={p.label} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 100, background: p.bg, color: p.color }}>
                <p.Icon size={9} strokeWidth={2.5} /> {p.label}
              </span>
            ))}
          </div>
        </div>
        <select
          value={priorityFilter}
          onChange={e => setPriorityFilter(e.target.value)}
          style={{ border: `1px solid ${T.border}`, background: T.white, borderRadius: 10, padding: "6px 10px", fontSize: 11, fontWeight: 600, color: T.navy, cursor: "pointer", outline: "none" }}
        >
          {priorities.map(p => <option key={p} value={p}>{p === "All" ? "All Priorities" : p}</option>)}
        </select>
      </div>

      {/* Team avg bar */}
      <div style={{ padding: "10px 24px", background: T.surface, borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 12 }}>
        <Users size={12} color={T.muted} />
        <span style={{ fontSize: 11, color: T.muted, fontWeight: 600, whiteSpace: "nowrap" }}>Team avg progress</span>
        <div style={{ flex: 1, height: 6, background: "#e2e8f0", borderRadius: 99, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${avgProg}%`, background: "linear-gradient(90deg,#3b82f6,#6366f1)", borderRadius: 99, transition: "width 0.7s" }} />
        </div>
        <span style={{ fontSize: 12, fontWeight: 800, color: T.blue, whiteSpace: "nowrap" }}>{avgProg}%</span>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 620 }}>
          <thead>
            <tr style={{ background: T.surface }}>
              {["#", "Task", "Assignee", "Priority", "Date Range", "Progress", "Status"].map(h => (
                <th key={h} style={{ padding: "11px 16px", textAlign: "left", fontSize: 10, fontWeight: 700, color: T.muted, textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: "48px 0", textAlign: "center", fontSize: 13, color: T.muted }}>No tasks found.</td></tr>
            ) : (
              filtered.map((task, i) => {
                const done       = isTaskDone(task);
                const effProg    = done ? 100 : task.progress;
                const status     = statusMeta(effProg);
                const pri        = priorityMeta(task.priority);
                const tDays      = getDaysRemaining(task.end_date);
                const overdue    = tDays !== null && tDays < 0 && !done;
                const isSelected = selectedTask?.id === task.id;

                return (
                  <tr
                    key={task.id ?? i}
                    onClick={() => onSelectTask(task)}
                    style={{ borderTop: `1px solid ${T.border}`, cursor: "pointer", background: isSelected ? "#eff6ff" : "transparent", transition: "background 0.15s" }}
                    onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = "#f8fafc"; }}
                    onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}
                  >
                    <td style={{ padding: "12px 16px", fontSize: 11, color: T.muted }}>{i + 1}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <p style={{ fontSize: 12, fontWeight: 700, color: T.navy, margin: 0 }}>{task.title}</p>
                      {task.description && (
                        <p style={{ fontSize: 10, color: T.muted, margin: "2px 0 0", maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{task.description}</p>
                      )}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      {task.assigneeList?.length > 0 ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          {task.assigneeList.map((emp, ai) => (
                            <div key={ai} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#eff6ff", border: "1px solid #bfdbfe", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, fontWeight: 800, color: T.blue, flexShrink: 0 }}>
                                {mkInitials(emp)}
                              </div>
                              <span style={{ fontSize: 11, fontWeight: 600, color: "#475569", maxWidth: 80, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{emp}</span>
                            </div>
                          ))}
                        </div>
                      ) : <span style={{ fontSize: 11, color: T.muted }}>Unassigned</span>}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 9px", borderRadius: 100, fontSize: 10, fontWeight: 700, background: pri.bg, color: pri.color }}>
                        <span style={{ width: 5, height: 5, borderRadius: "50%", background: pri.dot, flexShrink: 0 }} />
                        {task.priority || "Low"}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 11, color: T.muted, whiteSpace: "nowrap" }}>
                      {formatDate(task.start_date)} — {" "}
                      <span style={{ color: overdue ? "#ef4444" : T.muted, fontWeight: overdue ? 700 : 400 }}>
                        {formatDate(task.end_date)}
                      </span>
                      {overdue && (
                        <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 9, color: "#ef4444", fontWeight: 700, marginTop: 2 }}>
                          <AlertTriangle size={9} /> {Math.abs(tDays)}d overdue
                        </span>
                      )}
                      {task.start_date && task.end_date && (
                        <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 9, color: "#94a3b8", marginTop: 2 }}>
                          <Calendar size={9} /> {countWorkingDays(task.start_date, task.end_date)} working days
                        </span>
                      )}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 72, height: 6, background: "#f1f5f9", borderRadius: 99, overflow: "hidden", flexShrink: 0 }}>
                          <div style={{
                            height: "100%", width: `${effProg}%`, borderRadius: 99,
                            background: effProg >= 80 ? "linear-gradient(90deg,#22c55e,#4ade80)"
                                      : effProg >= 60 ? "linear-gradient(90deg,#f59e0b,#fbbf24)"
                                      : "linear-gradient(90deg,#ef4444,#f87171)",
                          }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 800, color: T.navy }}>{effProg}%</span>
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ padding: "3px 9px", borderRadius: 8, border: `1px solid ${status.border}`, fontSize: 10, fontWeight: 700, background: status.bg, color: status.color }}>
                        {status.label}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
            {filtered.length > 0 && (
              <tr style={{ borderTop: `2px solid ${T.border}`, background: T.surface }}>
                <td colSpan={5} style={{ padding: "11px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Users size={11} color={T.muted} />
                    <span style={{ fontSize: 11, fontWeight: 700, color: T.muted }}>Team Average</span>
                  </div>
                </td>
                <td style={{ padding: "11px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 72, height: 6, background: "#f1f5f9", borderRadius: 99, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${avgProg}%`, background: "linear-gradient(90deg,#3b82f6,#6366f1)", borderRadius: 99 }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 800, color: T.blue }}>{avgProg}%</span>
                  </div>
                </td>
                <td />
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
};

// ═══════════════════════════════════════════════════════════════
// CHART TOOLTIP
// ═══════════════════════════════════════════════════════════════

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: T.navy, borderRadius: 10, padding: "8px 14px", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 8px 24px rgba(0,0,0,0.25)" }}>
      <p style={{ fontSize: 10, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: p.color, flexShrink: 0 }} />
          <span style={{ fontSize: 14, fontWeight: 800, color: "#fff" }}>{p.value}%</span>
        </div>
      ))}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// MAIN TL REPORTS PAGE
// ═══════════════════════════════════════════════════════════════

const TLReports = () => {
  const empId = localStorage.getItem("empId");
  const today = new Date();

  const [tasks,             setTasks            ] = useState([]);
  const [dashStats,         setDashStats        ] = useState(null);
  const [perfData,          setPerfData         ] = useState(null);
  const [deadlineAdjs,      setDeadlineAdjs     ] = useState([]);
  const [selectedTask,      setSelectedTask     ] = useState(null);
  const [loading,           setLoading          ] = useState(true);
  const [refreshing,        setRefreshing       ] = useState(false);
  const [error,             setError            ] = useState(null);
  const [priorityFilter,    setPriorityFilter   ] = useState("All");
  const [selMonth,          setSelMonth         ] = useState(today.getMonth());
  const [selYear,           setSelYear          ] = useState(today.getFullYear());
  const [weeks,             setWeeks            ] = useState([]);
  const [selectedWeekIndex, setSelectedWeekIndex] = useState(0);
  const [weekLoading,       setWeekLoading      ] = useState(false);

  // ── Fetch weekly performance from /performance/weekly ────────
  // Same endpoint as PerformanceDashboard — confirmed correct HR formula:
  // Weekly% = Σ(daily%) ÷ working days in that week
  const fetchWeekPerf = useCallback(async (builtWeeks) => {
    if (!builtWeeks.length || !empId) return builtWeeks;
    setWeekLoading(true);
    try {
      const updated = [...builtWeeks];
      await Promise.all(
        builtWeeks.map(async (week, idx) => {
          try {
            const res  = await axios.get(`${API_BASE}/performance/weekly`, { params: { start: week.start, end: week.end, empId } });
            const data = Array.isArray(res.data) ? res.data : res.data?.employees || [];
            const mine = data.find(e => String(e.empId) === String(empId)) || data[0];
            updated[idx] = { ...updated[idx], weeklyPerformance: Number(mine?.weeklyPerformance || 0), daysWithData: mine?.daysWithData || 0 };
          } catch {
            updated[idx] = { ...updated[idx], weeklyPerformance: 0 };
          }
        })
      );
      return updated;
    } finally {
      setWeekLoading(false);
    }
  }, [empId]);

  const fetchAll = useCallback(async (isRefresh = false) => {
    try {
      isRefresh ? setRefreshing(true) : setLoading(true);
      setError(null);

      const [dashRes, tasksRes, perfRes, deadlineRes] = await Promise.all([
        axios.get(`${API_BASE}/dashboard/${empId}`),
        axios.get(`${API_BASE}/tasks/tl/${empId}`),
        axios.get(`${API_BASE}/performance/monthly/${empId}`, { params: { year: selYear, month: selMonth } }),
        axios.get(`${API_BASE}/performance/deadline-adjustments/${empId}`, { params: { year: selYear, month: selMonth } }).catch(() => ({ data: [] })),
      ]);

      const norm = (tasksRes.data || []).map(normaliseTask);
      setDashStats(dashRes.data?.stats || null);
      setTasks(norm);
      setPerfData(perfRes.data || null);
      setDeadlineAdjs(deadlineRes.data ?? []);
      setSelectedTask(prev => prev ? norm.find(t => t.id === prev.id) || norm[0] : norm[0]);

      const builtWeeks = getMonthWeeks(selYear, selMonth);
      let idx = 0;
      if (selYear === today.getFullYear() && selMonth === today.getMonth()) {
        const cur = builtWeeks.findIndex(w => w.isCurrent);
        idx = cur >= 0 ? cur : builtWeeks.length - 1;
      }
      const filledWeeks = await fetchWeekPerf(builtWeeks);
      setWeeks(filledWeeks);
      setSelectedWeekIndex(idx);
    } catch {
      setError("Failed to load team data. Please check your connection.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [empId, selMonth, selYear, fetchWeekPerf]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleWeekSelect = useCallback(async (idx) => {
    setSelectedWeekIndex(idx);
    if (weeks[idx] && !weeks[idx].weeklyPerformance) {
      setWeekLoading(true);
      try {
        const res  = await axios.get(`${API_BASE}/performance/weekly`, { params: { start: weeks[idx].start, end: weeks[idx].end, empId } });
        const data = Array.isArray(res.data) ? res.data : res.data?.employees || [];
        const mine = data.find(e => String(e.empId) === String(empId)) || data[0];
        setWeeks(prev => prev.map((w, i) => i === idx ? { ...w, weeklyPerformance: Number(mine?.weeklyPerformance || 0) } : w));
      } catch { /* keep 0 */ } finally { setWeekLoading(false); }
    }
  }, [weeks, empId]);

  const navigateMonth = (dir) => {
    let m = selMonth + dir, y = selYear;
    if (m < 0)  { m = 11; y--; }
    if (m > 11) { m = 0;  y++; }
    setSelMonth(m); setSelYear(y);
  };

  // ── Derived ──────────────────────────────────────────────────
 const calculatedMonthlyPerf =
  weeks.length > 0
    ? Math.round(
        weeks.reduce(
          (sum, week) => sum + (Number(week.weeklyPerformance) || 0),
          0
        ) / weeks.length
      )
    : 0;

const monthlyPerf =
  calculatedMonthlyPerf || perfData?.monthlyPerformance || 0;
  const totalWD         = perfData?.totalWorkingDays ?? 0;
  const monthKpi        = getKpiRating(monthlyPerf);
  const chartData       = weeks.map(w => ({ name: w.label, performance: w.weeklyPerformance || 0 }));
  const completedCount  = tasks.filter(isTaskDone).length;
  const inProgressCount = tasks.filter(t => !isTaskDone(t) && (t.progress || 0) > 0).length;
  const pendingCount    = tasks.filter(t => !isTaskDone(t) && (t.progress || 0) === 0).length;
  const lateCount       = deadlineAdjs.filter(a => a.status === "late").length;
  const onTimeCount     = deadlineAdjs.filter(a => a.status === "on_time" || a.status === "early").length;
  const netAdj          = (onTimeCount * 20) - (lateCount * 10);
  const selectedWeek    = weeks[selectedWeekIndex];
  const selectedWeekPerf= selectedWeek?.weeklyPerformance ?? 0;

  // ── Loading ──────────────────────────────────────────────────
  if (loading) return (
    <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
      <div style={{ width: 40, height: 40, borderRadius: "50%", border: "3px solid #e2e8f0", borderTopColor: T.blue, animation: "spin 0.8s linear infinite" }} />
      <p style={{ fontSize: 13, color: T.muted, fontWeight: 600, margin: 0 }}>Loading reports…</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  );

  if (error) return (
    <div style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, textAlign: "center" }}>
      <AlertCircle size={36} color="#ef4444" />
      <p style={{ color: "#dc2626", fontWeight: 700, fontSize: 13, margin: 0 }}>{error}</p>
      <button onClick={() => fetchAll(true)} style={{ padding: "10px 20px", background: T.blue, color: "#fff", border: "none", borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Retry</button>
    </div>
  );

  // ── Render ───────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8", padding: "28px 32px", fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>

      {/* ── HEADER ── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 28 }}>
        <div>
          <p style={{ fontSize: 11, fontWeight: 700, color: T.blue, textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 4px" }}>Analytics</p>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: T.navy, margin: "0 0 4px", letterSpacing: "-0.4px" }}>Team Leader Reports</h1>
          <p style={{ fontSize: 12, color: T.muted, margin: 0, fontWeight: 500 }}>
            {MONTHS[selMonth]} {selYear} · Monthly performance over {totalWD || "N"} working days
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4, background: T.white, border: `1px solid ${T.border}`, borderRadius: 12, padding: "4px 8px" }}>
            <button onClick={() => navigateMonth(-1)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center" }}>
              <ChevronLeft size={16} color={T.navy} />
            </button>
            <span style={{ fontSize: 13, fontWeight: 700, color: T.navy, minWidth: 110, textAlign: "center" }}>
              {MONTHS[selMonth]} {selYear}
            </span>
            <button onClick={() => navigateMonth(1)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center" }}>
              <ChevronRight size={16} color={T.navy} />
            </button>
          </div>
          <button
            onClick={() => fetchAll(true)} disabled={refreshing}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 14px", background: T.white, border: `1px solid ${T.border}`, borderRadius: 12, fontSize: 12, fontWeight: 600, color: T.navy, cursor: "pointer" }}
          >
            <RefreshCw size={13} style={{ animation: refreshing ? "spin 0.8s linear infinite" : "none" }} />
            Refresh
          </button>
        </div>
      </div>

      {/* ── HERO BANNER ── */}
      <div style={{
        background: `linear-gradient(135deg,${T.navy},${T.navy2})`, borderRadius: 20,
        padding: "24px 28px", marginBottom: 20, position: "relative", overflow: "hidden",
        boxShadow: "0 8px 32px rgba(15,22,40,0.35)",
      }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.03)" }} />
        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Shield size={22} color="#fff" />
            </div>
            <div>
              <p style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", margin: "0 0 2px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Team Lead</p>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>Performance Overview</h2>
              <KpiBadge score={monthlyPerf} size="lg" />
            </div>
          </div>
          <div style={{ display: "flex", gap: 14 }}>
            {[
              { label: "Monthly",   value: `${monthlyPerf}%`,                             Icon: BarChart2    },
              { label: "This Week", value: weekLoading ? "…" : `${selectedWeekPerf}%`,    Icon: Activity     },
              { label: "Tasks",     value: tasks.length,                                   Icon: ListTodo     },
              { label: "Done",      value: completedCount,                                 Icon: CheckCircle2 },
            ].map(({ label, value, Icon }) => (
              <div key={label} style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "12px 18px", textAlign: "center", minWidth: 80 }}>
                <Icon size={12} color="rgba(255,255,255,0.4)" style={{ marginBottom: 4 }} />
                <p style={{ fontSize: 9, color: "rgba(255,255,255,0.5)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 4px" }}>{label}</p>
                <p style={{ fontSize: 20, fontWeight: 800, color: "#fff", margin: 0 }}>{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── DEADLINE ADJUSTMENT BANNER ── */}
      {(lateCount > 0 || onTimeCount > 0) && (
        <div style={{
          display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap",
          padding: "14px 20px", borderRadius: 14, marginBottom: 20,
          background: netAdj >= 0 ? "linear-gradient(135deg,#f0fdf4,#dcfce7)" : "linear-gradient(135deg,#fff7ed,#fee2e2)",
          border: `1px solid ${netAdj >= 0 ? "#86efac" : "#fca5a5"}`,
        }}>
          <Zap size={15} color="#d97706" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: T.navy, marginBottom: 4 }}>
              Deadline Adjustments — {MONTHS[selMonth]} {selYear}
            </div>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              {onTimeCount > 0 && (
                <span style={{ fontSize: 11, fontWeight: 600, color: "#15803d", display: "flex", alignItems: "center", gap: 4 }}>
                  <CheckCircle size={11} /> {onTimeCount} on time / early — +{onTimeCount * 20} pts
                </span>
              )}
              {lateCount > 0 && (
                <span style={{ fontSize: 11, fontWeight: 600, color: "#dc2626", display: "flex", alignItems: "center", gap: 4 }}>
                  <AlertTriangle size={11} /> {lateCount} missed — -{lateCount * 10} pts
                </span>
              )}
            </div>
          </div>
          <div style={{ padding: "8px 16px", borderRadius: 10, textAlign: "center", background: netAdj >= 0 ? "#dcfce7" : "#fee2e2", border: `1px solid ${netAdj >= 0 ? "#86efac" : "#fca5a5"}` }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: T.muted, textTransform: "uppercase" }}>Net</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: netAdj >= 0 ? "#15803d" : "#dc2626" }}>
              {netAdj >= 0 ? "+" : ""}{netAdj}
            </div>
          </div>
        </div>
      )}

      {/* ── STAT CARDS ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 14, marginBottom: 20 }}>
        <StatCard label="Monthly Performance" value={`${monthlyPerf}%`}   icon={BarChart2}    accent="linear-gradient(135deg,#3b82f6,#6366f1)" sub={totalWD > 0 ? `${totalWD} working days` : "Backend computed"} badge={monthKpi.rating} />
        <StatCard label={`${selectedWeek?.label ?? "Weekly"} Performance`} value={weekLoading ? "…" : `${selectedWeekPerf}%`} icon={Activity} accent="linear-gradient(135deg,#8b5cf6,#6366f1)" sub={selectedWeek ? `${selectedWeek.workingDays} working days` : "Select a week"} badge={getKpiRating(selectedWeekPerf).rating} />
        <StatCard label="Total Tasks"   value={tasks.length}     icon={ListTodo}     accent="linear-gradient(135deg,#10b981,#14b8a6)" />
        <StatCard label="Completed"     value={completedCount}   icon={CheckCircle2} accent="linear-gradient(135deg,#22c55e,#10b981)" trend={tasks.length ? `${Math.round(completedCount / tasks.length * 100)}%` : "0%"} />
        <StatCard label="In Progress"   value={inProgressCount}  icon={Clock}        accent="linear-gradient(135deg,#f59e0b,#f97316)" />
        <StatCard label="Pending"       value={pendingCount}     icon={AlertCircle}  accent="linear-gradient(135deg,#ef4444,#f87171)" />
      </div>

      {/* ── WEEK SELECTOR ── */}
      {weeks.length > 0 && (
        <WeekSelector weeks={weeks} selectedWeekIndex={selectedWeekIndex} onSelectWeek={handleWeekSelect} />
      )}

      {/* ── WEEKLY BREAKDOWN ── */}
      {weeks.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <WeeklyPerfBreakdown weeks={weeks} monthlyPerf={monthlyPerf} totalWorkingDays={totalWD} selectedWeekIndex={selectedWeekIndex} />
        </div>
      )}

      {/* ── PERFORMANCE TREND CHART ── */}
      {chartData.length > 0 && (
        <SectionCard style={{ marginBottom: 20, padding: "20px 24px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <TrendingUp size={15} color={T.blue} strokeWidth={2} />
              </div>
              <div>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: T.navy, margin: "0 0 2px" }}>Weekly Performance Trend</h3>
                <p style={{ fontSize: 11, color: T.muted, margin: 0 }}>{MONTHS[selMonth]} {selYear} · Monthly: {monthlyPerf}%</p>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 18, height: 2, background: "linear-gradient(90deg,#3b82f6,#6366f1)", borderRadius: 2 }} />
              <span style={{ fontSize: 10, fontWeight: 700, color: T.muted, textTransform: "uppercase", letterSpacing: "0.06em" }}>Weekly %</span>
            </div>
          </div>
          {weekLoading ? (
            <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", border: "2px solid #e2e8f0", borderTopColor: T.blue, animation: "spin 0.8s linear infinite" }} />
            </div>
          ) : (
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -28, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tlGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}    />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: T.muted, fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: T.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="performance" stroke="#3b82f6" strokeWidth={2.5} fill="url(#tlGrad)" dot={{ r: 4, fill: "#3b82f6", strokeWidth: 2, stroke: "#fff" }} activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </SectionCard>
      )}

      {/* ── TASK TABLE ── */}
      {tasks.length === 0 ? (
        <SectionCard style={{ padding: "64px 0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <Target size={40} color="#e2e8f0" style={{ marginBottom: 12 }} />
          <h3 style={{ fontSize: 16, fontWeight: 700, color: T.navy, margin: "0 0 6px" }}>No Tasks Assigned</h3>
          <p style={{ fontSize: 12, color: T.muted, margin: 0 }}>Your team currently has no tasks to review.</p>
        </SectionCard>
      ) : (
        <TaskTable
          tasks={tasks}
          selectedTask={selectedTask}
          onSelectTask={setSelectedTask}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
        />
      )}
    </div>
  );
};

export default TLReports;