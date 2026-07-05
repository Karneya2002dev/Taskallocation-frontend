import React, { useState, useEffect } from "react";
import {
  Users,
  Shield,
  Pencil,
  Trash2,
  X,
  Calendar,
  Plus,
  CheckCircle2,
  ChevronRight,
  Briefcase,
  Filter,
  Eye,
  Clock,
  Tag,
} from "lucide-react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

const CreateTaskPage = () => {
  const today = new Date().toISOString().split("T")[0];

  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [teamLeaders, setTeamLeaders] = useState([]);
  const [teams, setTeams] = useState([]);
  const [selectedTeamData, setSelectedTeamData] = useState(null);
  const [filterPriority, setFilterPriority] = useState("All");
  const [filterAssignment, setFilterAssignment] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [viewTask, setViewTask] = useState(null);
  const [editId, setEditId] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [assignmentType, setAssignmentType] = useState("Single Employee");
  const [assignee, setAssignee] = useState("");
  const [selectedEmps, setSelectedEmps] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState("");
  const [selectedTL, setSelectedTL] = useState("");



  const isRestrictedDate = (dateStr) => {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  const day = date.getDay(); // 0 = Sunday, 6 = Saturday

  // Block all Sundays
  if (day === 0) return true;

  // Block 3rd Saturday of the month
  if (day === 6) {
    const dayOfMonth = date.getDate();
    // 3rd Saturday = date falls between 15–21
    const weekNumber = Math.ceil(dayOfMonth / 7);
    if (weekNumber === 3) return true;
  }

  return false;
};


const handleStartDateChange = (e) => {
  if (isRestrictedDate(e.target.value)) {
    alert("Unable To Select this date as it falls on a Sunday or 3rd Saturday. Please choose a different date.");
    return;
  }
  setStartDate(e.target.value);
};

const handleEndDateChange = (e) => {
  if (isRestrictedDate(e.target.value)) {
    alert("Unable To Select this date as it falls on a Sunday or 3rd Saturday. Please choose a different date.");
    return;
  }
  setEndDate(e.target.value);
};

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-CA");
  };

  useEffect(() => { fetchAll(); }, []);

 const fetchAll = async () => {
  try {
    const [usersRes, teamRes, taskRes] = await Promise.all([
      axios.get("https://backend-taskallocation.onrender.com/users"),
      axios.get("https://backend-taskallocation.onrender.com/teams"),
      axios.get("https://backend-taskallocation.onrender.com/tasks"),
    ]);

    console.log("TASK API RESPONSE =>", taskRes.data);

    // USERS
    const usersData = Array.isArray(usersRes.data)
      ? usersRes.data
      : usersRes.data.users || [];

    // TEAMS
    const teamsData = Array.isArray(teamRes.data)
      ? teamRes.data
      : teamRes.data.teams || [];

    // TASKS
    const tasksData = Array.isArray(taskRes.data)
      ? taskRes.data
      : taskRes.data.tasks || [];

    setEmployees(
      usersData.filter((u) => u.role === "EMPLOYEE")
    );

    setTeamLeaders(
      usersData.filter((u) => u.role === "TL")
    );

    setTeams(teamsData);

    setTasks(tasksData);

  } catch (err) {
    console.error("Fetch error:", err);

    // fallback to avoid crash
    setTasks([]);
    setEmployees([]);
    setTeamLeaders([]);
    setTeams([]);
  }
};
  const filteredTasks = tasks.filter((task) => {
    const priorityMatch = filterPriority === "All" || task.priority === filterPriority;
    const assignmentMatch =
      filterAssignment === "All" ||
      (filterAssignment === "Single Employee" && task.assignment_type === "Single Employee") ||
      (filterAssignment === "Multiple" && task.assignment_type === "Multiple") ||
      (filterAssignment === "Entire Team" && task.assignment_type === "Entire Team");
    return priorityMatch && assignmentMatch;
  });

  const toggleEmployee = (id) => {
    setSelectedEmps((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const getUserName = (id) => {
    const user = [...employees, ...teamLeaders].find((u) => u.empId === id);
    return user?.name || id;
  };

  const getLeaderName = (empId) => {
    const leader = teamLeaders.find((tl) => tl.empId === empId);
    return leader?.name || empId;
  };

  const handleView = (task) => {
    setViewTask(task);
    setIsViewOpen(true);
  };

  const closeView = () => {
    setViewTask(null);
    setIsViewOpen(false);
  };

  const handleSubmit = async () => {
    const empId = localStorage.getItem("empId");
    if (!title.trim() || !endDate) {
      alert("Title and deadline are required.");
      return;
    }
    let finalAssignee = [];
    let teamId = null;
    if (assignmentType === "Single Employee") {
      if (!assignee) return alert("Select an employee to assign.");
      finalAssignee = [assignee];
    } else if (assignmentType === "Multiple") {
      if (selectedEmps.length === 0) return alert("Select at least one employee.");
      finalAssignee = selectedEmps;
    } else if (assignmentType === "Entire Team") {
      if (!selectedTeam) return alert("Select a team.");
      const selected = teams.find((t) => t.id == selectedTeam);
      finalAssignee = [selected?.leader_empId];
      teamId = selected?.id;
    }
    if (isRestrictedDate(startDate) || isRestrictedDate(endDate)) {
  alert("Unable To Select this date as it falls on a Sunday or 3rd Saturday. Please choose a different date.");
  return;
  window.dispatchEvent(new CustomEvent("taskUpdated"));
}
    const payload = {
      title: title.trim(),
      description: description.trim(),
      startDate,
      endDate,
      priority,
      assignmentType,
      is_team_task: assignmentType === "Entire Team",
      team_id: teamId,
      assignee: finalAssignee,
      created_by: empId,
      assigned_by: empId,
      assignment_level: "HR",
    };
    try {
      if (editId) {
        await axios.put(`http://localhost:5000/tasks/${editId}`, payload);
        alert("✅ Task updated successfully");
      } else {
        await axios.post("http://localhost:5000/tasks/create", payload);
        alert("✅ Task created successfully");
      }
      closeModal();
      fetchAll();
    } catch (err) {
      console.log(err);
      alert("❌ Error saving task");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      await axios.delete(`http://localhost:5000/tasks/${id}`);
      fetchAll();
    }
  };

  const handleEdit = (task) => {
    let currentAssignees = [];
    try { currentAssignees = JSON.parse(task.assignee || "[]"); } catch {}
    setEditId(task.id);
    setTitle(task.title || "");
    setDescription(task.description || "");
    setStartDate(formatDate(task.start_date));
    setEndDate(formatDate(task.end_date));
    setPriority(task.priority || "Medium");
    setAssignmentType(task.assignment_type || "Single Employee");
    setAssignee("");
    setSelectedEmps([]);
    setSelectedTeam("");
    setSelectedTeamData(null);
    setSelectedTL("");
    if (task.assignment_type === "Single Employee") {
      setAssignee(currentAssignees[0] || "");
    } else if (task.assignment_type === "Multiple") {
      setSelectedEmps(currentAssignees);
      const matchedTeam = teams.find((t) =>
        t.members?.some((m) => currentAssignees.includes(m.empId))
      );
      if (matchedTeam) setSelectedTL(matchedTeam.leader_empId);
    } else if (task.assignment_type === "Entire Team") {
      setSelectedTeam(task.team_id || "");
      const selected = teams.find((t) => t.id == task.team_id);
      if (selected) setSelectedTeamData(selected);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditId(null);
    setTitle("");
    setDescription("");
    setStartDate(today);
    setEndDate("");
    setPriority("Medium");
    setAssignee("");
    setSelectedEmps([]);
    setSelectedTeam("");
    setSelectedTeamData(null);
    setSelectedTL("");
    setIsModalOpen(false);
  };

  const getPriorityConfig = (p) => {
    switch (p) {
      case "High": return { bg: '#fef2f2', text: '#dc2626', border: '#fecaca', dot: '#ef4444' };
      case "Medium": return { bg: '#fffbeb', text: '#d97706', border: '#fde68a', dot: '#f59e0b' };
      default: return { bg: '#f0fdf4', text: '#16a34a', border: '#bbf7d0', dot: '#22c55e' };
    }
  };

  const getAssignmentConfig = (type) => {
    switch (type) {
      case "Single Employee": return { bg: '#f0fdf4', text: '#16a34a', border: '#bbf7d0' };
      case "Multiple":        return { bg: '#eff6ff', text: '#2563eb', border: '#bfdbfe' };
      case "Entire Team":     return { bg: '#faf5ff', text: '#7c3aed', border: '#e9d5ff' };
      default:                return { bg: '#f8fafc', text: '#64748b', border: '#e2e8f0' };
    }
  };

  const inputClass = {
    background: '#f8fafc',
    border: '1.5px solid #e2e8f0',
    borderRadius: '12px',
    padding: '10px 14px',
    fontSize: '13.5px',
    color: '#334155',
    fontWeight: 500,
    outline: 'none',
    width: '100%',
    transition: 'border-color 0.15s, box-shadow 0.15s',
    fontFamily: 'inherit',
  };

  const getViewTeamData = (task) => {
    if (!task || task.assignment_type !== "Entire Team") return null;
    return teams.find((t) => t.id == task.team_id) || null;
  };

  const getViewAssignees = (task) => {
    if (!task) return [];
    try { return JSON.parse(task.assignee || "[]"); } catch { return []; }
  };

  const assignmentFilterOptions = [
    { label: "All",             color: null },
    { label: "Single Employee", color: getAssignmentConfig("Single Employee") },
    { label: "Multiple",        color: getAssignmentConfig("Multiple") },
    { label: "Entire Team",     color: getAssignmentConfig("Entire Team") },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        .task-root { font-family: 'DM Sans', sans-serif; }
        .task-input:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.1) !important; background: white !important; }
        .task-table tr { transition: background 0.15s; }
        .task-table tr:hover td { background: #fafbff; }
        .task-table tr:hover .task-title { color: #6366f1; }
        .modal-scroll::-webkit-scrollbar { width: 4px; }
        .modal-scroll::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
        .emp-chip { cursor: pointer; transition: all 0.15s; }
        .emp-chip:hover { transform: translateY(-1px); }
        select.task-input { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' viewBox='0 0 24 24'%3E%3Cpath stroke='%2394a3b8' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M6 9l6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 12px center; padding-right: 36px; }
        .filter-btn { cursor: pointer; transition: all 0.15s; }
        .filter-btn:hover { opacity: 0.85; transform: translateY(-1px); }
      `}</style>

      <div className="task-root p-4 md:p-6 lg:p-8 min-h-screen relative overflow-hidden"
        style={{ background: 'linear-gradient(150deg, #f8faff 0%, #f1f5f9 100%)' }}>

        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />
        <div style={{ position: 'absolute', bottom: '-60px', left: '-60px', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

        <div style={{ maxWidth: '1100px', margin: '0 auto', position: 'relative', zIndex: 1 }}>

          {/* HEADER */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-3"
                style={{ background: '#ede9fe', border: '1px solid #c4b5fd' }}>
                <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#6366f1' }} />
                <span className="font-bold uppercase tracking-wider" style={{ fontSize: '10px', color: '#6366f1' }}>
                  HR Administration
                </span>
              </div>
              <h1 className="font-extrabold text-slate-900 tracking-tight flex items-center gap-3" style={{ fontSize: '28px' }}>
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 4px 16px rgba(99,102,241,0.3)' }}>
                  <Briefcase size={18} color="white" />
                </div>
                Task Management
              </h1>
              <p style={{ fontSize: '14px', color: '#64748b', marginTop: '6px' }}>
                Create tasks, define scopes, and manage cross-functional responsibilities.
              </p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 font-bold text-white transition-all duration-200"
              style={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                padding: '12px 24px', borderRadius: '14px', fontSize: '13.5px',
                boxShadow: '0 6px 20px rgba(99,102,241,0.35)', border: 'none', cursor: 'pointer', whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <Plus size={17} strokeWidth={2.5} />
              Create New Task
            </button>
          </div>

          {/* FILTER BAR */}
         {/* ── FILTER TOOLBAR ──────────────────────────── */}
<div className="bg-white rounded-xl border border-slate-100 shadow-sm px-5 py-3.5 mb-5 flex flex-wrap items-center gap-3">
  <div className="flex items-center gap-2 text-slate-400 mr-1">
    <Filter size={14} />
    <span className="text-xs font-bold uppercase tracking-widest">Filter</span>
  </div>
  <div className="flex flex-wrap gap-1.5">
    {[
      { label: "All",    count: tasks.length },
      { label: "High",   count: tasks.filter(t => t.priority === 'High').length },
      { label: "Medium", count: tasks.filter(t => t.priority === 'Medium').length },
      { label: "Low",    count: tasks.filter(t => t.priority === 'Low').length },
    ].map(({ label, count }) => {
      const isActive = filterPriority === label;
      return (
        <button
          key={label}
          onClick={() => setFilterPriority(label)}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
            isActive
              ? 'bg-[#6366f1] text-white shadow-md shadow-indigo-200'
              : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700 border border-slate-100'
          }`}
        >
          {label}
          <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
            isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-400'
          }`}>{count}</span>
        </button>
      );
    })}
  </div>
  <div className="ml-auto text-sm font-semibold text-slate-500">
    {filteredTasks.length} tasks
  </div>
</div>

          {/* TABLE */}
          <div className="rounded-2xl overflow-hidden"
            style={{ background: 'white', border: '1px solid #e2e8f0', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' }}>
            <div className="overflow-x-auto">
              <table className="task-table w-full text-left" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'linear-gradient(135deg, #fafbff, #f8fafc)', borderBottom: '1px solid #f1f5f9' }}>
                    {["Task Detail", "Priority", "Assignment", "Assigned To", "Deadline", "Actions"].map((col, i) => (
                      <th key={col} className={i === 5 ? 'text-right' : ''}
                        style={{ padding: '14px 20px', fontSize: '11px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '60px 20px', textAlign: 'center' }}>
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                            style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                            <Briefcase size={24} style={{ color: '#cbd5e1' }} />
                          </div>
                          <p style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 600 }}>No active tasks matching this view</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredTasks.map((task) => {
                      let assignees = [];
                      try { assignees = JSON.parse(task.assignee || "[]"); } catch {}
                      const cfg = getPriorityConfig(task.priority);
                      const aCfg = getAssignmentConfig(task.assignment_type);
                      return (
                        <tr key={task.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                          <td style={{ padding: '14px 20px', maxWidth: '260px' }}>
                            <p className="task-title font-bold text-slate-800 transition-colors" style={{ fontSize: '13.5px' }}>{task.title}</p>
                            {task.description && (
                              <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '240px' }}>
                                {task.description}
                              </p>
                            )}
                          </td>
                          <td style={{ padding: '14px 20px' }}>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold"
                              style={{ background: cfg.bg, color: cfg.text, border: `1px solid ${cfg.border}`, fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                              <span className="w-1 h-1 rounded-full" style={{ background: cfg.dot }} />
                              {task.priority}
                            </span>
                          </td>
                          <td style={{ padding: '14px 20px' }}>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold"
                              style={{ background: aCfg.bg, color: aCfg.text, border: `1px solid ${aCfg.border}`, fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>
                              {task.assignment_type === "Single Employee" ? "Single" : task.assignment_type || "—"}
                            </span>
                          </td>
                          <td style={{ padding: '14px 20px' }}>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold"
                              style={{ background: '#f8fafc', color: '#475569', border: '1px solid #e2e8f0', fontSize: '12px' }}>
                              <Users size={11} style={{ color: '#94a3b8' }} />
                              {assignees.slice(0, 2).map(getUserName).join(", ")}
                              {assignees.length > 2 && ` +${assignees.length - 2}`}
                            </span>
                          </td>
                          <td style={{ padding: '14px 20px' }}>
                            <div className="flex items-center gap-1.5">
                              <Calendar size={13} style={{ color: '#94a3b8' }} />
                              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>
                                {task.end_date
                                  ? new Date(task.end_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                                  : "—"}
                              </span>
                            </div>
                          </td>
                          <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                            <div className="flex items-center justify-end gap-1">

                              {/* VIEW */}
                              <button onClick={() => handleView(task)}
                                className="p-2 rounded-xl transition-all"
                                style={{ color: '#94a3b8', border: '1px solid transparent', background: 'transparent' }}
                                onMouseEnter={e => { e.currentTarget.style.background = '#eff6ff'; e.currentTarget.style.color = '#3b82f6'; e.currentTarget.style.borderColor = '#bfdbfe'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = 'transparent'; }}
                                title="View">
                                <Eye size={14} />
                              </button>

                              {/* EDIT */}
                              <button onClick={() => handleEdit(task)}
                                className="p-2 rounded-xl transition-all"
                                style={{ color: '#94a3b8', border: '1px solid transparent', background: 'transparent' }}
                                onMouseEnter={e => { e.currentTarget.style.background = '#ede9fe'; e.currentTarget.style.color = '#6366f1'; e.currentTarget.style.borderColor = '#c4b5fd'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = 'transparent'; }}
                                title="Edit">
                                <Pencil size={14} />
                              </button>

                              {/* DELETE */}
                              <button onClick={() => handleDelete(task.id)}
                                className="p-2 rounded-xl transition-all"
                                style={{ color: '#94a3b8', border: '1px solid transparent', background: 'transparent' }}
                                onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#dc2626'; e.currentTarget.style.borderColor = '#fecaca'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = 'transparent'; }}
                                title="Delete">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            {filteredTasks.length > 0 && (
              <div className="px-5 py-3 flex items-center justify-between"
                style={{ borderTop: '1px solid #f1f5f9', background: '#fafbff' }}>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Showing <span className="font-bold text-slate-600">{filteredTasks.length}</span> task{filteredTasks.length !== 1 ? 's' : ''}
                  {filterPriority !== 'All' && <span> · {filterPriority} priority</span>}
                  {filterAssignment !== 'All' && (
                    <span> · {filterAssignment === 'Single Employee' ? 'Single' : filterAssignment}</span>
                  )}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ══════════════════════ VIEW MODAL ══════════════════════ */}
        <AnimatePresence>
          {isViewOpen && viewTask && (() => {
            const cfg = getPriorityConfig(viewTask.priority);
            const assignees = getViewAssignees(viewTask);
            const teamData = getViewTeamData(viewTask);
            const isEntireTeam = viewTask.assignment_type === "Entire Team";
            const aCfg = getAssignmentConfig(viewTask.assignment_type);

            return (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="absolute inset-0"
                  style={{ background: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(6px)' }}
                onClick={closeModal}
                />
                <motion.div
                  initial={{ scale: 0.94, opacity: 0, y: 16 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.94, opacity: 0, y: 16 }}
                  transition={{ type: "spring", duration: 0.4, bounce: 0.2 }}
                  className="task-root bg-white relative z-10 overflow-hidden"
                  style={{ width: '100%', maxWidth: '480px', borderRadius: '24px', boxShadow: '0 32px 80px rgba(0,0,0,0.2)', border: '1px solid #e2e8f0' }}
                >
                  {/* View Header */}
                  <div className="px-7 py-6 flex justify-between items-start"
                    style={{ borderBottom: '1px solid #f1f5f9', background: 'linear-gradient(135deg, #fafbff, #f8fafc)' }}>
                    <div className="flex-1 pr-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold"
                          style={{ background: cfg.bg, color: cfg.text, border: `1px solid ${cfg.border}`, fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          <span className="w-1 h-1 rounded-full" style={{ background: cfg.dot }} />
                          {viewTask.priority}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold"
                          style={{ background: aCfg.bg, color: aCfg.text, border: `1px solid ${aCfg.border}`, fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          <Tag size={9} />
                          {viewTask.assignment_type === "Single Employee" ? "Single" : viewTask.assignment_type || "—"}
                        </span>
                      </div>
                      <h2 className="font-extrabold text-slate-900 tracking-tight" style={{ fontSize: '18px', lineHeight: 1.3 }}>
                        {viewTask.title}
                      </h2>
                    </div>
                    <button onClick={closeView}
                      className="p-2 rounded-xl transition-all"
                      style={{ color: '#94a3b8', border: '1px solid transparent', flexShrink: 0 }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}>
                      <X size={18} />
                    </button>
                  </div>

                  {/* View Body */}
                  <div className="modal-scroll px-7 py-6 space-y-5 overflow-y-auto" style={{ maxHeight: '65vh' }}>

                    {viewTask.description && (
                      <div className="p-4 rounded-xl" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                        <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '6px' }}>Description</p>
                        <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.65 }}>{viewTask.description}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-xl" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                        <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '5px' }}>Start Date</p>
                        <div className="flex items-center gap-1.5">
                          <Clock size={12} style={{ color: '#6366f1' }} />
                          <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155' }}>
                            {viewTask.start_date ? new Date(viewTask.start_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                          </span>
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                        <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '5px' }}>Deadline</p>
                        <div className="flex items-center gap-1.5">
                          <Calendar size={12} style={{ color: '#ef4444' }} />
                          <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155' }}>
                            {viewTask.end_date ? new Date(viewTask.end_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {isEntireTeam && teamData ? (
                      <div className="rounded-2xl p-4 space-y-4" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                        <div>
                          <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px' }}>Team Leader</p>
                          <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'white', border: '1px solid #c4b5fd' }}>
                            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: '#ede9fe', border: '1px solid #c4b5fd' }}>
                              <Shield size={16} style={{ color: '#6366f1' }} />
                            </div>
                            <div className="flex-1">
                              <p style={{ fontSize: '13px', fontWeight: 700, color: '#4f46e5' }}>{getLeaderName(teamData.leader_empId)}</p>
                              <p style={{ fontSize: '10px', fontWeight: 700, color: '#6366f1', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{teamData.leader_empId}</p>
                            </div>
                            <span style={{ fontSize: '9px', fontWeight: 800, color: '#6366f1', background: '#ede9fe', border: '1px solid #c4b5fd', borderRadius: '6px', padding: '2px 7px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>TL</span>
                          </div>
                        </div>
                        <div>
                          <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px' }}>
                            Team Members ({teamData.members?.length || 0})
                          </p>
                          <div className="space-y-2 overflow-y-auto" style={{ maxHeight: '200px' }}>
                            {teamData.members?.length > 0 ? (
                              teamData.members.map((emp) => (
                                <div key={emp.empId} className="flex items-center justify-between p-2.5 rounded-xl"
                                  style={{ background: 'white', border: '1px solid #e2e8f0' }}>
                                  <div className="flex items-center gap-2.5">
                                    <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                      <Users size={12} style={{ color: '#94a3b8' }} />
                                    </div>
                                    <div>
                                      <p style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>{emp.name}</p>
                                      <p style={{ fontSize: '9px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{emp.empId}</p>
                                    </div>
                                  </div>
                                  <ChevronRight size={13} style={{ color: '#cbd5e1' }} />
                                </div>
                              ))
                            ) : (
                              <p style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 500 }}>No active members in this team</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px' }}>
                          Assigned To ({assignees.length})
                        </p>
                        <div className="space-y-2">
                          {assignees.length > 0 ? assignees.map((id) => (
                            <div key={id} className="flex items-center gap-2.5 p-2.5 rounded-xl"
                              style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'white', border: '1px solid #e2e8f0' }}>
                                <Users size={12} style={{ color: '#94a3b8' }} />
                              </div>
                              <div>
                                <p style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>{getUserName(id)}</p>
                                <p style={{ fontSize: '9px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{id}</p>
                              </div>
                            </div>
                          )) : (
                            <p style={{ fontSize: '12px', color: '#94a3b8' }}>No assignees</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* View Footer */}
                  <div className="px-7 py-5 flex items-center gap-3" style={{ borderTop: '1px solid #f1f5f9', background: '#fafbff' }}>
                    <button onClick={closeView}
                      style={{ flex: 1, padding: '11px', borderRadius: '12px', fontSize: '13px', fontWeight: 700, background: 'white', border: '1.5px solid #e2e8f0', color: '#64748b', cursor: 'pointer' }}
                      onMouseEnter={e => { e.target.style.background = '#f8fafc'; e.target.style.borderColor = '#cbd5e1'; }}
                      onMouseLeave={e => { e.target.style.background = 'white'; e.target.style.borderColor = '#e2e8f0'; }}>
                      Close
                    </button>
                    <button onClick={() => { closeView(); handleEdit(viewTask); }}
                      style={{ flex: 1, padding: '11px', borderRadius: '12px', fontSize: '13px', fontWeight: 800, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', color: 'white', cursor: 'pointer', boxShadow: '0 4px 14px rgba(99,102,241,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                      onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                      <Pencil size={13} />
                      Edit Task
                    </button>
                  </div>
                </motion.div>
              </div>
            );
          })()}
        </AnimatePresence>

        {/* ══════════════════════ CREATE / EDIT MODAL ══════════════════════ */}
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  exit={{ opacity: 0 }}
  className="absolute inset-0"
  style={{
    background: 'rgba(15,23,42,0.55)',
    backdropFilter: 'blur(6px)'
  }}
/>
              <motion.div
                initial={{ scale: 0.94, opacity: 0, y: 16 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.94, opacity: 0, y: 16 }}
                transition={{ type: "spring", duration: 0.4, bounce: 0.2 }}
                className="task-root bg-white relative z-10 overflow-hidden"
                style={{ width: '100%', maxWidth: '500px', borderRadius: '24px', boxShadow: '0 32px 80px rgba(0,0,0,0.2)', border: '1px solid #e2e8f0' }}
              >
                {/* Modal Header */}
                <div className="px-7 py-6 flex justify-between items-center"
                  style={{ borderBottom: '1px solid #f1f5f9', background: 'linear-gradient(135deg, #fafbff, #f8fafc)' }}>
                  <div>
                    <h2 className="font-extrabold text-slate-900 tracking-tight" style={{ fontSize: '20px' }}>
                      {editId ? "Edit Task Details" : "Launch New Task"}
                    </h2>
                    <p style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginTop: '3px' }}>
                      Task configuration & assignees
                    </p>
                  </div>
                  <button onClick={closeModal}
                    className="p-2 rounded-xl transition-all"
                    style={{ color: '#94a3b8', border: '1px solid transparent' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}>
                    <X size={18} />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="modal-scroll px-7 py-6 space-y-5 overflow-y-auto" style={{ maxHeight: '62vh' }}>
                  {(() => {
                    const Label = ({ children }) => (
                      <label style={{ display: 'block', fontSize: '10.5px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '6px' }}>
                        {children}
                      </label>
                    );
                    return (
                      <>
                        <div>
                          <Label>Task Title</Label>
                          <input className="task-input" style={inputClass} placeholder="Enter task title" value={title} onChange={(e) => setTitle(e.target.value)} />
                        </div>

                        <div>
                          <Label>Task Description</Label>
                          <textarea className="task-input" rows={3} style={{ ...inputClass, resize: 'none' }} placeholder="Provide a detailed description of the deliverables..." value={description} onChange={(e) => setDescription(e.target.value)} />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label>Start Date</Label>
                            <input
  type="date"
  className="task-input"
  style={inputClass}
  value={startDate}
  onChange={handleStartDateChange}
/>
                          </div>
                          <div>
                            <Label>Deadline</Label>
                           <input
  type="date"
  className="task-input"
  style={inputClass}
  value={endDate}
  min={startDate}
  onChange={handleEndDateChange}
/>
                          </div>
                        </div>

                        <div>
                          <Label>Task Priority</Label>
                          <div className="flex gap-2">
                            {["Low", "Medium", "High"].map((p) => {
                              const cfg = getPriorityConfig(p);
                              const active = priority === p;
                              return (
                                <button key={p} type="button" onClick={() => setPriority(p)}
                                  style={{ flex: 1, padding: '10px', borderRadius: '12px', fontSize: '12.5px', fontWeight: 700, border: active ? '1.5px solid transparent' : `1.5px solid ${cfg.border}`, background: active ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : cfg.bg, color: active ? 'white' : cfg.text, cursor: 'pointer', transition: 'all 0.15s', boxShadow: active ? '0 3px 10px rgba(99,102,241,0.25)' : 'none' }}>
                                  {p}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <Label>Assignment Level</Label>
                          <div className="flex p-1 rounded-xl" style={{ background: '#f1f5f9', border: '1px solid #e2e8f0' }}>
                            {["Single Employee", "Multiple", "Entire Team"].map((type) => {
                              const active = assignmentType === type;
                              return (
                                <button key={type} type="button" onClick={() => setAssignmentType(type)}
                                  style={{ flex: 1, padding: '8px 4px', borderRadius: '9px', fontSize: '11.5px', fontWeight: 700, border: 'none', background: active ? 'white' : 'transparent', color: active ? '#6366f1' : '#94a3b8', cursor: 'pointer', transition: 'all 0.15s', boxShadow: active ? '0 1px 6px rgba(0,0,0,0.08)' : 'none' }}>
                                  {type.split(" ")[0]}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {assignmentType === "Single Employee" && (
                          <div>
                            <Label>Assign To</Label>
                            <select className="task-input" style={inputClass} value={assignee} onChange={(e) => setAssignee(e.target.value)}>
                              <option value="">Select User</option>
                              <optgroup label="Team Leaders">
                                {teamLeaders.map((t) => <option key={t.id} value={t.empId}>{t.name}</option>)}
                              </optgroup>
                              <optgroup label="Employees">
                                {employees.map((e) => <option key={e.id} value={e.empId}>{e.name}</option>)}
                              </optgroup>
                            </select>
                          </div>
                        )}

                        {assignmentType === "Multiple" && (
                          <div className="space-y-4">
                            <div>
                              <Label>Select Team Leader</Label>
                              <select className="task-input" style={inputClass} value={selectedTL} onChange={(e) => { setSelectedTL(e.target.value); setSelectedEmps([]); }}>
                                <option value="">Select TL</option>
                                {teamLeaders.map((tl) => <option key={tl.id} value={tl.empId}>{tl.name}</option>)}
                              </select>
                            </div>
                            {selectedTL && (
                              <div>
                                <Label>Select Team Members</Label>
                                <div className="space-y-2 overflow-y-auto pr-0.5" style={{ maxHeight: '220px' }}>
                                  {(() => {
                                    const matchedTeam = teams.find((t) => t.leader_empId === selectedTL);
                                    const members = matchedTeam?.members || [];
                                    if (members.length === 0) return (
                                      <p style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600, padding: '12px', textAlign: 'center', background: '#f8fafc', borderRadius: '10px', border: '1px dashed #e2e8f0' }}>
                                        No employees found under this TL
                                      </p>
                                    );
                                    return members.map((emp) => {
                                      const isSelected = selectedEmps.includes(emp.empId);
                                      return (
                                        <div key={emp.empId} onClick={() => toggleEmployee(emp.empId)}
                                          className="emp-chip flex items-center justify-between p-3 rounded-xl"
                                          style={{ background: isSelected ? '#ede9fe' : '#f8fafc', border: `1.5px solid ${isSelected ? '#c4b5fd' : '#e2e8f0'}`, cursor: 'pointer' }}>
                                          <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                                              style={{ background: isSelected ? '#6366f1' : 'white', border: `1px solid ${isSelected ? '#6366f1' : '#e2e8f0'}` }}>
                                              <Users size={14} color={isSelected ? 'white' : '#94a3b8'} />
                                            </div>
                                            <div>
                                              <p style={{ fontSize: '13px', fontWeight: 700, color: isSelected ? '#4f46e5' : '#334155' }}>{emp.name}</p>
                                              <p style={{ fontSize: '10px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.05em', textTransform: 'uppercase' }}>{emp.empId}</p>
                                            </div>
                                          </div>
                                          {isSelected && <CheckCircle2 size={17} style={{ color: '#6366f1' }} />}
                                        </div>
                                      );
                                    });
                                  })()}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {assignmentType === "Entire Team" && (
                          <div className="space-y-4">
                            <div>
                              <Label>Select Team</Label>
                              <select className="task-input" style={inputClass} value={selectedTeam}
                                onChange={(e) => { const teamId = e.target.value; setSelectedTeam(teamId); const team = teams.find((t) => t.id == teamId); setSelectedTeamData(team || null); }}>
                                <option value="">Select Team</option>
                                {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                              </select>
                            </div>

                            {selectedTeamData && (
                              <div className="rounded-2xl p-4 space-y-4" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                <div>
                                  <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px' }}>Team Leader</p>
                                  <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'white', border: '1px solid #c4b5fd' }}>
                                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#ede9fe', border: '1px solid #c4b5fd' }}>
                                      <Shield size={15} style={{ color: '#6366f1' }} />
                                    </div>
                                    <div className="flex-1">
                                      <p style={{ fontSize: '13px', fontWeight: 700, color: '#4f46e5' }}>{getLeaderName(selectedTeamData.leader_empId)}</p>
                                      <p style={{ fontSize: '10px', fontWeight: 700, color: '#6366f1', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{selectedTeamData.leader_empId}</p>
                                    </div>
                                    <span style={{ fontSize: '9px', fontWeight: 800, color: '#6366f1', background: '#ede9fe', border: '1px solid #c4b5fd', borderRadius: '6px', padding: '2px 7px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>TL</span>
                                  </div>
                                </div>

                                <div>
                                  <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '8px' }}>
                                    Team Members ({selectedTeamData.members?.length || 0})
                                  </p>
                                  <div className="space-y-2 overflow-y-auto" style={{ maxHeight: '180px' }}>
                                    {selectedTeamData.members?.length > 0 ? (
                                      selectedTeamData.members.map((emp) => (
                                        <div key={emp.empId} className="flex items-center justify-between p-2.5 rounded-xl" style={{ background: 'white', border: '1px solid #e2e8f0' }}>
                                          <div className="flex items-center gap-2.5">
                                            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                              <Users size={12} style={{ color: '#94a3b8' }} />
                                            </div>
                                            <div>
                                              <p style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>{emp.name}</p>
                                              <p style={{ fontSize: '9px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{emp.empId}</p>
                                            </div>
                                          </div>
                                          <ChevronRight size={13} style={{ color: '#cbd5e1' }} />
                                        </div>
                                      ))
                                    ) : (
                                      <p style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 500 }}>No active members in this team</p>
                                    )}
                                  </div>
                                </div>

                                <p style={{ fontSize: '11px', color: '#94a3b8', lineHeight: '1.5', paddingTop: '8px', borderTop: '1px solid #e2e8f0' }}>
                                  * This task will be assigned to the Team Leader who will coordinate with members.
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>

                {/* Modal Footer */}
                <div className="px-7 py-5 flex items-center gap-3" style={{ borderTop: '1px solid #f1f5f9', background: '#fafbff' }}>
                  <button onClick={closeModal}
                    style={{ flex: 1, padding: '11px', borderRadius: '12px', fontSize: '13px', fontWeight: 700, background: 'white', border: '1.5px solid #e2e8f0', color: '#64748b', cursor: 'pointer', transition: 'all 0.15s' }}
                    onMouseEnter={e => { e.target.style.background = '#f8fafc'; e.target.style.borderColor = '#cbd5e1'; }}
                    onMouseLeave={e => { e.target.style.background = 'white'; e.target.style.borderColor = '#e2e8f0'; }}>
                    Cancel
                  </button>
                  <button onClick={handleSubmit}
                    style={{ flex: 1, padding: '11px', borderRadius: '12px', fontSize: '13px', fontWeight: 800, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', color: 'white', cursor: 'pointer', transition: 'all 0.15s', boxShadow: '0 4px 14px rgba(99,102,241,0.35)' }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                    {editId ? "Update Task" : "Launch Task"}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default CreateTaskPage;