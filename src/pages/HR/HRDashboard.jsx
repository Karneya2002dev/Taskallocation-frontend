import React, { useEffect, useState, useCallback } from 'react';
import {
  Users, UserCircle, ClipboardList, CheckCircle2,
  Clock, AlertCircle, TrendingUp, Zap, BarChart3,
  Loader2
} from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PieChart, Pie, Cell, Tooltip as ReTooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

const API_BASE = 'http://localhost:5000';

// ── Palette ───────────────────────────────────────────────────
const C = {
  blue:   '#3b82f6',
  green:  '#10b981',
  amber:  '#f59e0b',
  purple: '#8b5cf6',
  rose:   '#f43f5e',
  indigo: '#6366f1',
  teal:   '#14b8a6',
  orange: '#f97316',
};

// ── Animated Donut ────────────────────────────────────────────
const AnimatedDonut = ({ data, size = 160, strokeW = 22 }) => {
  const r    = (size - strokeW) / 2;
  const circ = 2 * Math.PI * r;
  const total = data.reduce((s, d) => s + d.value, 0) || 1;

  let offset = 0;
  const slices = data.map((d) => {
    const pct   = d.value / total;
    const dash  = pct * circ;
    const slice = { ...d, dash, offset, pct };
    offset += dash;
    return slice;
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f8fafc" strokeWidth={strokeW} />
      {slices.map((s, i) => (
        <motion.circle
          key={i}
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke={s.color}
          strokeWidth={strokeW}
          strokeDasharray={`${s.dash} ${circ - s.dash}`}
          strokeDashoffset={-s.offset}
          strokeLinecap="round"
          initial={{ strokeDasharray: `0 ${circ}` }}
          animate={{ strokeDasharray: `${s.dash} ${circ - s.dash}` }}
          transition={{ duration: 1.2, delay: i * 0.15, ease: [0.25, 1, 0.5, 1] }}
        />
      ))}
    </svg>
  );
};

// ── KPI Stat Card ─────────────────────────────────────────────
const StatCard = ({ label, value, icon, accent, subLabel, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -4, boxShadow: '0 12px 24px -10px rgba(0,0,0,0.08)' }}
    transition={{ delay, duration: 0.4, ease: 'easeOut' }}
    className="bg-white/90 backdrop-blur-xl rounded-2xl border border-gray-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.02)] overflow-hidden relative group"
  >
    <motion.div
      className="absolute top-0 left-0 right-0 h-1 origin-left"
      style={{ background: accent }}
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ delay: delay + 0.2, duration: 0.6 }}
    />
    <div className="p-5">
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
          style={{ background: `linear-gradient(135deg, ${accent}15 0%, ${accent}05 100%)`, border: `1px solid ${accent}20` }}
        >
          {React.cloneElement(icon, { size: 22, color: accent })}
        </div>
        <motion.span
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: delay + 0.3, type: 'spring', stiffness: 200 }}
          className="text-4xl font-black tracking-tight text-slate-900"
        >
          {value}
        </motion.span>
      </div>
      <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">{label}</p>
      {subLabel && <p className="text-[11px] text-slate-500 mt-1 font-semibold">{subLabel}</p>}
    </div>
  </motion.div>
);

// ── Custom Tooltip ────────────────────────────────────────────
const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/50 rounded-xl p-3 shadow-xl">
      {label && <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-2">{label}</p>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 mb-1 last:mb-0">
          <span className="w-2 h-2 rounded-full shadow-sm" style={{ background: p.color }} />
          <span className="text-white text-xs font-black">
            {p.value}{typeof p.value === 'number' && p.name?.includes('Rate') ? '%' : ''}
          </span>
          <span className="text-slate-300 text-[10px] font-medium">{p.name}</span>
        </div>
      ))}
    </div>
  );
};

// ── MAIN ──────────────────────────────────────────────────────
const HRDashboard = () => {
  const [rawUsers,  setRawUsers ] = useState([]);
  const [rawTeams,  setRawTeams ] = useState([]);
  const [tasks,     setTasks    ] = useState([]);
  const [requests,  setRequests ] = useState([]);
  const [loading,   setLoading  ] = useState(true);
  const [trendData, setTrendData] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [uRes, tRes, taskRes, reqRes, trendRes] = await Promise.all([
        axios.get(`${API_BASE}/users`).catch(() => ({ data: [] })),
        axios.get(`${API_BASE}/teams`).catch(() => ({ data: [] })),
        axios.get(`${API_BASE}/tasks`).catch(() => ({ data: [] })),
        axios.get(`${API_BASE}/extension-requests`).catch(() => ({ data: [] })),
        axios.get(`${API_BASE}/dashboard/performance-trend`).catch(() => ({ data: [] })),
      ]);
      setRawUsers( Array.isArray(uRes.data)    ? uRes.data    : []);
      setRawTeams( Array.isArray(tRes.data)    ? tRes.data    : []);
      setTasks(    Array.isArray(taskRes.data) ? taskRes.data : []);
      setRequests( Array.isArray(reqRes.data)  ? reqRes.data  : []);
      setTrendData(Array.isArray(trendRes.data)? trendRes.data: []);
    } catch (err) {
      console.error('Dashboard Error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAction = async (id, action) => {
    try {
      if (action === 'APPROVED') {
        await axios.post(`${API_BASE}/approve-extension`, { requestId: id });
      } else {
        await axios.post(`${API_BASE}/reject-extension`, { requestId: id });
      }
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  // ── Derived stats ─────────────────────────────────────────
  const totalTasks = tasks.length;
  const done       = tasks.filter((t) => t.progress === 100).length;
  const inProgress = tasks.filter((t) => t.progress > 0 && t.progress < 100).length;
  const pending    = tasks.filter((t) => !t.progress || t.progress === 0).length;
  const compRate   = totalTasks ? Math.round((done / totalTasks) * 100) : 0;

  // ── Tasks completed this week ─────────────────────────────
  const completedThisWeek = (() => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return tasks.filter((t) => {
      if (t.progress !== 100) return false;
      const date = new Date(t.completed_at || t.updated_at || t.end_date);
      return !isNaN(date) && date >= weekAgo;
    }).length;
  })();

  // ── Donut data ────────────────────────────────────────────
  const donutData = [
    { label: 'Completed',   value: done,       color: C.green },
    { label: 'In Progress', value: inProgress, color: C.blue  },
    { label: 'Pending',     value: pending,    color: C.amber },
  ].filter((d) => d.value > 0);

  // ── Role distribution pie ─────────────────────────────────
  const roleCounts = rawUsers.reduce((acc, u) => {
    const r = u.role || 'Unknown';
    acc[r] = (acc[r] || 0) + 1;
    return acc;
  }, {});
  const rolePieData = Object.entries(roleCounts).map(([name, value], i) => ({
    name, value,
    color: [C.blue, C.purple, C.teal, C.orange, C.rose][i % 5],
  }));

  // ── Velocity rings config ─────────────────────────────────
  const rings = [
    { label: 'Completed',   value: done,       total: totalTasks, color: C.green, track: '#d1fae5' },
    { label: 'In Progress', value: inProgress, total: totalTasks, color: C.blue,  track: '#dbeafe' },
    { label: 'Pending',     value: pending,    total: totalTasks, color: C.amber, track: '#fef3c7' },
  ];

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center flex-col gap-4">
        <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
        <span className="text-sm font-semibold text-slate-400 animate-pulse tracking-widest uppercase">Loading Data</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans p-2">

      {/* ── Page Header ──────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Dashboard</h1>
          <nav className="flex items-center gap-1.5 text-sm text-slate-500 mt-1 font-medium">
            <span className="hover:text-slate-700 cursor-pointer transition-colors">Home</span>
            <span className="text-slate-400">/</span>
            <span className="text-blue-600 font-bold">Overview</span>
          </nav>
        </div>
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-2 text-xs text-emerald-600 bg-emerald-50/80 backdrop-blur-sm border border-emerald-200/60 px-4 py-2 rounded-xl font-bold shadow-sm"
        >
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
          Live Data
        </motion.div>
      </div>

      {/* ── KPI Cards ────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-5">
        <StatCard label="Total Employees"  value={rawUsers.length} icon={<UserCircle />}   accent={C.blue}   subLabel="Active employees"   delay={0}    />
        <StatCard label="Active Teams"     value={rawTeams.length} icon={<Users />}        accent={C.green}  subLabel="Operational units"  delay={0.07} />
        <StatCard label="Total Tasks"      value={totalTasks}      icon={<ClipboardList />} accent={C.indigo} subLabel="Assigned globally"  delay={0.14} />
        <StatCard label="Completed Tasks"  value={done}            icon={<CheckCircle2 />} accent={C.teal}   subLabel="Successfully closed" delay={0.21} />
        <StatCard label="Inprogress Tasks" value={inProgress}      icon={<Zap />}          accent={C.amber}  subLabel="In progress now"    delay={0.28} />
        <StatCard label="Completion Rate"  value={`${compRate}%`}  icon={<TrendingUp />}   accent={C.purple} subLabel="Overall efficiency" delay={0.35} />
      </div>

      {/* ── ROW 1: Task Status Donut + Roles Pie + Task Velocity ─ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Task Status Donut */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.4 }}
          className="bg-white/90 backdrop-blur-xl rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1.5 h-6 rounded-full" style={{ background: C.green }} />
            <h3 className="text-base font-black text-slate-900 tracking-wide uppercase">Task Status</h3>
          </div>

          <div className="relative flex items-center justify-center mb-6">
            <AnimatedDonut data={donutData} size={170} strokeW={18} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-1">
              <span className="text-4xl font-black text-slate-900">{totalTasks}</span>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total</span>
            </div>
          </div>

          <div className="space-y-3">
            {donutData.map((d) => (
              <div key={d.label} className="flex items-center justify-between group">
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 rounded-md flex-shrink-0 shadow-sm transition-transform group-hover:scale-110" style={{ background: d.color }} />
                  <span className="text-sm text-slate-700 font-bold">{d.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.round((d.value / totalTasks) * 100)}%` }}
                      transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ background: d.color }}
                    />
                  </div>
                  <span className="text-sm font-black text-slate-900 w-6 text-right">{d.value}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Role Distribution Pie */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
          className="bg-white/90 backdrop-blur-xl rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow flex flex-col"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-1.5 h-6 rounded-full" style={{ background: C.purple }} />
            <h3 className="text-base font-black text-slate-900 tracking-wide uppercase">Roles</h3>
          </div>

          {rolePieData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-400 font-medium">No active roles</div>
          ) : (
            <>
              <div className="flex-1 min-h-[160px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={rolePieData} cx="50%" cy="50%"
                      innerRadius={45} outerRadius={75}
                      paddingAngle={4} dataKey="value"
                      animationBegin={300} animationDuration={1000}
                    >
                      {rolePieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} stroke="transparent" style={{ outline: 'none' }} />
                      ))}
                    </Pie>
                    <ReTooltip content={<ChartTip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 mt-4">
                {rolePieData.map((d) => (
                  <div key={d.name} className="flex items-center gap-2 group cursor-default">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-transform group-hover:scale-125" style={{ background: d.color }} />
                    <span className="text-xs text-slate-700 font-semibold truncate">{d.name}</span>
                    <span className="text-xs font-black text-slate-900 ml-auto">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>

        {/* ── Task Velocity Rings ───────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42, duration: 0.4 }}
          className="bg-white/90 backdrop-blur-xl rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow flex flex-col"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-1.5 h-6 rounded-full" style={{ background: C.indigo }} />
            <h3 className="text-base font-black text-slate-900 tracking-wide uppercase">Task Velocity</h3>
          </div>

          <div className="flex flex-col items-center gap-4 flex-1 justify-center">
            {/* Concentric SVG rings */}
            {(() => {
              const SIZE   = 148;
              const STROKE = 11;
              const GAP    = 6;
              const cx     = SIZE / 2;
              const cy     = SIZE / 2;

              return (
                <div className="relative" style={{ width: SIZE, height: SIZE }}>
                  <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}
                       style={{ transform: 'rotate(-90deg)' }}>
                    {rings.map((ring, i) => {
                      const r    = (SIZE / 2) - STROKE / 2 - i * (STROKE + GAP);
                      if (r <= 4) return null;
                      const circ = 2 * Math.PI * r;
                      const pct  = ring.total > 0 ? ring.value / ring.total : 0;
                      return (
                        <g key={i}>
                          <circle cx={cx} cy={cy} r={r} fill="none"
                            stroke={ring.track} strokeWidth={STROKE} />
                          <motion.circle
                            cx={cx} cy={cy} r={r} fill="none"
                            stroke={ring.color} strokeWidth={STROKE}
                            strokeLinecap="round"
                            strokeDasharray={`${pct * circ} ${circ}`}
                            initial={{ strokeDasharray: `0 ${circ}` }}
                            animate={{ strokeDasharray: `${pct * circ} ${circ}` }}
                            transition={{ duration: 1.3, delay: 0.4 + i * 0.18, ease: [0.25, 1, 0.5, 1] }}
                          />
                        </g>
                      );
                    })}
                  </svg>
                  {/* Centre label */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xl font-black text-slate-900">{compRate}%</span>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">done</span>
                  </div>
                </div>
              );
            })()}

            {/* Legend rows with mini bars */}
            <div className="w-full space-y-3 mt-1">
              {rings.map((ring) => {
                const pct = ring.total > 0 ? Math.round((ring.value / ring.total) * 100) : 0;
                return (
                  <div key={ring.label} className="flex items-center gap-3 group">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-transform group-hover:scale-125"
                          style={{ background: ring.color }} />
                    <span className="text-xs font-bold text-slate-700 w-20 truncate">{ring.label}</span>
                    <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: ring.track }}>
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: ring.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 1.1, delay: 0.6, ease: 'easeOut' }}
                      />
                    </div>
                    <div className="flex items-center gap-1 min-w-[48px] justify-end">
                      <span className="text-sm font-black text-slate-900">{ring.value}</span>
                      <span className="text-xs font-bold text-slate-500">/ {ring.total}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Done this week pill */}
            <div
              className="mt-1 w-full rounded-xl py-2.5 px-4 flex items-center justify-between"
              style={{ background: `${C.green}10`, border: `1px solid ${C.green}20` }}
            >
              <span className="text-xs font-black text-slate-600 uppercase tracking-widest">Done This Week</span>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-black" style={{ color: C.green }}>{completedThisWeek}</span>
                <span className="text-xs font-bold text-slate-500">tasks</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── ROW 2: Workflow Table + Extension Requests ────────── */}
      <div className={`grid grid-cols-1 gap-6 ${requests.length > 0 ? 'xl:grid-cols-3' : ''}`}>

        {/* Active Workflow Table */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.49, duration: 0.4 }}
          className={`bg-white/90 backdrop-blur-xl rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col ${requests.length > 0 ? 'xl:col-span-2' : ''}`}
        >
          <div className="flex-1 flex flex-col">
            <div className="px-6 py-4 bg-slate-50/40 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100/50">
                <BarChart3 size={16} className="text-blue-500" />
              </div>
              <span className="text-base font-black text-slate-900 tracking-wide uppercase">Active Workflow</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/20">
                    {['Task', 'Status', 'Progress'].map((h) => (
                      <th key={h} className="px-6 py-3 text-xs font-black text-slate-600 uppercase tracking-widest">
                        {h === 'Status' ? <span className="block text-center">{h}</span> : h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {tasks.slice(0, 5).length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-6 py-10 text-center text-slate-400 text-sm font-medium">No tasks found</td>
                    </tr>
                  ) : tasks.slice(0, 5).map((task) => {
                    const prog      = task.progress || 0;
                    const isDone    = prog === 100;
                    const isRunning = prog > 0 && prog < 100;
                    return (
                      <tr key={task.id} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-800 text-base group-hover:text-blue-600 transition-colors truncate max-w-[220px]">
                            {task.title || task.task_name}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black tracking-wide uppercase ${
                            isDone
                              ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                              : isRunning
                              ? 'bg-blue-50 text-blue-600 border border-blue-100'
                              : 'bg-amber-50 text-amber-600 border border-amber-100'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              isDone ? 'bg-emerald-500' : isRunning ? 'bg-blue-500 animate-pulse' : 'bg-amber-500'
                            }`} />
                            {isDone ? 'Completed' : isRunning ? 'In Progress' : 'Pending'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                              <div
                                className={`h-full rounded-full transition-all duration-1000 ease-out ${
                                  isDone ? 'bg-emerald-500' : isRunning ? 'bg-blue-500' : 'bg-slate-300'
                                }`}
                                style={{ width: `${prog}%` }}
                              />
                            </div>
                            <span className="text-sm font-black text-slate-700 w-10 text-right">{prog}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>

        {/* Extension Requests Panel — only shown when requests exist */}
        {requests.length > 0 && <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.56, duration: 0.4 }}
          className="bg-white/90 backdrop-blur-xl rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col"
        >
          <div className="px-6 py-5 border-b border-gray-100/50 bg-slate-50/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-6 rounded-full" style={{ background: C.rose }} />
              <h3 className="font-black text-slate-900 text-base tracking-wide uppercase">Requests</h3>
            </div>
            <span className={`text-xs font-black px-3 py-1 rounded-full shadow-sm ${
              requests.length > 0
                ? 'bg-rose-50 text-rose-600 border border-rose-100'
                : 'bg-slate-100 text-slate-500'
            }`}>
              {requests.length}
            </span>
          </div>

          {/* Mini summary row */}
          {requests.length > 0 && (() => {
            const pendingReq  = requests.filter((r) => r.status?.toUpperCase() === 'PENDING').length;
            const approvedReq = requests.filter((r) => r.status?.toUpperCase() === 'APPROVED').length;
            const rejectedReq = requests.filter((r) => r.status?.toUpperCase() === 'REJECTED').length;
            const miniData    = [
              { value: pendingReq,  color: C.amber },
              { value: approvedReq, color: C.green },
              { value: rejectedReq, color: C.rose  },
            ].filter((d) => d.value > 0);

            return (
              <div className="flex items-center gap-5 px-6 py-4 border-b border-slate-50 bg-slate-50/30">
                <div className="relative" style={{ width: 54, height: 54 }}>
                  <AnimatedDonut data={miniData} size={54} strokeW={8} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs font-black text-slate-800">{requests.length}</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 flex-1">
                  {[
                    { label: 'Pending',  val: pendingReq,  color: C.amber },
                    { label: 'Approved', val: approvedReq, color: C.green },
                    { label: 'Rejected', val: rejectedReq, color: C.rose  },
                  ].map((s) => (
                    <div key={s.label} className="text-center bg-white rounded-xl py-2 border border-slate-100 shadow-sm">
                      <div className="text-lg font-black" style={{ color: s.color }}>{s.val}</div>
                      <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          <div className="flex-1 p-5 space-y-4 overflow-y-auto" style={{ maxHeight: 520 }}>
            <AnimatePresence mode="popLayout">
              {requests.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center text-center py-16 h-full"
                >
                  <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mb-4 shadow-sm">
                    <CheckCircle2 size={28} className="text-emerald-500" />
                  </div>
                  <p className="font-black text-slate-800 text-base tracking-wide">All Clear</p>
                  <p className="text-xs font-medium text-slate-400 mt-1">No pending extension requests</p>
                </motion.div>
              ) : requests.map((req) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={req.id}
                  className="bg-white border border-slate-200 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] rounded-2xl p-5 hover:border-amber-200 transition-colors group"
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center shrink-0 border border-amber-100">
                      <AlertCircle size={16} className="text-amber-500" />
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <p className="font-black text-base text-slate-900 truncate">{req.task_title || 'Timeline Extension'}</p>
                      <p className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-wider">Emp: {req.emp_id}</p>
                    </div>
                    <span className={`shrink-0 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm ${
                      req.status?.toUpperCase() === 'APPROVED'
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                        : req.status?.toUpperCase() === 'REJECTED'
                        ? 'bg-rose-50 text-rose-600 border border-rose-100'
                        : 'bg-amber-50 text-amber-600 border border-amber-100'
                    }`}>
                      {req.status || 'Pending'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-bold text-slate-600 mb-4 bg-slate-50 rounded-lg py-2 px-3 border border-slate-100">
                    <Clock size={12} className="text-blue-500" />
                    <span>New Deadline: <span className="text-blue-600">{new Date(req.requested_end_date).toLocaleDateString()}</span></span>
                  </div>

                  {req.status?.toUpperCase() === 'PENDING' ? (
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => handleAction(req.id, 'APPROVED')}
                        className="py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black uppercase tracking-widest transition-all shadow-sm shadow-emerald-200 hover:shadow-md hover:shadow-emerald-200/50 hover:-translate-y-0.5 active:translate-y-0"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleAction(req.id, 'REJECTED')}
                        className="py-2.5 rounded-xl bg-white hover:bg-rose-50 hover:border-rose-200 text-rose-500 border border-slate-200 text-xs font-black uppercase tracking-widest transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs font-black text-slate-600 uppercase tracking-widest">
                      {req.status}
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>}

      </div>
    </div>
  );
};

export default HRDashboard;