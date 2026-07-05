import React, { useState, useEffect } from "react";
import {
  Medal,
  Target,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  Trophy,
} from "lucide-react";
import axios from "axios";

// ── Working Day Helpers ──────────────────────────────────────────

const isSunday = (d) => d.getDay() === 0;

const isThirdSaturday = (date) => {
  if (date.getDay() !== 6) return false;
  let count = 0;
  for (let day = 1; day <= date.getDate(); day++) {
    if (new Date(date.getFullYear(), date.getMonth(), day).getDay() === 6) count++;
  }
  return count === 3;
};

const isWorkingDay = (d) => !isSunday(d) && !isThirdSaturday(d);

const calculateWorkingDays = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    if (isWorkingDay(cur)) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
};

const toISO = (d) => d.toISOString().split("T")[0];

const toDisplay = (d) =>
  d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

const toShort = (d) =>
  d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });

const toDayName = (d) =>
  d.toLocaleDateString("en-IN", { weekday: "short" });

// ── KPI Rating ───────────────────────────────────────────────────

const getKpiRating = (score) => {
  const s = Number(score) || 0;
  if (s >= 90) return { rating: "Excellent",         emoji: "🏆", color: "#15803d", bg: "#dcfce7" };
  if (s >= 75) return { rating: "Good",              emoji: "👍", color: "#1d4ed8", bg: "#dbeafe" };
  if (s >= 60) return { rating: "Average",           emoji: "📊", color: "#d97706", bg: "#fef3c7" };
  return             { rating: "Needs Improvement",  emoji: "⚠️", color: "#dc2626", bg: "#fee2e2" };
};

// ── Month Weeks ──────────────────────────────────────────────────

const getMonthWeeks = (year, month) => {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const weeks = [];
  let weekNum = 1;
  let weekStart = new Date(firstDay);
  const dow = weekStart.getDay();
  if (dow !== 1) weekStart.setDate(weekStart.getDate() + (dow === 0 ? -6 : 1 - dow));

  while (weekStart <= lastDay) {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    const clampedStart = weekStart < firstDay ? new Date(firstDay) : new Date(weekStart);
    const clampedEnd = weekEnd > lastDay ? new Date(lastDay) : new Date(weekEnd);

    const chips = [];
    const cur = new Date(clampedStart);
    while (cur <= clampedEnd) {
      const d = new Date(cur);
      chips.push({
        label: toShort(d),
        dayName: toDayName(d),
        isoDate: toISO(d),
        isWorking: isWorkingDay(d),
        isSunday: isSunday(d),
        isThirdSat: isThirdSaturday(d),
        isToday: d.getTime() === today.getTime(),
      });
      cur.setDate(cur.getDate() + 1);
    }

    weeks.push({
      weekNum,
      label: `Week ${weekNum}`,
      start: toISO(clampedStart),
      end: toISO(clampedEnd),
      startDisplay: toDisplay(clampedStart),
      endDisplay: toDisplay(clampedEnd),
      chips,
      isCurrent: today >= clampedStart && today <= clampedEnd,
      workingDays: calculateWorkingDays(clampedStart, clampedEnd),
    });

    weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() + 1);
    weekNum++;
  }

  return weeks;
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// ── Rank Style ───────────────────────────────────────────────────

const getRankStyle = (rank) => {
  if (rank === 1) return { badge: "#f59e0b", bar: "linear-gradient(90deg,#f59e0b,#fbbf24)", text: "#b45309" };
  if (rank === 2) return { badge: "#64748b", bar: "linear-gradient(90deg,#64748b,#94a3b8)", text: "#475569" };
  if (rank === 3) return { badge: "#b45309", bar: "linear-gradient(90deg,#d97706,#fbbf24)", text: "#92400e" };
  return               { badge: "#6366f1", bar: "linear-gradient(90deg,#6366f1,#818cf8)", text: "#4f46e5" };
};

// ── Deadline Badge ───────────────────────────────────────────────

const DeadlineBadge = ({ status }) => {
  if (!status || status === "none") return null;

  const isLate = status === "late";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 3,
        padding: "1px 6px",
        borderRadius: 6,
        fontSize: 9,
        fontWeight: 800,
        background: isLate ? "#fee2e2" : "#dcfce7",
        color: isLate ? "#dc2626" : "#15803d",
        border: `1px solid ${isLate ? "#fca5a5" : "#86efac"}`,
      }}
    >
      {isLate ? <AlertTriangle size={8} /> : <CheckCircle size={8} />}
      {isLate ? "Deadline Missed −10" : status === "early" ? "Completed Early +20" : "Completed On Time +20"}
    </span>
  );
};

// ── Main Component ───────────────────────────────────────────────

const PerformanceDashboard = () => {
  const now = new Date();

  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [leaderboard, setLeaderboard] = useState([]);
  const [selectedWeekIndex, setSelectedWeekIndex] = useState(null);
  const [loading, setLoading] = useState(false);
  const [roleFilter, setRoleFilter] = useState("ALL");

  const weeks = getMonthWeeks(selectedYear, selectedMonth);

  const fetchData = async (week) => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/performance/weekly", {
        params: { start: week.start, end: week.end },
      });
      const data = Array.isArray(res.data) ? res.data : res.data?.employees || [];
      setLeaderboard(data.sort((a, b) => (b.weeklyPerformance || 0) - (a.weeklyPerformance || 0)));
    } catch {
      setLeaderboard([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!weeks.length) return;
    let idx = 0;
    if (selectedYear === now.getFullYear() && selectedMonth === now.getMonth()) {
      const current = weeks.findIndex((w) => w.isCurrent);
      idx = current >= 0 ? current : weeks.length - 1;
    }
    setSelectedWeekIndex(idx);
    fetchData(weeks[idx]);
  }, [selectedMonth, selectedYear]);

  const selectedWeek = weeks[selectedWeekIndex] ?? weeks[0];

  const handleWeekSelect = (idx) => {
    setSelectedWeekIndex(idx);
    fetchData(weeks[idx]);
  };

  const navigateMonth = (dir) => {
    let m = selectedMonth + dir;
    let y = selectedYear;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setSelectedMonth(m);
    setSelectedYear(y);
  };

  const filteredLeaderboard = leaderboard.filter((emp) => {
    if (roleFilter === "ALL") return true;
    const role = (emp.role || "").toUpperCase();
    return roleFilter === "TL" ? role === "TL" : role === "EMPLOYEE";
  });

  const rankedLeaderboard = filteredLeaderboard.map((emp, i) => ({ ...emp, rank: i + 1 }));

  return (
    <>
      <style>{`
        .perf-card { background:white; border:1px solid #e2e8f0; border-radius:16px; box-shadow:0 2px 16px rgba(0,0,0,0.06); }
        .card-hover { transition:all 0.2s ease; }
        .card-hover:hover { transform:translateY(-2px); box-shadow:0 8px 32px rgba(0,0,0,0.10); }
        .week-chip { border:1.5px solid #e2e8f0; border-radius:10px; padding:8px 10px; cursor:pointer; transition:all 0.15s; text-align:center; min-width:72px; flex:1 1 auto; }
        .week-chip:hover { border-color:#6366f1; background:#f5f3ff; }
        .week-chip.active { background:linear-gradient(135deg,#ede9fe,#ddd6fe); border-color:#a78bfa; }
        .week-chip.current { box-shadow:0 0 0 2px #6366f1; }
        .day-chip { border-radius:8px; padding:6px 8px; font-size:12px; font-weight:600; text-align:center; min-width:52px; flex:1 1 auto; }
        .prog-bar-track { width:100%; height:6px; background:#f1f5f9; border-radius:99px; overflow:hidden; }
        .prog-bar-fill { height:100%; border-radius:99px; transition:width 0.6s ease; }
        .rank-medal { width:36px; height:36px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:13px; font-weight:800; flex-shrink:0; }
        .skeleton { background:linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%); background-size:200% 100%; animation:shimmer 1.5s infinite; border-radius:8px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
      `}</style>

      <div style={{ minHeight: "100vh", background: "#f0f2f5", padding: "16px" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: "#0f172a", margin: 0 }}>Performance Dashboard</h1>
            <p style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>Employee Weekly KPI Overview</p>
          </div>

          {/* Month Selector */}
          <div style={{ display: "flex", alignItems: "center", gap: 4, background: "white", border: "1px solid #e2e8f0", borderRadius: 12, padding: "4px 8px" }}>
            <button onClick={() => navigateMonth(-1)} style={{ background: "none", border: "none", cursor: "pointer" }}>
              <ChevronLeft size={16} />
            </button>
            <span style={{ fontSize: 15, fontWeight: 700 }}>
              {MONTHS[selectedMonth]} {selectedYear}
            </span>
            <button onClick={() => navigateMonth(1)} style={{ background: "none", border: "none", cursor: "pointer" }}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Week Selector */}
        <div className="perf-card" style={{ padding: "20px 24px", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
            <p style={{ fontSize: 14, fontWeight: 700, margin: 0 }}>Select Week</p>
            <span style={{ fontSize: 12, color: "#475569", fontWeight: 600 }}>To Check Performance</span>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {weeks.map((week, idx) => (
              <div
                key={week.weekNum}
                className={`week-chip${selectedWeekIndex === idx ? " active" : ""}${week.isCurrent ? " current" : ""}`}
                onClick={() => handleWeekSelect(idx)}
              >
                <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 3 }}>{week.label}</div>
                <div style={{ fontSize: 11, color: "#475569", marginBottom: 6 }}>{week.workingDays} Working</div>
                <div style={{ display: "flex", gap: 3, flexWrap: "wrap", justifyContent: "center" }}>
                  {week.chips.map((chip) => (
                    <div
                      key={chip.isoDate}
                      className="day-chip"
                      style={{
                        background: chip.isToday ? "#ede9fe" : chip.isSunday ? "#fef2f2" : chip.isThirdSat ? "#eff6ff" : "#f0fdf4",
                        color: chip.isToday ? "#6366f1" : chip.isSunday ? "#ef4444" : chip.isThirdSat ? "#3b82f6" : "#16a34a",
                      }}
                    >
                      <div>{chip.dayName}</div>
                      <div style={{ fontSize: 9 }}>{chip.label.split(" ")[0]}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {selectedWeek && (
            <div style={{ marginTop: 14, padding: "10px 12px", borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0", fontSize: 13, fontWeight: 600, color: "#334155" }}>
              📅 {selectedWeek.startDisplay} → {selectedWeek.endDisplay}
              &nbsp;&nbsp;|&nbsp;&nbsp;✅ {selectedWeek.workingDays} Working Days
            </div>
          )}
        </div>

        {/* Leaderboard */}
        <div className="perf-card card-hover">
          <div style={{ padding: "18px 22px 14px", borderBottom: "1px solid #f1f5f9" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#ede9fe,#ddd6fe)" }}>
                <Medal size={17} style={{ color: "#6366f1" }} />
              </div>
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Employee Leaderboard</h2>
                <p style={{ fontSize: 12, color: "#475569", margin: 0 }}>Weekly KPI Ranking</p>
              </div>
            </div>

            {/* Role Filter */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {["ALL", "TL", "Employee"].map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  style={{
                    padding: "4px 12px",
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 700,
                    border: "1.5px solid",
                    cursor: "pointer",
                    transition: "all 0.15s",
                    borderColor: roleFilter === r ? "#6366f1" : "#e2e8f0",
                    background: roleFilter === r ? "linear-gradient(135deg,#ede9fe,#ddd6fe)" : "white",
                    color: roleFilter === r ? "#4f46e5" : "#94a3b8",
                  }}
                >
                  {r === "ALL" ? "All" : r === "TL" ? "👨‍💼 Team Lead" : "👷 Employee"}
                </button>
              ))}
            </div>
          </div>

          <div style={{ padding: "20px 22px" }}>
            {loading ? (
              <div>Loading...</div>
            ) : rankedLeaderboard.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <Trophy size={22} style={{ opacity: 0.3 }} />
                <p style={{ fontSize: 14, color: "#475569", fontWeight: 600 }}>No Data Available</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                {rankedLeaderboard.map((emp) => {
                  const style = getRankStyle(emp.rank);
                  const score = Number(emp.weeklyPerformance) || 0;
                  const kpi = getKpiRating(score);
                  const isRole = (emp.role || "").toUpperCase();

                  return (
                    <div key={emp.empId} style={{ display: "flex", gap: 14 }}>
                      <div
                        className="rank-medal"
                        style={{
                          background: emp.rank <= 3 ? style.badge + "20" : "#f8fafc",
                          color: style.text,
                          border: `1px solid ${style.badge}`,
                        }}
                      >
                        {emp.rank === 1 ? "🥇" : emp.rank === 2 ? "🥈" : emp.rank === 3 ? "🥉" : emp.rank}
                      </div>

                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{emp.name}</h3>
                              <span
                                style={{
                                  fontSize: 9,
                                  fontWeight: 700,
                                  padding: "1px 6px",
                                  borderRadius: 100,
                                  background: isRole === "TL" ? "#dbeafe" : "#dcfce7",
                                  color: isRole === "TL" ? "#1d4ed8" : "#16a34a",
                                }}
                              >
                                {isRole === "TL" ? "👨‍💼 TL" : "👷 EMP"}
                              </span>
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3, flexWrap: "wrap" }}>
                              <Target size={10} />
                              <span style={{ fontSize: 12, color: "#334155" }}>{emp.daysWithData} Active Days</span>
                              <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: kpi.bg, color: kpi.color }}>
                                {kpi.emoji} {kpi.rating}
                              </span>
                            </div>

                            {emp.deadline_status && (
                              <div style={{ marginTop: 4 }}>
                                <DeadlineBadge status={emp.deadline_status} />
                              </div>
                            )}
                          </div>

                          <span style={{ fontSize: 18, fontWeight: 800, color: style.text }}>
                            {score.toFixed(1)}%
                          </span>
                        </div>

                        <div className="prog-bar-track">
                          <div
                            className="prog-bar-fill"
                            style={{ width: `${Math.min(score, 100)}%`, background: style.bar }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default PerformanceDashboard;