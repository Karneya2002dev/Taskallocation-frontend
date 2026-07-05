import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  CheckCircle2,
  Clock,
  Calendar,
  LayoutDashboard,
  Target,
  AlertCircle,
  Timer,
  Zap,
  Trophy,
  Sparkles,
  Lock,
  Star,
  BarChart2,
  ListTodo,
  LineChart,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════
// HR PERFORMANCE CALCULATION UTILITIES
//
// Working Day Rules (must mirror backend performanceUtility.js):
//   - All Sundays are excluded
//   - Only the 3rd Saturday of each month is excluded
//   - All other days (including other Saturdays) are working days
//
// Formulas:
//   Daily  = (morningAvg + afternoonAvg) / 2  [if both slots exist]
//   Weekly = Σ(daily%) ÷ totalWorkingDaysInWeek  [missing days = 0]
//   Monthly= Σ(daily%) ÷ totalWorkingDaysInMonth [ALWAYS from backend]
//   Yearly = Σ(monthlyPerf%) ÷ monthsWithData
//
// IMPORTANT: Monthly performance must ALWAYS come from the backend.
// The backend computes: Σ(daily%) ÷ totalWorkingDaysInMonth
// Do NOT average weekly percentages — that gives a wrong result.
// ═══════════════════════════════════════════════════════════════

const isSunday = (d) => d.getDay() === 0;

const isThirdSaturday = (date) => {
  if (date.getDay() !== 6) return false;
  let satCount = 0;
  for (let day = 1; day <= date.getDate(); day++) {
    if (new Date(date.getFullYear(), date.getMonth(), day).getDay() === 6)
      satCount++;
  }
  return satCount === 3;
};

const isWorkingDay = (d) => !isSunday(d) && !isThirdSaturday(d);

// Count working days between two dates (inclusive)
const countWorkingDays = (startDate, endDate) => {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    if (isWorkingDay(cur)) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
};

// ── KPI label from performance score ──────────────────────────
const getKpiRating = (score) => {
  const s = Number(score) || 0;
  if (s >= 90)
    return {
      label: "Excellent",
      color: "text-emerald-600 bg-emerald-50 border-emerald-100",
      message: "Outstanding work! You're performing at a top level.",
      tip: "Mentor others and maintain this high standard.",
    };
  if (s >= 75)
    return {
      label: "Good",
      color: "text-blue-600 bg-blue-50 border-blue-100",
      message: "Strong performance! Keep pushing forward.",
      tip: "Take initiative in challenging tasks to level up.",
    };
  if (s >= 60)
    return {
      label: "Average",
      color: "text-orange-600 bg-orange-50 border-orange-100",
      message: "You're doing well, but there's room to grow.",
      tip: "Improve time management and aim for higher consistency.",
    };
  return {
    label: "Needs Improvement",
    color: "text-red-600 bg-red-50 border-red-100",
    message:
      "Your performance is below expectations. Focus on completing tasks on time and improving consistency.",
    tip: "Try breaking tasks into smaller goals and track daily progress.",
  };
};

// ══════════════════════════════════════════
//  COMPLETION BADGE — shown when task >= 75%
// ══════════════════════════════════════════
const CompletionBadge = () => (
  <div className="relative flex flex-col items-center justify-center py-10 gap-4 select-none">
    <div className="absolute w-36 h-36 rounded-full bg-emerald-400/20 animate-ping" />
    <div className="absolute w-28 h-28 rounded-full bg-emerald-400/30" />
    <div className="relative z-10 w-24 h-24 rounded-full bg-gradient-to-br from-yellow-400 to-emerald-500 flex items-center justify-center shadow-xl shadow-emerald-200">
      <Trophy size={40} className="text-white drop-shadow" />
    </div>
    <div className="flex gap-2 z-10">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          size={18}
          className="text-yellow-400 fill-yellow-400 drop-shadow"
          style={{ animationDelay: `${i * 0.1}s` }}
        />
      ))}
    </div>
    <div className="z-10 text-center">
      <p className="text-xl font-black text-emerald-700 tracking-tight">
        Task Completed! 🎉
      </p>
      <p className="text-xs text-emerald-500 font-semibold mt-1 flex items-center justify-center gap-1">
        <Lock size={11} /> Progress is finalized
      </p>
    </div>
    <div className="flex gap-2 flex-wrap justify-center z-10">
      {["Champion", "On Time", "Completed"].map((label) => (
        <span
          key={label}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-black border border-emerald-200"
        >
          <Sparkles size={10} /> {label}
        </span>
      ))}
    </div>
  </div>
);

// ══════════════════════════════════════════
//  OVERDUE BANNER — read-only warning
// ══════════════════════════════════════════
const OverdueBanner = ({ daysOverdue }) => (
  <div className="mx-6 mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 flex items-center gap-3">
    <AlertCircle size={20} className="text-red-500 flex-shrink-0" />
    <div>
      <p className="text-sm font-bold text-red-700">
        Task Overdue {daysOverdue > 0 ? `— by ${daysOverdue} day(s)` : ""}
      </p>
      <p className="text-xs text-red-500 mt-0.5">
        The deadline for this task has passed and it is not yet marked as
        complete.
      </p>
    </div>
  </div>
);

// ══════════════════════════════════════════
//  PERFORMANCE SUMMARY CARD
// ══════════════════════════════════════════
const PerformanceSummaryCard = ({ monthlyPerf, workingDaysInMonth, daysRecorded }) => {
  const kpi = getKpiRating(monthlyPerf);
  return (
    <div className={`mb-6 p-5 rounded-2xl border ${kpi.color}`}>
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-lg font-bold">{kpi.label}</h3>
        {/* Display the backend-provided monthly % directly */}
        <span className="text-sm font-bold">{monthlyPerf ?? 0}%</span>
      </div>
      <p className="text-sm font-medium">{kpi.message}</p>
      <div className="text-xs mt-2">💡 {kpi.tip}</div>
      {/* Formula transparency — helps employees understand the score */}
      {workingDaysInMonth > 0 && (
        <p className="text-[10px] mt-3 opacity-70 italic">
          Monthly performance = Σ(daily%) ÷ {workingDaysInMonth} working days
          this month · {daysRecorded} day(s) recorded · missing days count as 0
          · Sundays &amp; 3rd Saturdays excluded
        </p>
      )}
    </div>
  );
};

// ══════════════════════════════════════════
//  MAIN EMP REPORTS COMPONENT
// ══════════════════════════════════════════
const EmpReports = () => {
  const empId = localStorage.getItem("empId");

  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [loading, setLoading] = useState(true);

  // Monthly performance from backend — never recalculate on frontend
  const [monthlyPerf, setMonthlyPerf] = useState(0);
  const [workingDaysInMonth, setWorkingDaysInMonth] = useState(0);
  const [daysRecorded, setDaysRecorded] = useState(0);

  // Current month/year for performance fetch
  const today = new Date();
  const [selMonth] = useState(today.getMonth());
  const [selYear] = useState(today.getFullYear());

  // ── Fetch Tasks + Monthly Performance on Mount ──────────────
  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        const [tasksRes, perfRes] = await Promise.all([
          axios.get(`http://localhost:5000/tasks/employee/${empId}`),
          // Backend returns: { monthlyPerformance, totalWorkingDays, daysRecorded, weeks }
          axios.get(`http://localhost:5000/performance/monthly/${empId}`, {
            params: { year: selYear, month: selMonth },
          }),
        ]);

        const fetchedTasks = tasksRes.data || [];
        setTasks(fetchedTasks);
        if (fetchedTasks.length > 0) setSelectedTask(fetchedTasks[0]);

        // ── Use backend monthly performance DIRECTLY ──────────
        // Backend formula: Σ(daily%) ÷ totalWorkingDaysInMonth
        // (missing working days contribute 0 — Sundays & 3rd Saturdays excluded)
        const perf = perfRes.data || {};
        setMonthlyPerf(perf.monthlyPerformance ?? 0);
        setWorkingDaysInMonth(perf.totalWorkingDays ?? 0);
        setDaysRecorded(perf.daysRecorded ?? 0);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [empId, selMonth, selYear]);

  // ── Task completion logic (mirrors TL logic) ────────────────
  const isCompleted = (task) => {
    if (!task) return false;
    if ((task.overall_progress || 0) >= 75) return true;
    try {
      const daily = JSON.parse(task.daily_progress || "[]");
      const last = daily[daily.length - 1];
      return last && Number(last.progress) === 100;
    } catch {
      return false;
    }
  };

  // ── Dashboard metric counts ─────────────────────────────────
  const completedCount = tasks.filter(isCompleted).length;
  const inProgressCount = tasks.filter((t) => {
    const p = t.overall_progress || 0;
    return p > 0 && p < 75 && !isCompleted(t);
  }).length;
  const pendingCount = tasks.filter((t) => (t.overall_progress || 0) === 0).length;
  const overdueCount = tasks.filter((t) => {
    if (!t.end_date) return false;
    return new Date(t.end_date) < new Date() && !isCompleted(t);
  }).length;

  // ── Selected task helpers ───────────────────────────────────
  const getDaysRemaining = (endDate) => {
    if (!endDate) return null;
    const todayD = new Date();
    todayD.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(0, 0, 0, 0);
    return Math.ceil((end - todayD) / (1000 * 60 * 60 * 24));
  };

  const dailyProgress = React.useMemo(() => {
    if (!selectedTask?.daily_progress) return [];
    try {
      return JSON.parse(selectedTask.daily_progress);
    } catch {
      return [];
    }
  }, [selectedTask]);

  const overallProgress = selectedTask?.overall_progress || 0;
  const taskCompleted = isCompleted(selectedTask);
  const daysLeft = getDaysRemaining(selectedTask?.end_date);
  const isOverdue = daysLeft !== null && daysLeft < 0 && !taskCompleted;
  const daysOverdue = isOverdue ? Math.abs(daysLeft) : 0;

  // ── Loading Screen ──────────────────────────────────────────
  if (loading)
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-[#F8FAFC]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4" />
        <p className="text-slate-500 font-medium animate-pulse">
          Loading Your Reports...
        </p>
      </div>
    );

  // ── Render ──────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-indigo-100 pb-10">
      <div className="max-w-6xl mx-auto p-4 md:p-10">

        {/* HEADER */}
        <header className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 font-bold tracking-wider text-xs uppercase mb-2">
              <LayoutDashboard size={16} /> My Reports
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight">
              Task Reports
            </h1>
            <p className="text-sm font-medium text-slate-500 mt-2">
              EMP ID: {empId}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-400 uppercase ml-1">
              Review Project
            </label>
            <select
              className="w-full md:w-72 bg-white border border-slate-200 py-3 px-4 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none font-medium cursor-pointer"
              value={selectedTask?.id || ""}
              onChange={(e) => {
                const task = tasks.find((t) => t.id == e.target.value);
                setSelectedTask(task);
              }}
            >
              {tasks.length === 0 && (
                <option>No tasks assigned</option>
              )}
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>
        </header>

        {/* SUMMARY METRIC CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
          {[
            {
              label: "Total Tasks",
              value: tasks.length,
              color: "text-indigo-600",
              bg: "bg-indigo-50",
              icon: <ListTodo size={18} />,
            },
            {
              label: "Completed",
              value: completedCount,
              color: "text-emerald-600",
              bg: "bg-emerald-50",
              icon: <CheckCircle2 size={18} />,
            },
            {
              label: "In Progress",
              value: inProgressCount,
              color: "text-blue-600",
              bg: "bg-blue-50",
              icon: <Clock size={18} />,
            },
            {
              label: "Overdue",
              value: overdueCount,
              color: "text-red-600",
              bg: "bg-red-50",
              icon: <AlertCircle size={18} />,
            },
            {
              // Monthly % always from backend — never averaged from task progress
              label: "Monthly Perf",
              value: `${monthlyPerf}%`,
              color: "text-purple-600",
              bg: "bg-purple-50",
              icon: <BarChart2 size={18} />,
            },
          ].map((card, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-100 p-5 flex flex-col justify-center gap-3 shadow-sm hover:-translate-y-1 transition-transform"
            >
              <div
                className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center ${card.color}`}
              >
                {card.icon}
              </div>
              <div>
                <p
                  className={`text-2xl font-black leading-none mb-1 ${card.color}`}
                >
                  {card.value}
                </p>
                <p className="text-xs font-bold text-slate-400 uppercase">
                  {card.label}
                </p>
              </div>
            </div>
          ))}
        </div>

        {selectedTask ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

            {/* ── LEFT SIDEBAR (Task Details) ── */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden hover:shadow-md transition-all">
                <div className="absolute -top-4 -right-4 w-24 h-24 bg-indigo-50 rounded-full opacity-50 blur-2xl" />
                <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Target size={18} /> Assignment
                </h2>
                <h3 className="text-2xl font-bold mb-3 leading-tight">
                  {selectedTask?.title}
                </h3>

                {selectedTask?.priority && (
                  <span
                    className={`inline-block mb-6 text-[11px] font-bold px-3 py-1 rounded-full ${
                      selectedTask.priority.toLowerCase() === "high"
                        ? "bg-red-50 text-red-500"
                        : selectedTask.priority.toLowerCase() === "medium"
                        ? "bg-orange-50 text-orange-500"
                        : "bg-green-50 text-green-600"
                    }`}
                  >
                    {selectedTask.priority.toUpperCase()} PRIORITY
                  </span>
                )}

                <div className="space-y-3 pt-4 border-t border-slate-50">
                  <div
                    className={`flex items-center gap-3 p-4 rounded-2xl transition-colors ${
                      taskCompleted
                        ? "bg-emerald-50 text-emerald-700"
                        : isOverdue
                        ? "bg-red-50 text-red-700"
                        : daysLeft === 0
                        ? "bg-orange-50 text-orange-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    <Timer size={20} />
                    <div>
                      <p className="text-[10px] uppercase font-black opacity-60">
                        Deadline Status
                      </p>
                      <p className="font-bold text-sm leading-none mt-1">
                        {taskCompleted
                          ? "Completed ✅"
                          : isOverdue
                          ? `${daysOverdue}d Overdue ⚠️`
                          : daysLeft === 0
                          ? "Due Today!"
                          : `${daysLeft} Days Left`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 text-slate-600">
                    <Calendar size={20} />
                    <div>
                      <p className="text-[10px] uppercase font-black opacity-60">
                        Timeframe
                      </p>
                      <p className="font-bold text-sm leading-none mt-1">
                        {selectedTask?.start_date
                          ? new Date(selectedTask.start_date).toLocaleDateString(
                              "en-GB"
                            )
                          : "—"}{" "}
                        →{" "}
                        {selectedTask?.end_date
                          ? new Date(selectedTask.end_date).toLocaleDateString(
                              "en-GB"
                            )
                          : "—"}
                      </p>
                    </div>
                  </div>

                  {/* Working days for this task (informational) */}
                  {selectedTask?.start_date && selectedTask?.end_date && (
                    <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 text-slate-600">
                      <BarChart2 size={20} />
                      <div>
                        <p className="text-[10px] uppercase font-black opacity-60">
                          Working Days (task)
                        </p>
                        <p className="font-bold text-sm leading-none mt-1">
                          {countWorkingDays(
                            selectedTask.start_date,
                            selectedTask.end_date
                          )}{" "}
                          days (excl. Sun &amp; 3rd Sat)
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* OVERALL PROGRESS DONUT */}
              <div
                className={`p-8 rounded-3xl text-white shadow-xl relative group overflow-hidden transition-all ${
                  taskCompleted
                    ? "bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-200"
                    : isOverdue
                    ? "bg-gradient-to-br from-red-500 to-rose-600 shadow-red-200"
                    : "bg-indigo-600 shadow-indigo-100"
                }`}
              >
                <div className="absolute bottom-0 right-0 p-4 opacity-10 transform group-hover:scale-110 transition-transform">
                  {taskCompleted ? (
                    <Trophy size={120} />
                  ) : isOverdue ? (
                    <AlertCircle size={120} />
                  ) : (
                    <CheckCircle2 size={120} />
                  )}
                </div>
                <h3 className="font-semibold text-white/80 mb-2">
                  {taskCompleted
                    ? "All Done!"
                    : isOverdue
                    ? "Action Required"
                    : "Overall Completion"}
                </h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-6xl font-black">{overallProgress}</span>
                  <span className="text-2xl font-bold text-white/60">%</span>
                </div>
                <div className="h-3 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white transition-all duration-1000 ease-out"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
                {taskCompleted && (
                  <div className="mt-4 flex items-center gap-2 bg-white/20 rounded-xl px-3 py-2 w-fit">
                    <Lock size={13} className="text-white" />
                    <span className="text-xs font-bold text-white">
                      Progress Locked
                    </span>
                  </div>
                )}
              </div>
            </aside>

            {/* ── RIGHT COLUMN (Graphs & Timelines) ── */}
            <main className="lg:col-span-8 flex flex-col gap-6">

              {/* PERFORMANCE SUMMARY (HR formula — from backend) */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
                <div className="flex items-center gap-2 font-bold text-slate-700 uppercase text-sm tracking-tighter mb-4 border-b border-slate-50 pb-4">
                  <BarChart2 size={18} className="text-purple-500" />
                  Monthly Performance (HR)
                </div>
                <PerformanceSummaryCard
                  monthlyPerf={monthlyPerf}
                  workingDaysInMonth={workingDaysInMonth}
                  daysRecorded={daysRecorded}
                />
              </div>

              {/* TASK COMPLETION GRAPH */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 flex flex-col">
                <div className="flex items-center gap-2 font-bold text-slate-700 uppercase text-sm tracking-tighter mb-8 border-b border-slate-50 pb-4">
                  <LineChart size={18} className="text-indigo-500" />
                  Task Progress Graph
                </div>

                {dailyProgress.length === 0 ? (
                  <div className="h-48 flex items-center justify-center text-slate-400 font-medium">
                    No progress data to graph
                  </div>
                ) : (
                  <div className="h-52 flex items-end gap-2 sm:gap-4 w-full px-2 mt-auto overflow-x-auto">
                    {dailyProgress.map((item, i) => {
                      const prog = Number(item.progress) || 0;
                      const isDone = prog === 100;
                      const visualHeight = Math.max(prog, 5);

                      return (
                        <div
                          key={i}
                          className="relative flex flex-col items-center flex-1 h-full min-w-[30px] group cursor-pointer"
                        >
                          {/* Hover Tooltip */}
                          <div className="absolute -top-12 bg-slate-800 text-white text-xs font-bold py-1.5 px-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none whitespace-nowrap shadow-lg translate-y-2 group-hover:translate-y-0 duration-200">
                            {item.date || `Day ${i + 1}`}:{" "}
                            <span
                              className={
                                isDone ? "text-emerald-400" : "text-indigo-300"
                              }
                            >
                              {prog}%
                            </span>
                            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-800" />
                          </div>

                          {/* Bar */}
                          <div className="w-full max-w-[40px] h-full bg-slate-50 rounded-t-xl flex items-end overflow-hidden border-x border-t border-slate-100 group-hover:bg-slate-100 transition-colors">
                            <div
                              className={`w-full rounded-t-xl transition-all duration-1000 ease-out flex items-start justify-center pt-2 ${
                                isDone
                                  ? "bg-emerald-400"
                                  : "bg-indigo-500 group-hover:bg-indigo-400"
                              }`}
                              style={{ height: `${visualHeight}%` }}
                            >
                              {prog > 20 && (
                                <span className="text-[9px] font-bold text-white/80 -rotate-90 sm:rotate-0">
                                  {prog}%
                                </span>
                              )}
                            </div>
                          </div>

                          {/* X-Axis Label */}
                          <span className="text-[10px] font-bold text-slate-400 mt-3 uppercase tracking-wider truncate w-full text-center">
                            {item.day || `D${i + 1}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ACTIVITY TIMELINE LIST */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex flex-col flex-1">
                <div className="p-6 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center">
                  <div className="flex items-center gap-2 font-bold text-slate-700 uppercase text-sm tracking-tighter">
                    <Clock size={18} className="text-indigo-500" />
                    Activity Timeline Logs
                  </div>
                  <div className="flex items-center gap-2">
                    {taskCompleted && (
                      <span className="flex items-center gap-1.5 text-[10px] font-black text-white bg-emerald-500 px-3 py-1 rounded-full">
                        <Zap size={11} /> COMPLETED
                      </span>
                    )}
                    {isOverdue && !taskCompleted && (
                      <span className="flex items-center gap-1.5 text-[10px] font-black text-white bg-red-500 px-3 py-1 rounded-full animate-pulse">
                        <AlertCircle size={11} /> {daysOverdue}D OVERDUE
                      </span>
                    )}
                  </div>
                </div>

                {isOverdue && <OverdueBanner daysOverdue={daysOverdue} />}

                <div className="p-6 overflow-y-auto max-h-[400px]">
                  {taskCompleted ? (
                    <CompletionBadge />
                  ) : dailyProgress.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                      <Clock size={40} className="mb-4 opacity-50" />
                      <p className="text-center font-medium">
                        No timeline logs available.
                      </p>
                      <p className="text-xs mt-2 opacity-70">
                        You have not submitted any daily progress.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {dailyProgress.map((item, index) => {
                        const prog = Number(item.progress) || 0;
                        const isDone = prog === 100;
                        return (
                          <div
                            key={index}
                            className="group flex flex-col sm:flex-row justify-between items-center p-4 rounded-2xl border border-slate-50 hover:border-indigo-100 hover:bg-indigo-50/30 transition-all"
                          >
                            <div className="flex items-center gap-4 mb-3 sm:mb-0 w-full sm:w-auto">
                              <div
                                className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center font-black text-xs transition-all ${
                                  isDone
                                    ? "bg-green-500 text-white shadow-lg shadow-green-100"
                                    : "bg-slate-100 text-slate-400"
                                }`}
                              >
                                {item.day || `D${index + 1}`}
                              </div>
                              <div>
                                <div className="font-bold text-slate-800 text-sm">
                                  {item.date || `Record ${index + 1}`}
                                </div>
                                <div
                                  className={`text-[10px] font-bold uppercase tracking-wider ${
                                    isDone ? "text-green-600" : "text-slate-400"
                                  }`}
                                >
                                  {isDone
                                    ? "Day Finished"
                                    : `Recorded Progress: ${prog}%`}
                                </div>
                              </div>
                            </div>

                            <div className="w-full sm:w-48 bg-slate-100 p-1.5 rounded-xl">
                              <div className="w-full bg-slate-200/50 h-2.5 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-500 ${
                                    isDone ? "bg-green-500" : "bg-indigo-500"
                                  }`}
                                  style={{ width: `${prog}%` }}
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
            </main>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 p-16 flex flex-col items-center justify-center text-center shadow-sm">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mb-4">
              <Target size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-800">
              No Tasks Assigned
            </h3>
            <p className="text-sm text-slate-500 mt-2 max-w-sm">
              You currently have no tasks to review.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmpReports;