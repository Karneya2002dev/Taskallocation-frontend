import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Bell, X, ChevronRight, Clock, Users } from "lucide-react";

const NotificationBell = ({ onAssign }) => {
  const [open, setOpen] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [seen, setSeen] = useState(() => {
    const s = localStorage.getItem("tl_seen_tasks");
    return s ? JSON.parse(s) : [];
  });
  const empId = localStorage.getItem("empId");
  const ref = useRef(null);

  useEffect(() => {
    if (!empId) return;
    const fetch = () =>
      axios.get(`http://localhost:5000/tasks/hr-assigned/${empId}`)
        .then(r => setTasks(r.data))
        .catch(console.error);
    fetch();
    const interval = setInterval(fetch, 15000); // poll every 15s
    return () => clearInterval(interval);
  }, [empId]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const unseen = tasks.filter(t => !seen.includes(t.id));
  const count = unseen.length;

  const markSeen = (taskId) => {
    const updated = [...seen, taskId];
    setSeen(updated);
    localStorage.setItem("tl_seen_tasks", JSON.stringify(updated));
  };

  const getPriorityColor = (p) => ({
    High: "bg-red-100 text-red-700",
    Medium: "bg-amber-100 text-amber-700",
    Low: "bg-green-100 text-green-700"
  }[p] || "bg-slate-100 text-slate-600");

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="relative p-2 rounded-xl hover:bg-slate-100 transition-colors"
      >
        <Bell size={22} className="text-slate-600" />
        {count > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-pulse">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-96 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div>
              <h3 className="font-black text-slate-900 text-sm">HR Task Inbox</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {count > 0 ? `${count} new task${count > 1 ? "s" : ""} to assign` : "All tasks reviewed"}
              </p>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 hover:bg-slate-100 rounded-lg">
              <X size={16} className="text-slate-400" />
            </button>
          </div>

          {/* Task List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
            {tasks.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">
                No tasks from HR yet
              </div>
            ) : (
              tasks.map(task => {
                const isNew = !seen.includes(task.id);
                return (
                  <div
                    key={task.id}
                    className={`px-5 py-4 hover:bg-slate-50 transition-colors ${isNew ? "bg-indigo-50/40" : ""}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {isNew && (
                            <span className="w-2 h-2 bg-indigo-500 rounded-full shrink-0" />
                          )}
                          <span className="font-bold text-sm text-slate-800 truncate">
                            {task.title}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-1 mb-2">
                          {task.description}
                        </p>
                        <div className="flex items-center gap-3 text-[11px] text-slate-400 font-medium">
                          <span className="flex items-center gap-1">
                            <Clock size={11} /> {task.end_date || "Open"}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users size={11} /> {task.assignment_type}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => { markSeen(task.id); onAssign(task); setOpen(false); }}
                        className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition-all shrink-0"
                      >
                        Assign <ChevronRight size={12} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          {tasks.length > 0 && (
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-100">
              <button
                onClick={() => {
                  tasks.forEach(t => markSeen(t.id));
                }}
                className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
              >
                Mark all as seen
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;