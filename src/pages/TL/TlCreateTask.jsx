import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  ClipboardList, Users, ChevronRight, CheckCircle2, Clock,
  AlertCircle, SendHorizontal, RefreshCw, Plus, Trash2, Calendar,
  MessageSquare, TrendingUp, Search, Sparkles, ArrowRight,
} from "lucide-react";

const TlDelegateTask = () => {
  const empId = localStorage.getItem("empId");

  const [hrTasks, setHrTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [subTasks, setSubTasks] = useState([{ title: "", empId: "", startDate: "", endDate: "" }]);
  const [note, setNote] = useState("");
  const [delegatedTasks, setDelegatedTasks] = useState([]);
  const [activeTab, setActiveTab] = useState("tasks");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [hrSearchQuery, setHrSearchQuery] = useState("");
  const [overviewSearchQuery, setOverviewSearchQuery] = useState("");
  const [overviewFilter, setOverviewFilter] = useState("all");

  useEffect(() => { fetchAll(); }, [empId]);

  const fetchAll = async () => {
    try {
      setLoading(true); setError("");
      const [tasksRes, teamsRes, delegatedRes] = await Promise.all([
        axios.get(`http://localhost:5000/tasks/hr-assigned/${empId}`),
        axios.get("http://localhost:5000/teams"),
        axios.get(`http://localhost:5000/tasks/tl-overview/${empId}`),
      ]);
      setHrTasks(Array.isArray(tasksRes.data) ? tasksRes.data : []);
      const myTeam = teamsRes.data.find((t) => t.leader_empId === empId);
      setTeamMembers(myTeam?.members || []);
      setDelegatedTasks(delegatedRes.data || []);
    } catch (err) {
      setError("Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const addSubTask = () => setSubTasks([...subTasks, { title: "", empId: "", startDate: "", endDate: "" }]);
  const removeSubTask = (i) => setSubTasks(subTasks.filter((_, idx) => idx !== i));
  const updateSubTask = (i, field, value) => {
    const updated = [...subTasks]; updated[i][field] = value; setSubTasks(updated);
  };

  const handleTaskSelect = (task) => {
    setSelectedTask(task);
    if (task) {
      const parentStart = task.start_date ? String(task.start_date).split("T")[0] : "";
      const parentEnd   = task.end_date   ? String(task.end_date).split("T")[0]   : "";
      setSubTasks((prev) =>
        prev.map((st) => ({
          ...st,
          startDate: st.startDate || parentStart,
          endDate:   st.endDate   || parentEnd,
        }))
      );
    }
  };

  const getMemberName = (id) => {
    if (id === empId) return "You (Team Lead)";
    return teamMembers.find((x) => x.empId === id)?.name || id;
  };

  const getMemberInitials = (id) => {
    const name = getMemberName(id);
    if (name === id) return "?";
    return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "No deadline";
    return String(dateStr).split("T")[0];
  };

  const getAvatarColor = (id) => {
    const colors = ["bg-blue-600", "bg-violet-600", "bg-teal-600", "bg-indigo-600", "bg-rose-600"];
    if (!id) return "bg-slate-400";
    const code = id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return colors[code % colors.length];
  };

  const handleDelegate = async () => {
    if (!selectedTask) return setError("Please select a task to delegate.");
    const validSubTasks = subTasks.filter((t) => t.title?.trim() && t.empId);
    if (validSubTasks.length === 0) return setError("Please add at least one subtask with an assignee.");

    for (let i = 0; i < validSubTasks.length; i++) {
      const st = validSubTasks[i];
      if (!st.startDate || !st.endDate) {
        return setError(`Please set start and end dates for subtask ${i + 1}.`);
      }
      if (new Date(st.endDate) < new Date(st.startDate)) {
        return setError(`End date must be after start date for subtask ${i + 1}.`);
      }
    }

    try {
      setSubmitting(true); setError("");
      await axios.post("http://localhost:5000/tasks/split", {
        taskId: selectedTask.id,
        tlEmpId: empId,
        splits: validSubTasks.map((t) => ({
          title: `${selectedTask.title} - ${t.title}`,
          emp_id: t.empId,
          start_date: t.startDate,
          end_date: t.endDate,
        })),
      });
      setSuccessMsg("Task successfully split and delegated to your team!");
      setTimeout(() => setSuccessMsg(""), 4000);
      setSubTasks([{ title: "", empId: "", startDate: "", endDate: "" }]);
      setSelectedTask(null);
      setNote("");
      await fetchAll();
      setActiveTab("overview");
    } catch (err) {
      setError("Assignment failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDelegatedTask = async (taskId) => {
    if (!window.confirm("Permanently delete this subtask? This cannot be undone.")) return;
    try {
      setDeletingId(taskId);
      setError("");
      await axios.delete(`http://localhost:5000/tasks/subtask/${taskId}`);
      setDelegatedTasks((prev) => prev.filter((t) => t.id !== taskId));
      setSuccessMsg("Subtask permanently deleted.");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      setError("Failed to delete subtask. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const totalHrTasks = hrTasks.length;
  const totalDelegated = delegatedTasks.length;
  const completedDelegated = delegatedTasks.filter((t) => t.status === "Completed").length;
  const avgProgress = totalDelegated > 0
    ? Math.round(delegatedTasks.reduce((sum, t) => sum + (t.progress || 0), 0) / totalDelegated) : 0;

  const filteredHrTasks = hrTasks.filter((task) =>
    task.title.toLowerCase().includes(hrSearchQuery.toLowerCase()) ||
    (task.description && task.description.toLowerCase().includes(hrSearchQuery.toLowerCase()))
  );

  const filteredDelegatedTasks = delegatedTasks.filter((task) => {
    const matchesSearch =
      task.subtask_title.toLowerCase().includes(overviewSearchQuery.toLowerCase()) ||
      task.parent_title.toLowerCase().includes(overviewSearchQuery.toLowerCase()) ||
      getMemberName(task.emp_id).toLowerCase().includes(overviewSearchQuery.toLowerCase());
    const matchesStatus =
      overviewFilter === "all" ||
      (overviewFilter === "completed" && task.status === "Completed") ||
      (overviewFilter === "in-progress" && task.status !== "Completed");
    return matchesSearch && matchesStatus;
  });

  if (loading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
        <ClipboardList className="absolute inset-0 m-auto text-blue-600" size={18} />
      </div>
      <p className="text-slate-400 text-sm font-semibold">Loading Dashboard…</p>
    </div>
  );

  const tabs = [
    { id: "tasks",    label: "Pending Tasks", icon: ClipboardList,   count: hrTasks.length },
    { id: "delegate", label: "Assign Task",   icon: SendHorizontal,  count: null },
    { id: "overview", label: "Team Status",   icon: Users,           count: delegatedTasks.length },
  ];

  return (
    <div className="min-h-screen bg-[#f4f6fb] pb-20 font-sans antialiased">

      {/* ── Page Header ── */}
      <div className="mb-8">
        <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">Team Lead</p>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Task Assignment</h1>
        <p className="text-sm text-slate-400 mt-1">Delegate and manage team workloads</p>
      </div>

      {/* ── KPI Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        {[
          { label: "Inbox",        value: totalHrTasks,   desc: "Pending HR assignments",  icon: ClipboardList, color: "text-blue-600",    bg: "bg-blue-50",    accent: "bg-blue-600"   },
          { label: "Active Splits",value: totalDelegated, desc: "Subtasks in progress",     icon: Users,         color: "text-violet-600",  bg: "bg-violet-50",  accent: "bg-violet-600" },
          { label: "Team Progress",value: `${avgProgress}%`, desc: "Average completion",   icon: TrendingUp,    color: "text-emerald-600", bg: "bg-emerald-50", accent: "bg-emerald-500"},
        ].map((s) => (
          <div key={s.label} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-between relative overflow-hidden">
            <div className={`absolute top-0 left-0 right-0 h-1 ${s.accent} rounded-t-2xl`} />
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">{s.label}</p>
              <p className="text-3xl font-black text-slate-900 tracking-tight">{s.value}</p>
              <p className="text-[11px] text-slate-400 mt-1 font-medium">{s.desc}</p>
            </div>
            <div className={`w-11 h-11 ${s.bg} ${s.color} rounded-xl flex items-center justify-center shrink-0`}>
              <s.icon size={20} strokeWidth={2} />
            </div>
          </div>
        ))}
      </div>

      {/* ── Tabs ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden mb-6">
        <div className="flex border-b border-slate-100 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); if (tab.id !== "delegate" && selectedTask) setSelectedTask(null); }}
              className={`flex items-center gap-2 px-5 py-4 text-xs font-bold transition-all whitespace-nowrap border-b-2 ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600 bg-blue-50/50"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              }`}
            >
              <tab.icon size={13} />
              {tab.label}
              {tab.count !== null && tab.count > 0 && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-extrabold ${activeTab === tab.id ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"}`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Alerts */}
          {error && (
            <div className="mb-5 flex items-center gap-3 bg-rose-50 border border-rose-100 text-rose-800 p-4 rounded-xl">
              <AlertCircle size={16} className="shrink-0 text-rose-500" />
              <p className="text-sm font-semibold">{error}</p>
            </div>
          )}
          {successMsg && (
            <div className="mb-5 flex items-center gap-3 bg-emerald-50 border border-emerald-100 text-emerald-800 p-4 rounded-xl">
              <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />
              <p className="text-sm font-semibold">{successMsg}</p>
            </div>
          )}

          {/* ── PENDING TASKS TAB ── */}
          {activeTab === "tasks" && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <Sparkles size={14} className="text-blue-500" /> Tasks from HR
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Assign incoming tasks to your team by splitting them.</p>
                </div>
                <div className="relative w-full sm:w-60">
                  <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search HR tasks…"
                    value={hrSearchQuery}
                    onChange={(e) => setHrSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold placeholder-slate-400 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {filteredHrTasks.length === 0 ? (
                <div className="py-16 text-center bg-slate-50 rounded-2xl border border-slate-100">
                  <ClipboardList size={28} className="mx-auto text-slate-200 mb-3" />
                  <p className="text-slate-600 font-bold text-sm">No pending tasks from HR</p>
                  <p className="text-xs text-slate-400 mt-1">{hrSearchQuery ? "Try clearing your search" : "New assignments will appear here."}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredHrTasks.map((task) => (
                    <div
                      key={task.id}
                      className="group bg-white p-5 rounded-xl border border-slate-100 hover:border-blue-200 hover:shadow-sm transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden"
                    >
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600/10 group-hover:bg-blue-600 transition-all rounded-l-xl" />
                      <div className="flex-1 min-w-0 pl-2">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                            task.priority === "High"   ? "text-rose-700 bg-rose-50 border-rose-100" :
                            task.priority === "Medium" ? "text-amber-700 bg-amber-50 border-amber-100" :
                                                         "text-emerald-700 bg-emerald-50 border-emerald-100"
                          }`}>{task.priority}</span>
                        </div>
                        <h3 className="font-bold text-slate-800 text-sm">{task.title}</h3>
                        {task.description && <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">{task.description}</p>}
                        <div className="flex items-center gap-3 mt-2.5 text-[11px] text-slate-400 font-semibold">
                          <span className="flex items-center gap-1"><Calendar size={10} /> Due: {formatDate(task.end_date)}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => { handleTaskSelect(task); setActiveTab("delegate"); }}
                        className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm shadow-blue-200 transition-all shrink-0"
                      >
                        Delegate <ArrowRight size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── DELEGATE TAB ── */}
          {activeTab === "delegate" && (
            <div className="space-y-6 max-w-2xl">
              <div>
                <h2 className="text-sm font-bold text-slate-800">Split and Delegate Task</h2>
                <p className="text-xs text-slate-400 mt-0.5">Select a task, break it into pieces, and assign to your team.</p>
              </div>

              {/* Task Select */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Select HR Task</label>
                <div className="relative">
                  <select
                    value={selectedTask?.id || ""}
                    onChange={(e) => {
                      const task = hrTasks.find((t) => t.id == e.target.value);
                      handleTaskSelect(task || null);
                    }}
                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all text-xs font-bold outline-none appearance-none cursor-pointer text-slate-700"
                  >
                    <option value="">Select a pending task from HR…</option>
                    {hrTasks.map((t) => (
                      <option key={t.id} value={t.id} disabled={t.status === "Completed"}>
                        {t.title} ({t.priority} Priority){t.status === "Completed" ? " - Completed" : ""}
                      </option>
                    ))}
                  </select>
                  <ChevronRight size={13} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 rotate-90" />
                </div>
              </div>

              {/* Selected Task Preview */}
              {selectedTask && (
                <div className="bg-blue-50 border border-blue-100 p-5 rounded-xl relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-600 rounded-l-xl" />
                  <div className="pl-2">
                    <span className="text-[9px] font-bold tracking-wider text-blue-600 uppercase bg-white px-2 py-0.5 rounded border border-blue-200">Active Selection</span>
                    <h4 className="text-slate-900 font-black text-sm mt-2 mb-1">{selectedTask.title}</h4>
                    <p className="text-slate-500 text-xs mb-3 leading-relaxed">{selectedTask.description}</p>
                    <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                      <span className="flex items-center gap-1.5 bg-white border border-blue-100 text-slate-500 px-2.5 py-1 rounded-lg">
                        <Clock size={10} /> Start: {formatDate(selectedTask.start_date)}
                      </span>
                      <span className="flex items-center gap-1.5 bg-white border border-blue-100 text-slate-500 px-2.5 py-1 rounded-lg">
                        <Clock size={10} /> Due: {formatDate(selectedTask.end_date)}
                      </span>
                      <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-bold ${
                        selectedTask.priority === "High"   ? "bg-rose-50 border-rose-100 text-rose-700" :
                        selectedTask.priority === "Medium" ? "bg-amber-50 border-amber-100 text-amber-700" :
                                                              "bg-emerald-50 border-emerald-100 text-emerald-700"
                      }`}>{selectedTask.priority} Priority</span>
                    </div>
                    {selectedTask.status === "Completed" && (
                      <div className="mt-3 flex items-center gap-2 bg-emerald-50 border border-emerald-100 text-emerald-800 p-3 rounded-lg">
                        <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
                        <p className="text-xs font-bold">Task already completed. Delegation disabled.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Subtask Workspace */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-700">Subtask Splits</h4>
                    <p className="text-[11px] text-slate-400">Distribute work with assignee and dates.</p>
                  </div>
                  <button
                    onClick={addSubTask}
                    className="flex items-center gap-1.5 text-xs text-blue-600 font-bold hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3.5 py-2 rounded-xl transition-colors border border-blue-100"
                  >
                    <Plus size={12} /> Add Split
                  </button>
                </div>

                <div className="space-y-4">
                  {subTasks.map((task, i) => (
                    <div key={i} className="bg-slate-50 p-4 rounded-xl border border-slate-100 relative">
                      <span className="absolute -left-2.5 top-5 w-5 h-5 rounded-full bg-white border border-slate-200 text-[9px] font-black text-slate-400 flex items-center justify-center shadow-sm">
                        {String(i + 1).padStart(2, "0")}
                      </span>

                      <div className="flex flex-col gap-3 ml-1.5">
                        <div className="bg-white border border-slate-200 rounded-xl flex items-center px-3.5 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                          <input
                            placeholder="Subtask objective…"
                            value={task.title}
                            onChange={(e) => updateSubTask(i, "title", e.target.value)}
                            className="w-full py-3 text-xs bg-transparent outline-none font-semibold text-slate-700 placeholder-slate-400"
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
                          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1.5 pr-3.5 flex-1 min-w-0 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                            <div className={`w-7 h-7 rounded-lg ${getAvatarColor(task.empId)} text-white flex items-center justify-center text-[9px] font-black shrink-0`}>
                              {task.empId ? getMemberInitials(task.empId) : "?"}
                            </div>
                            <select
                              value={task.empId}
                              onChange={(e) => updateSubTask(i, "empId", e.target.value)}
                              className="bg-transparent border-0 outline-none text-xs font-bold text-slate-700 w-full cursor-pointer"
                            >
                              <option value="">Assign to…</option>
                              {teamMembers
                                .filter((m) => !subTasks.filter((_, idx) => idx !== i).map((t) => t.empId).includes(m.empId))
                                .map((m) => <option key={m.empId} value={m.empId}>{m.name}</option>)}
                            </select>
                          </div>

                          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-2.5 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                            <Calendar size={11} className="text-blue-400 shrink-0" />
                            <div className="flex flex-col">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-0.5">Start</span>
                              <input
                                type="date"
                                value={task.startDate}
                                min={selectedTask?.start_date ? String(selectedTask.start_date).split("T")[0] : ""}
                                max={selectedTask?.end_date   ? String(selectedTask.end_date).split("T")[0]   : ""}
                                onChange={(e) => updateSubTask(i, "startDate", e.target.value)}
                                className="bg-transparent border-0 outline-none text-xs font-bold text-slate-700 cursor-pointer w-28"
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-2.5 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                            <Calendar size={11} className="text-rose-400 shrink-0" />
                            <div className="flex flex-col">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-0.5">End</span>
                              <input
                                type="date"
                                value={task.endDate}
                                min={task.startDate || (selectedTask?.start_date ? String(selectedTask.start_date).split("T")[0] : "")}
                                max={selectedTask?.end_date ? String(selectedTask.end_date).split("T")[0] : ""}
                                onChange={(e) => updateSubTask(i, "endDate", e.target.value)}
                                className="bg-transparent border-0 outline-none text-xs font-bold text-slate-700 cursor-pointer w-28"
                              />
                            </div>
                          </div>

                          {subTasks.length > 1 && (
                          <button onClick={() => removeSubTask(i)} className="p-2.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all border border-transparent hover:border-rose-100 shrink-0">
  <Trash2 size={20} />
</button>
                          )}
                        </div>

                        {task.startDate && task.endDate && new Date(task.endDate) < new Date(task.startDate) && (
                          <p className="text-[10px] text-rose-500 font-bold flex items-center gap-1">
                            <AlertCircle size={10} /> End date must be after start date
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Instructions (Optional)</label>
                <div className="relative">
                  <MessageSquare className="absolute top-3.5 left-3.5 text-slate-400" size={13} />
                  <textarea
                    placeholder="Enter objectives, repo links, or guidelines…"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full p-3.5 pl-10 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold min-h-[80px] outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all text-slate-700 placeholder-slate-400 leading-relaxed"
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                onClick={handleDelegate}
                disabled={submitting || !selectedTask}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-3.5 rounded-xl shadow-sm shadow-blue-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
              >
                {submitting ? <RefreshCw className="animate-spin" size={14} /> : <SendHorizontal size={14} />}
                {submitting ? "Splitting & Assigning…" : "Delegate Splits to Team"}
              </button>
            </div>
          )}

          {/* ── TEAM STATUS TAB ── */}
          {activeTab === "overview" && (
            <div className="space-y-5">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <Users size={14} className="text-blue-500" /> Team Performance
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Monitor real-time status of all delegated subtasks.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                  <div className="relative flex-1 sm:w-56">
                    <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search member, subtask…"
                      value={overviewSearchQuery}
                      onChange={(e) => setOverviewSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold placeholder-slate-400 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 focus:bg-white transition-all"
                    />
                  </div>
                  <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/50 shrink-0">
                    {["all", "in-progress", "completed"].map((type) => (
                      <button
                        key={type}
                        onClick={() => setOverviewFilter(type)}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold capitalize transition-all ${overviewFilter === type ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                      >
                        {type.replace("-", " ")}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {filteredDelegatedTasks.length > 0 ? (
                <div className="space-y-3">
                  {filteredDelegatedTasks.map((task) => (
                    <div key={task.id} className="bg-white p-5 rounded-xl border border-slate-100 hover:border-blue-100 hover:shadow-sm transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[9px] font-extrabold text-blue-600 uppercase tracking-wider bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-md">{task.parent_title}</span>
                        </div>
                        <h3 className="text-sm font-black text-slate-800">{task.subtask_title}</h3>
                        <div className="flex flex-wrap items-center gap-3 mt-2.5">
                          <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg">
                            <div className={`w-5 h-5 rounded-md ${getAvatarColor(task.emp_id)} text-white flex items-center justify-center text-[8px] font-black`}>
                              {getMemberInitials(task.emp_id)}
                            </div>
                            <span className="font-bold text-slate-700 text-[11px]">{getMemberName(task.emp_id)}</span>
                          </div>
                          <span className="flex items-center gap-1 text-slate-400 font-semibold text-[11px]">
                            <Calendar size={10} /> {formatDate(task.start_date)} → {formatDate(task.end_date)}
                          </span>
                        </div>
                      </div>

                      {/* Progress + Delete */}
                      <div className="md:w-64 flex flex-col gap-2 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100">
                        <div className="flex justify-between items-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wider ${task.status === "Completed" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-amber-50 text-amber-700 border-amber-100"}`}>
                            {task.status}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-700">{task.progress || 0}%</span>
                            {/* ── Delete Button ── */}
                           <button
  onClick={() => handleDeleteDelegatedTask(task.id)}
  disabled={deletingId === task.id}
  className="group p-1.5 rounded-lg transition-all border border-transparent hover:bg-rose-50 hover:border-rose-100 disabled:opacity-40 disabled:pointer-events-none"
>
                            {deletingId === task.id
  ? <RefreshCw size={20} className="animate-spin text-rose-400" />
  : <Trash2 size={20} className="text-slate-400 group-hover:text-rose-500 transition-colors" />}
                            </button>
                          </div>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${task.status === "Completed" ? "bg-gradient-to-r from-emerald-400 to-emerald-500" : "bg-gradient-to-r from-blue-500 to-blue-600"}`}
                            style={{ width: `${task.progress || 4}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-16 text-center bg-slate-50 rounded-2xl border border-slate-100">
                  <Users size={28} className="mx-auto text-slate-200 mb-3" />
                  <p className="text-slate-600 font-bold text-sm">No delegated tasks found</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {overviewSearchQuery || overviewFilter !== "all" ? "Try adjusting your filters." : "Go to 'Assign Task' to start delegating."}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TlDelegateTask;