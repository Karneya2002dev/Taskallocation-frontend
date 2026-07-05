import React, { useState, useEffect } from 'react';
import {
  Calendar, Users, X, BarChart3, Globe,
  Filter, LayoutGrid, Eye, Crown,
  ClipboardList, AlertTriangle,
  Activity, CheckCircle2
} from 'lucide-react';
import axios from 'axios';

const HRTask = () => {
  const [selectedTask, setSelectedTask] = useState(null);
  const [allTasks, setAllTasks]         = useState([]);
  const [usersMap, setUsersMap]         = useState({});
  const [filterPriority, setFilterPriority] = useState("All");

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/users');
      const map = {};
      res.data.forEach(user => { map[user.empId] = user.name; });
      setUsersMap(map);
    } catch (err) { console.error("Fetch users error:", err); }
  };

  const formatDate = (date) => {
    if (!date) return "No date set";
    const d = new Date(date);
    if (isNaN(d)) return "Invalid date";
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  const calcTaskProgress = (assignees = []) => {
    if (!assignees.length) return 0;
    const total = assignees.reduce((sum, a) => sum + (a.progress || 0), 0);
    return Math.round(total / assignees.length);
  };

  const fetchTasks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/tasks/full');
      const sortedData = res.data.sort((a, b) => b.id - a.id);
      const formatted = sortedData.map(task => ({
        ...task,
        team:
          task.team_name || task.teamName || task.team ||
          task.team_title || "Unassigned Team",
        dateRange:    `${formatDate(task.start_date)} to ${formatDate(task.end_date)}`,
        taskProgress: calcTaskProgress(task.assignees),
        priorityStyle:
          task.priority === 'High'
            ? 'bg-rose-50 text-rose-600 border-rose-100'
            : task.priority === 'Medium'
              ? 'bg-amber-50 text-amber-600 border-amber-100'
              : 'bg-emerald-50 text-emerald-600 border-emerald-100',
      }));
      setAllTasks(formatted);
    } catch (err) { console.error("Fetch tasks error:", err); }
  };

  useEffect(() => { fetchUsers(); fetchTasks(); }, []);

  const filteredTasks = allTasks.filter(task =>
    filterPriority === "All" ? true : task.priority === filterPriority
  );

  const getUserName  = (empId) => usersMap[empId] || empId;
  const isTL         = (empId) => String(empId || '').startsWith("TL");

  const avatarColors = [
    'bg-blue-500','bg-violet-500','bg-emerald-500',
    'bg-amber-500','bg-rose-500',
  ];

  const getProgressGradient = (pct) => {
    if (pct >= 80) return 'from-emerald-400 to-teal-500';
    if (pct >= 50) return 'from-[#4f8ef7] to-[#6366f1]';
    if (pct >= 25) return 'from-amber-400 to-orange-500';
    return 'from-rose-400 to-red-500';
  };

  return (
    <div className="min-h-screen bg-[#f0f2f5] p-3 sm:p-5 md:p-6 lg:p-8">

      {/* ── PAGE HEADER ─────────────────────────────── */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#0f172a] tracking-tight">Company Tasks</h1>
        <p className="text-sm text-slate-600 mt-0.5">Track progress, deadlines, and team assignments</p>
      </div>

      {/* ── STAT CARDS ──────────────────────────────── */}
     {/* ── STAT CARDS ──────────────────────────────── */}
<div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
  {[
    {
      label: 'Total Tasks',
      value: allTasks.length,
      gradient: 'from-[#4f8ef7] to-[#6366f1]',
      icon: ClipboardList,
    },
    {
      label: 'High Priority',
      value: allTasks.filter(t => t.priority === 'High').length,
      gradient: 'from-rose-500 to-red-600',
      icon: AlertTriangle,
    },
    {
      label: 'Medium',
      value: allTasks.filter(t => t.priority === 'Medium').length,
      gradient: 'from-amber-400 to-orange-500',
      icon: Activity,
    },
    {
      label: 'Low Priority',
      value: allTasks.filter(t => t.priority === 'Low').length,
      gradient: 'from-emerald-400 to-teal-500',
      icon: CheckCircle2,
    },
  ].map((card) => {
    const Icon = card.icon;

    return (
      <div
        key={card.label}
        className={`bg-gradient-to-br ${card.gradient} rounded-2xl p-4 text-white shadow-lg`}
      >
        <div className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center mb-3">
          <Icon size={22} className="text-white" />
        </div>

        <div className="text-3xl font-bold leading-none">
          {card.value}
        </div>

        <div className="text-sm text-white/80 font-semibold mt-1">
          {card.label}
        </div>
      </div>
    );
  })}
</div>

      {/* ── FILTER TOOLBAR ──────────────────────────── */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm px-5 py-3.5 mb-5 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-slate-400 mr-1">
          <Filter size={14} />
          <span className="text-xs font-bold uppercase tracking-widest">Filter</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: "All",    count: allTasks.length },
            { label: "High",   count: allTasks.filter(t => t.priority === 'High').length },
            { label: "Medium", count: allTasks.filter(t => t.priority === 'Medium').length },
            { label: "Low",    count: allTasks.filter(t => t.priority === 'Low').length },
          ].map(({ label, count }) => {
            const isActive = filterPriority === label;
            return (
              <button
                key={label}
                onClick={() => setFilterPriority(label)}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#4f8ef7] text-white shadow-md shadow-blue-200'
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700 border border-slate-100'
                }`}
              >
                {label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                  isActive ? 'bg-white/20' : 'bg-slate-200 text-slate-400'
                }`}>{count}</span>
              </button>
            );
          })}
        </div>
        <div className="ml-auto text-sm font-semibold text-slate-600">
          {filteredTasks.length} tasks
        </div>
      </div>

      {/* ── DESKTOP TABLE ───────────────────────────── */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center">
            <LayoutGrid size={14} className="text-[#4f8ef7]" />
          </div>
          <h2 className="text-sm font-bold text-[#1a2035]">Task List</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80">
                {['#','Task','Priority','Team & Dates','Progress','Assignees','View'].map(h => (
                  <th key={h} className={`px-6 py-3.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest ${h==='View'?'text-right':''}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center">
                        <LayoutGrid size={20} className="text-slate-400" />
                      </div>
                      <p className="text-sm font-semibold text-slate-400">No tasks found for this filter</p>
                    </div>
                  </td>
                </tr>
              ) : filteredTasks.map((item, idx) => {
                const pct  = item.taskProgress;
                const grad = getProgressGradient(pct);
                return (
                  <tr key={item.id} className="hover:bg-blue-50/20 transition-colors group">

                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-slate-300">#{String(idx+1).padStart(2,'0')}</span>
                    </td>

                    <td className="px-6 py-4 max-w-[240px]">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-200 flex-shrink-0">
                          <LayoutGrid size={14} className="text-white" />
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-[#1a2035] text-sm block truncate">{item.task}</span>
                          <span className="text-xs text-slate-400 block truncate mt-0.5">{item.description}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className={`inline-block px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg border ${item.priorityStyle}`}>
                        {item.priority}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-100">
                          <Users size={11} /> {item.team || "Unassigned Team"}
                        </span>
                        <span className="flex items-center gap-1 text-xs font-medium text-slate-600">
                          <Calendar size={11} className="text-slate-400" />
                          {item.dateRange}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="w-36">
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-[10px] font-semibold text-slate-400">Completion</span>
                          <span className={`text-[10px] font-bold ${
                            pct >= 80 ? 'text-emerald-500' :
                            pct >= 50 ? 'text-[#4f8ef7]'  :
                            pct >= 25 ? 'text-amber-500'   : 'text-rose-500'
                          }`}>{pct}%</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full bg-gradient-to-r ${grad} rounded-full transition-all duration-700`}
                            style={{ width: `${Math.min(pct * 0.85, 85)}%` }}
                          />
                        </div>
                        <p className="text-[9px] text-slate-300 font-semibold mt-1 uppercase tracking-wider">
                          {item.assignees?.length || 0} member{item.assignees?.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </td>

                    {/* Assignees */}
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1.5">
                        {item.assignees.slice(0, 3).map((u, i) => {
                          const tl   = isTL(u.empId);
                          const name = getUserName(u.empId);
                          return (
                            <div key={i} className="flex items-center gap-2">
                              <div className={`w-6 h-6 text-white text-[10px] font-bold flex items-center justify-center rounded-md flex-shrink-0 ${
                                tl ? 'bg-gradient-to-br from-violet-500 to-purple-600' : avatarColors[i % avatarColors.length]
                              }`}>
                                {name?.charAt(0)}
                              </div>
                              <span className="text-xs font-medium text-slate-600 truncate max-w-[100px]">{name}</span>
                              {tl && (
                                <span className="flex-shrink-0">
                                  <Crown size={10} className="text-violet-500" />
                                </span>
                              )}
                            </div>
                          );
                        })}
                        {item.assignees.length > 3 && (
                          <span className="text-[10px] font-semibold text-slate-400 pl-8">
                            +{item.assignees.length - 3} more
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end">
                        <button
                          onClick={() => setSelectedTask(item)}
                          className="p-2 rounded-xl text-slate-300 hover:text-[#4f8ef7] hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-all"
                        >
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── MOBILE CARDS ────────────────────────────── */}
      <div className="md:hidden space-y-3 mb-6">
        {filteredTasks.length > 0 ? filteredTasks.map((item) => {
          const pct  = item.taskProgress;
          const grad = getProgressGradient(pct);
          return (
            <div
              key={item.id}
              onClick={() => setSelectedTask(item)}
              className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm active:scale-[0.99] transition-all cursor-pointer"
            >
              <div className="flex justify-between items-start mb-3">
                <span className={`px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-lg border ${item.priorityStyle}`}>
                  {item.priority}
                </span>
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-500 tracking-tighter">
                  <Globe size={10} /> {item.team}
                </span>
              </div>

              <h3 className="font-bold text-[#0f172a] text-base mb-1">{item.task}</h3>
              <p className="text-slate-500 text-sm line-clamp-2 mb-3">{item.description}</p>

              <div className="mb-3">
                <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 mb-1">
                  <span>Completion</span>
                  <span className={
                    pct >= 80 ? 'text-emerald-500' :
                    pct >= 50 ? 'text-[#4f8ef7]'  :
                    pct >= 25 ? 'text-amber-500'   : 'text-rose-500'
                  }>{pct}%</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full bg-gradient-to-r ${grad} rounded-full`} style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-slate-50">
                <div className="flex flex-col gap-1">
                  {item.assignees.slice(0, 2).map((u, i) => {
                    const tl   = isTL(u.empId);
                    const name = getUserName(u.empId);
                    return (
                      <div key={i} className="flex items-center gap-1.5">
                        <div className={`w-5 h-5 text-white text-[9px] font-bold flex items-center justify-center rounded-md ${
                          tl ? 'bg-gradient-to-br from-violet-500 to-purple-600' : avatarColors[i % avatarColors.length]
                        }`}>
                          {name?.charAt(0)}
                        </div>
                        <span className="text-[10px] font-medium text-slate-600 truncate max-w-[100px]">{name}</span>
                        {tl && <Crown size={9} className="text-violet-500 flex-shrink-0" />}
                      </div>
                    );
                  })}
                  {item.assignees.length > 2 && (
                    <span className="text-[9px] text-slate-400 font-semibold pl-6">
                      +{item.assignees.length - 2} more
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-500 font-medium">{item.dateRange}</span>
              </div>
            </div>
          );
        }) : (
          <div className="py-12 text-center bg-white rounded-xl border border-dashed border-slate-200">
            <p className="text-slate-500 font-semibold text-sm uppercase tracking-widest">No tasks found</p>
          </div>
        )}
      </div>

      {/* ── DETAIL MODAL ────────────────────────────── */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex justify-center items-center p-4">
          <div
            className="absolute inset-0 bg-[#1a2035]/70 backdrop-blur-sm"
            onClick={() => setSelectedTask(null)}
          />
          <div className="relative bg-white w-full max-w-2xl max-h-[88vh] overflow-hidden rounded-2xl shadow-2xl flex flex-col">

            <button
              onClick={() => setSelectedTask(null)}
              className="absolute top-4 right-4 z-20 p-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-500 rounded-lg text-slate-400 transition-all"
            >
              <X size={18} />
            </button>

            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#1a2035] to-[#252d45] p-6 pb-5">
              <span className={`inline-block mb-3 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg border ${selectedTask.priorityStyle}`}>
                {selectedTask.priority} Priority
              </span>
              <h2 className="text-2xl font-bold text-white mb-3 leading-tight pr-8">{selectedTask.task}</h2>

              {/* Team name pill */}
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="flex items-center gap-1.5 bg-white/10 text-white/80 px-3 py-1.5 rounded-lg text-sm font-bold">
                  <Users size={13} /> {selectedTask.team || "Unassigned Team"}
                </span>
                <span className="flex items-center gap-1.5 bg-white/10 text-white/70 px-3 py-1.5 rounded-lg text-sm font-medium">
                  <Calendar size={13} /> {selectedTask.dateRange}
                </span>
              </div>

              {/* Overall progress */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-sm text-white/70 font-semibold">Overall Completion</span>
                  <span className="text-xs font-bold text-white">{selectedTask.taskProgress}%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${getProgressGradient(selectedTask.taskProgress)} rounded-full transition-all duration-700`}
                    style={{ width: `${selectedTask.taskProgress}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="px-6 pb-6 overflow-y-auto space-y-5 pt-5">

              {/* Description */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <h4 className="text-xs font-bold uppercase text-[#4f8ef7] mb-1.5 tracking-widest">Task Details</h4>
                <p className="text-slate-700 text-sm leading-relaxed">{selectedTask.description}</p>
              </div>

              {/* ── Member Progress ── */}
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-500 mb-3 tracking-widest flex items-center gap-2">
                  <BarChart3 size={14} className="text-[#4f8ef7]" /> Member Progress
                </h4>

                {/* Team name badge */}
                <div className="flex items-center gap-2 mb-4 px-3 py-2 bg-blue-50 border border-blue-100 rounded-xl">
                  <Users size={13} className="text-[#4f8ef7]" />
                  <span className="text-xs font-bold text-[#4f8ef7]">
                    {selectedTask.team || "Unassigned Team"}
                  </span>
                  <span className="ml-auto text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    {selectedTask.assignees?.length} members
                  </span>
                </div>

                <div className="space-y-3">
                  {selectedTask.assignees.map((person, idx) => {
                    const mPct     = person.progress || 0;
                    const mGrad    = getProgressGradient(mPct);
                    const fullName = getUserName(person.empId);
                    const tl       = isTL(person.empId);

                    return (
                      <div
                        key={idx}
                        className={`border p-4 rounded-xl transition-colors shadow-sm ${
                          tl
                            ? 'bg-violet-50 border-violet-200 hover:border-violet-300'
                            : 'bg-white border-slate-100 hover:border-blue-200'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shadow-md text-white ${
                              tl
                                ? 'bg-gradient-to-br from-violet-500 to-purple-600 shadow-violet-200'
                                : `${avatarColors[idx % avatarColors.length]}`
                            }`}>
                              {fullName?.charAt(0)}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-[#0f172a] text-base">{fullName}</span>
                                {tl && (
                                  <span className="inline-flex items-center gap-1 bg-violet-100 text-violet-700 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                                    <Crown size={9} /> Team Lead
                                  </span>
                                )}
                              </div>
                              <span className="text-xs text-slate-500 uppercase font-semibold tracking-wide">
                                ID: {person.empId}
                              </span>
                            </div>
                          </div>
                          <span className={`text-2xl font-bold ${
                            mPct >= 80 ? 'text-emerald-500' :
                            mPct >= 50 ? 'text-[#4f8ef7]'  :
                            mPct >= 25 ? 'text-amber-500'   : 'text-rose-500'
                          }`}>{mPct}%</span>
                        </div>

                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                          <div
                            className={`h-full bg-gradient-to-r ${mGrad} rounded-full transition-all duration-700`}
                            style={{ width: `${mPct}%` }}
                          />
                        </div>

                        {/* Daily progress grid */}
                        <div className="grid grid-cols-7 gap-1.5">
                          {person.daily.map((d, i) => (
                            <div key={i} className="relative group/day">
                              <div className={`h-8 flex items-center justify-center rounded-lg text-xs font-bold transition-all border ${
                                d.progress > 0
                                  ? tl
                                    ? 'bg-violet-50 border-violet-100 text-violet-600'
                                    : 'bg-blue-50 border-blue-100 text-[#4f8ef7]'
                                  : 'bg-slate-50 border-slate-100 text-slate-300'
                              }`}>
                                {d.progress}%
                              </div>
                              <div className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 opacity-0 group-hover/day:opacity-100 bg-[#1a2035] text-white text-[9px] py-1 px-2 rounded-lg pointer-events-none transition-all z-10 whitespace-nowrap font-semibold shadow-xl">
                                {d.day} · {d.date}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default HRTask;