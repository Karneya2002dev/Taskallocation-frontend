// // import React, { useState, useEffect, useCallback, useRef } from "react";
// // import axios from "axios";
// // import {
// //   CheckCircle2,
// //   Clock,
// //   Save,
// //   Calendar,
// //   LayoutDashboard,
// //   Target,
// //   AlertCircle,
// //   Timer,
// //   X,
// //   SendHorizontal,
// //   Lock,
// //   Star,
// //   Trophy,
// //   Sparkles,
// //   ChevronRight,
// //   Plus,
// //   CalendarClock,
// //   ShieldCheck,
// //   Pencil,
// //   Check,
// // } from "lucide-react";

// // /* ── Helpers ── */
// // const parseDateToISO = (dateStr) => {
// //   if (!dateStr) return "";
// //   if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
// //   if (dateStr.includes("T")) return dateStr.split("T")[0];
// //   const match = dateStr.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
// //   if (match)
// //     return `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
// //   try {
// //     const parsed = new Date(dateStr);
// //     if (!isNaN(parsed.getTime())) return parsed.toISOString().split("T")[0];
// //   } catch (e) {}
// //   return dateStr;
// // };

// // const getTodayISO = () => {
// //   const today = new Date();
// //   return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
// // };

// // const getDayStatus = (dateISO) => {
// //   const today = getTodayISO();
// //   if (dateISO < today) return "past";
// //   if (dateISO === today) return "today";
// //   return "future";
// // };

// // /* ── Day badge ── */
// // const DayBadge = ({ status, isEditing }) => {
// //   if (isEditing)
// //     return (
// //       <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 text-[9px] font-black uppercase tracking-wider border border-violet-200">
// //         <Pencil size={9} /> Editing
// //       </span>
// //     );
// //   if (status === "today")
// //     return (
// //       <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[9px] font-black uppercase tracking-wider border border-indigo-200">
// //         <CalendarClock size={9} /> Today
// //       </span>
// //     );
// //   if (status === "past")
// //     return (
// //       <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-400 text-[9px] font-black uppercase tracking-wider border border-slate-200">
// //         <Lock size={9} /> Logged
// //       </span>
// //     );
// //   return (
// //     <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-500 text-[9px] font-black uppercase tracking-wider border border-amber-200">
// //       <ShieldCheck size={9} /> Upcoming
// //     </span>
// //   );
// // };

// // /* ── Completion badge ── */
// // const CompletionBadge = () => (
// //   <div className="relative flex flex-col items-center justify-center py-8 gap-4 select-none">
// //     <div className="absolute w-32 h-32 rounded-full bg-emerald-400/20 animate-ping" />
// //     <div className="absolute w-24 h-24 rounded-full bg-emerald-400/30" />
// //     <div className="relative z-10 w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-emerald-500 flex items-center justify-center shadow-xl shadow-emerald-200">
// //       <Trophy size={34} className="text-white drop-shadow" />
// //     </div>
// //     <div className="flex gap-2 z-10">
// //       {[...Array(5)].map((_, i) => (
// //         <Star key={i} size={16} className="text-yellow-400 fill-yellow-400 drop-shadow" />
// //       ))}
// //     </div>
// //     <div className="z-10 text-center">
// //       <p className="text-lg font-black text-emerald-700">Task Completed! 🎉</p>
// //       <p className="text-xs text-emerald-500 font-semibold mt-1 flex items-center justify-center gap-1">
// //         <Lock size={10} /> Progress is locked
// //       </p>
// //     </div>
// //     <div className="flex gap-2 flex-wrap justify-center z-10">
// //       {["Champion", "On Time", "100%"].map((label) => (
// //         <span key={label} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-black border border-emerald-200">
// //           <Sparkles size={10} /> {label}
// //         </span>
// //       ))}
// //     </div>
// //   </div>
// // );

// // /* ── Overdue banner ── */
// // const OverdueBanner = ({ onRequest, loading, alreadyRequested }) => (
// //   <div className="mx-4 sm:mx-6 mb-4 mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
// //     <div className="flex items-start gap-3">
// //       <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
// //       <div>
// //         <p className="text-sm font-bold text-red-700">Deadline Passed</p>
// //         <p className="text-xs text-red-500 mt-0.5">
// //           You can request a 1-day extension from management.
// //         </p>
// //       </div>
// //     </div>
// //     <button
// //       onClick={onRequest}
// //       disabled={loading || alreadyRequested}
// //       className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all shrink-0 w-full sm:w-auto justify-center ${
// //         alreadyRequested
// //           ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
// //           : "bg-red-600 hover:bg-red-700 text-white shadow-sm"
// //       }`}
// //     >
// //       <Plus size={14} />
// //       {alreadyRequested ? "Request Sent" : loading ? "Sending..." : "Request +1 Day"}
// //     </button>
// //   </div>
// // );

// // /* ── Main component ── */
// // const Tltask = () => {
// //   const empId = localStorage.getItem("empId");

// //   const [tasks, setTasks]                         = useState([]);
// //   const [selectedTask, setSelectedTask]           = useState(null);
// //   const [loading, setLoading]                     = useState(true);
// //   const [isProgressLoading, setIsProgressLoading] = useState(false);
// //   const [isSubmitting, setIsSubmitting]           = useState(false);
// //   const [dailyProgress, setDailyProgress]         = useState([]);
// //   const [isSavedAsComplete, setIsSavedAsComplete] = useState(false);
// //   const [editingIndex, setEditingIndex]           = useState(-1);
// //   const [editingValue, setEditingValue]           = useState(0);
// //   const [showExtension, setShowExtension]         = useState(false);
// //   const [reason, setReason]                       = useState("");
// //   const [newDate, setNewDate]                     = useState("");
// //   const [quickExtLoading, setQuickExtLoading]     = useState(false);
// //   const [quickExtSent, setQuickExtSent]           = useState(false);

// //   const progressOptions = [0, 25, 50, 75, 100];
// //   const hasAutoOpened   = useRef({});

// //   const overallProgress =
// //     dailyProgress.length > 0
// //       ? Math.round(dailyProgress.reduce((a, b) => a + (Number(b.progress) || 0), 0) / dailyProgress.length)
// //       : 0;

// //   const isCompleted = overallProgress === 100;
// //   const isLocked    =
// //     dailyProgress.length > 0 &&
// //     isCompleted &&
// //     (selectedTask?.status === "Completed" || isSavedAsComplete);

// //   const getDaysRemaining = (endDate) => {
// //     if (!endDate) return null;
// //     const today = new Date();
// //     today.setHours(0, 0, 0, 0);
// //     const end = new Date(endDate);
// //     end.setHours(0, 0, 0, 0);
// //     return Math.ceil((end - today) / (1000 * 60 * 60 * 24));
// //   };

// //   const daysLeft  = getDaysRemaining(selectedTask?.end_date);
// //   const isOverdue = daysLeft !== null && daysLeft < 0 && !isCompleted;

// //  const generateDailyProgressSkeleton = useCallback((startDate, endDate) => {
// //   if (!endDate) return [];

// //   const start = startDate ? new Date(startDate) : new Date();
// //   const end = new Date(endDate);

// //   const days = [];
// //   let current = new Date(start);
// //   let count = 0;

// //   while (current <= end && count < 60) {
// //     const local = new Date(current);

// //     const dayOfWeek = local.getDay(); // 0 = Sunday, 6 = Saturday
// //     const date = local.getDate();

// //     // ---- Check 3rd Saturday ----
// //     const isSaturday = dayOfWeek === 6;
// //     const saturdayNumber = Math.ceil(date / 7);
// //     const isThirdSaturday = isSaturday && saturdayNumber === 3;

// //     // ---- Skip Sundays + 3rd Saturday ----
// //     if (dayOfWeek !== 0 && !isThirdSaturday) {
// //       days.push({
// //         day: local.toLocaleDateString("en-US", { weekday: "short" }),
// //         date: `${local.getFullYear()}-${String(
// //           local.getMonth() + 1
// //         ).padStart(2, "0")}-${String(local.getDate()).padStart(2, "0")}`,
// //         progress: 0,
// //       });
// //     }

// //     current.setDate(current.getDate() + 1);
// //     count++;
// //   }

// //   return days;
// // }, []);

// //   const mergeProgressWithSaved = (skeleton, saved) => {
// //     if (!saved || !Array.isArray(saved)) return skeleton;
// //     return skeleton.map((day) => {
// //       const cleanDayDate = parseDateToISO(day.date);
// //       const found = saved.find((s) => parseDateToISO(s.date) === cleanDayDate);
// //       return found ? { ...day, progress: Number(found.progress) || 0 } : day;
// //     });
// //   };

// //   const fetchProgress = useCallback(async () => {
// //     if (!selectedTask) return;
// //     setDailyProgress([]);
// //     setIsSavedAsComplete(false);
// //     setQuickExtSent(false);
// //     setIsProgressLoading(true);
// //     const skeleton = generateDailyProgressSkeleton(selectedTask.start_date, selectedTask.end_date);
// //     try {
// //       const res = await axios.get(
// //         `http://localhost:5000/tasks/daily-progress/task/${selectedTask.id}/${empId}`
// //       );
// //       if (res.data && res.data.dailyProgress) {
// //         let saved = res.data.dailyProgress;
// //         if (typeof saved === "string") saved = JSON.parse(saved);
// //         const rehydrated = saved.map((entry) => {
// //           const isoDate = parseDateToISO(entry.date);
// //           const parsed  = new Date(isoDate);
// //           return {
// //             day:      isNaN(parsed) ? "—" : parsed.toLocaleDateString("en-US", { weekday: "short" }),
// //             date:     isoDate,
// //             progress: Number(entry.progress) || 0,
// //           };
// //         });
// //         setDailyProgress(mergeProgressWithSaved(skeleton, rehydrated));
// //         setIsSavedAsComplete(res.data.isLocked || selectedTask.status === "Completed");
// //       } else {
// //         setDailyProgress(skeleton);
// //         setIsSavedAsComplete(false);
// //       }
// //     } catch (err) {
// //       console.error("Progress fetch error:", err.message);
// //       setDailyProgress(skeleton);
// //       setIsSavedAsComplete(false);
// //     } finally {
// //       setIsProgressLoading(false);
// //     }
// //   }, [selectedTask, empId, generateDailyProgressSkeleton]);

// //   useEffect(() => {
// //     const fetchTasks = async () => {
// //       try {
// //         setLoading(true);
// //         const res = await axios.get(`http://localhost:5000/tasks/tl-only/${empId}`);
// //         setTasks(res.data);
// //         if (res.data.length > 0) setSelectedTask(res.data[0]);
// //       } catch (err) {
// //         console.error("Task fetch error:", err.message);
// //       } finally {
// //         setLoading(false);
// //       }
// //     };
// //     if (empId) fetchTasks();
// //   }, [empId]);

// //   useEffect(() => { fetchProgress(); }, [fetchProgress]);
// //   useEffect(() => { setEditingIndex(-1); setEditingValue(0); }, [selectedTask?.id]);

// //   useEffect(() => {
// //     if (selectedTask && isOverdue && !hasAutoOpened.current[selectedTask.id]) {
// //       setShowExtension(true);
// //       hasAutoOpened.current[selectedTask.id] = true;
// //     }
// //   }, [selectedTask?.id, isOverdue]);

// //   const handleStartEdit = (index, currentProgress) => {
// //     if (isLocked) return;
// //     setEditingIndex(index);
// //     setEditingValue(currentProgress);
// //   };
// //   const handleCancelEdit = () => { setEditingIndex(-1); setEditingValue(0); };
// //   const handleConfirmEdit = (index) => {
// //     setDailyProgress((prev) =>
// //       prev.map((item, idx) => idx === index ? { ...item, progress: editingValue } : item)
// //     );
// //     setEditingIndex(-1);
// //     setEditingValue(0);
// //   };

// //   const handleSave = async () => {
// //     if (!selectedTask || isLocked) return;
// //     if (isNaN(overallProgress)) { alert("Progress value is invalid."); return; }
// //     try {
// //       setIsSubmitting(true);
// //       const res = await axios.post("http://localhost:5000/tasks/update-daily", {
// //         empId, taskId: selectedTask.id, subTaskId: null, dailyProgress, overallProgress,
// //       });
// //       if (res.data.success) {
// //         window.dispatchEvent(new Event("taskUpdated"));
// //         await refreshTasks();
// //         setTimeout(() => window.dispatchEvent(new Event("taskUpdated")), 300);
// //         if (overallProgress === 100) {
// //           setIsSavedAsComplete(true);
// //           alert("Progress saved and locked! 🏆");
// //         } else {
// //           alert("Progress saved!");
// //         }
// //       }
// //     } catch (err) {
// //       console.error(err);
// //       alert("Error saving progress. Please try again.");
// //     } finally {
// //       setIsSubmitting(false);
// //     }
// //   };

// //   const refreshTasks = async () => {
// //     try {
// //       const res = await axios.get(`http://localhost:5000/tasks/tl-only/${empId}`);
// //       setTasks(res.data);
// //       const updated = res.data.find((t) => t.id.toString() === selectedTask?.id?.toString());
// //       if (updated) {
// //         setSelectedTask((prev) => {
// //           if (
// //             prev?.status === updated.status &&
// //             prev?.end_date === updated.end_date &&
// //             prev?.title === updated.title
// //           ) return prev;
// //           return updated;
// //         });
// //       }
// //     } catch (err) {
// //       console.error("Refresh error:", err.message);
// //     }
// //   };

// //   const handleQuickExtension = async () => {
// //     if (!selectedTask) return;
// //     const tomorrow = new Date(selectedTask.end_date || new Date());
// //     tomorrow.setDate(tomorrow.getDate() + 1);
// //     const newDeadline = tomorrow.toISOString().split("T")[0];
// //     try {
// //       setQuickExtLoading(true);
// //       await axios.post("http://localhost:5000/extension-requests", {
// //         taskId: selectedTask.id, empId,
// //         reason: "Requesting a 1-day extension as the deadline has passed.",
// //         requestedEndDate: newDeadline,
// //       });
// //       setQuickExtSent(true);
// //       alert("Extension request sent!");
// //     } catch {
// //       alert("Failed to send extension request.");
// //     } finally {
// //       setQuickExtLoading(false);
// //     }
// //   };

// //   // const handleExtensionSubmit = async () => {
// //   //   if (!reason || !newDate) return alert("Please fill in all fields.");
// //   //   try {
// //   //     setIsSubmitting(true);
// //   //     await axios.post("http://localhost:5000/tasks/request-extension", {
// //   //       taskId: selectedTask.id, empId, reason, requestedEndDate: newDate,
// //   //     });
// //   //     alert("Extension request submitted!");
// //   //     setShowExtension(false);
// //   //     setReason("");
// //   //     setNewDate("");
// //   //   } catch {
// //   //     alert("Failed to send request.");
// //   //   } finally {
// //   //     setIsSubmitting(false);
// //   //   }
// //   // };

// // const handleExtensionSubmit = async () => {
// //   if (!reason || !newDate) return alert("Please fill in all fields.");
// //   const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
// //   try {
// //     setIsSubmitting(true);
// //     await axios.post("http://localhost:5000/extension-requests", {  // ← changed URL
// //       taskId: cleanId,
// //       empId,
// //       reason,
// //       requestedEndDate: newDate,
// //     });
// //     alert("Extension request submitted!");
// //     setShowExtension(false);
// //     setReason("");
// //     setNewDate("");
// //   } catch {
// //     alert("Failed to send request.");
// //   } finally {
// //     setIsSubmitting(false);
// //   }
// // };

// //   const getTaskDuration = (startDate, endDate) => {
// //     if (!startDate || !endDate) return 0;
// //     const start = new Date(startDate);
// //     const end   = new Date(endDate);
// //     start.setHours(0, 0, 0, 0);
// //     end.setHours(0, 0, 0, 0);
// //     return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
// //   };

// //   const totalTaskDays = getTaskDuration(selectedTask?.start_date, selectedTask?.end_date);
// //   const todayIndex    = dailyProgress.findIndex((d) => getDayStatus(d.date) === "today");

// //   if (loading)
// //     return (
// //       <div className="flex flex-col justify-center items-center h-64 gap-3">
// //         <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
// //         <p className="text-slate-500 font-medium text-sm">Loading tasks...</p>
// //       </div>
// //     );

// //   return (
// //     <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-12">
// //       <div className="max-w-5xl mx-auto">

// //         {/* Header */}
// //         <header className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
// //           <div>
// //             <div className="flex items-center gap-2 text-indigo-600 font-bold tracking-wider text-xs uppercase mb-2">
// //               <LayoutDashboard size={15} />
// //               My Tasks
// //               {isLocked && (
// //                 <span className="ml-2 text-emerald-600 flex items-center gap-1 font-black">
// //                   <Lock size={11} /> Locked
// //                 </span>
// //               )}
// //             </div>
// //             <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
// //               Task Tracker
// //             </h1>
// //           </div>

// //           <div className="flex flex-col gap-1.5">
// //             <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">
// //               Select Task
// //             </label>
// //             <div className="relative">
// //               <select
// //                 className="w-full sm:w-72 bg-white border border-slate-200 py-2.5 px-4 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 outline-none transition-all appearance-none font-semibold text-slate-700 text-sm"
// //                 value={selectedTask?.id || ""}
// //                 onChange={(e) => {
// //                   const task = tasks.find((t) => t.id.toString() === e.target.value.toString());
// //                   setDailyProgress([]);
// //                   setIsSavedAsComplete(false);
// //                   setQuickExtSent(false);
// //                   setSelectedTask(task);
// //                 }}
// //               >
// //                 {tasks.map((t) => (
// //                   <option key={t.id} value={t.id}>{t.title}</option>
// //                 ))}
// //               </select>
// //               <ChevronRight size={16} className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
// //             </div>
// //           </div>
// //         </header>

// //         <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7">

// //           {/* Left sidebar */}
// //           <aside className="lg:col-span-4 space-y-5">

// //             {/* Task info */}
// //             <div className={`bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden ${isLocked ? "opacity-75" : ""}`}>
// //               <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-3 flex items-center gap-1.5">
// //                 <Target size={14} /> Task Info
// //               </h2>
// //               <h3 className="text-xl font-bold mb-2">{selectedTask?.title || "No tasks"}</h3>
// //               <p className="text-slate-500 text-sm leading-relaxed mb-5 italic">
// //                 "{selectedTask?.description || "No description."}"
// //               </p>
// //               <div className="space-y-3 pt-4 border-t border-slate-100">
// //                 <div className="font-bold text-sm flex justify-between">
// //                   <span className="text-slate-500">Duration:</span>
// //                   <span className="text-indigo-600">{totalTaskDays} Day{totalTaskDays !== 1 ? "s" : ""}</span>
// //                 </div>
// //               <div
// //   className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all ${
// //     isLocked
// //       ? "bg-emerald-50 border-emerald-200 text-emerald-700"
// //       : daysLeft !== null && daysLeft < 0
// //       ? "bg-red-50 border-red-200 text-red-700"
// //       : daysLeft === 0
// //       ? "bg-orange-50 border-orange-200 text-orange-700"
// //       : daysLeft <= 2
// //       ? "bg-amber-50 border-amber-200 text-amber-700"
// //       : "bg-indigo-50 border-indigo-200 text-indigo-700"
// //   }`}
// // >
// //   <div
// //     className={`w-11 h-11 rounded-xl flex items-center justify-center ${
// //       isLocked
// //         ? "bg-emerald-100"
// //         : daysLeft !== null && daysLeft < 0
// //         ? "bg-red-100"
// //         : daysLeft === 0
// //         ? "bg-orange-100"
// //         : daysLeft <= 2
// //         ? "bg-amber-100"
// //         : "bg-indigo-100"
// //     }`}
// //   >
// //     <Timer size={18} />
// //   </div>

// //   <div className="flex-1">
// //     <p className="text-[10px] uppercase font-black tracking-widest opacity-70">
// //       {isLocked
// //         ? "Task Status"
// //         : daysLeft !== null && daysLeft < 0
// //         ? "Deadline Missed"
// //         : daysLeft === 0
// //         ? "Final Day"
// //         : daysLeft <= 2
// //         ? "Deadline Alert"
// //         : "Project Timeline"}
// //     </p>

// //     <p className="font-extrabold text-sm mt-1">
// //       {isLocked
// //         ? "Task Completed Successfully ✅"
// //         : daysLeft === 0
// //         ? "Due Today — Submit ASAP"
// //         : daysLeft !== null && daysLeft < 0
// //         ? `${Math.abs(daysLeft)} day overdue`
// //         : `${daysLeft} day${daysLeft > 1 ? "s" : ""} remaining`}
// //     </p>
// //   </div>
// // </div>
// //               </div>
// //             </div>

// //             {/* Progress card */}
// //             <div className={`${isLocked ? "bg-emerald-600" : "bg-indigo-600"} p-5 sm:p-6 rounded-2xl text-white shadow-xl relative overflow-hidden`}>
// //               <div className="absolute bottom-0 right-0 p-3 opacity-10">
// //                 <CheckCircle2 size={100} />
// //               </div>
// //               <h3 className="font-semibold text-white/80 mb-1.5 text-sm">
// //                 {isLocked ? "Task Complete" : "Overall Progress"}
// //               </h3>
// //               <div className="flex items-baseline gap-1 mb-5">
// //                 <span className="text-5xl font-black">{overallProgress}</span>
// //                 <span className="text-xl font-bold text-white/50">%</span>
// //               </div>
// //               <div className="h-2.5 bg-black/20 rounded-full overflow-hidden">
// //                 <div className="h-full bg-white transition-all duration-1000 ease-out" style={{ width: `${overallProgress}%` }} />
// //               </div>
// //               {isLocked && (
// //                 <p className="mt-3 text-[10px] uppercase font-black tracking-widest text-emerald-100 flex items-center gap-1.5">
// //                   <Lock size={11} /> Progress locked
// //                 </p>
// //               )}
// //             </div>

// //             {/* Edit guide */}
// //             {!isLocked && (
// //               <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm space-y-2.5">
// //                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
// //                   <ShieldCheck size={11} className="text-indigo-500" /> How to Edit
// //                 </p>
// //                 <div className="space-y-2 text-xs font-semibold">
// //                   <div className="flex items-center gap-2 text-violet-700">
// //                     <Pencil size={12} />
// //                     <span>Click the pencil icon to edit a day's progress</span>
// //                   </div>
// //                   <div className="flex items-center gap-2 text-slate-500">
// //                     <Check size={12} className="text-emerald-500" />
// //                     <span>Click Confirm to save the new value</span>
// //                   </div>
// //                   <div className="flex items-center gap-2 text-slate-400">
// //                     <X size={12} className="text-red-400" />
// //                     <span>Click Cancel to discard changes</span>
// //                   </div>
// //                 </div>
// //                 {todayIndex === -1 && (
// //                   <p className="text-[11px] text-red-500 font-bold mt-1">
// //                     ⚠ Today is outside this task's timeline.
// //                   </p>
// //                 )}
// //               </div>
// //             )}
// //           </aside>

// //           {/* Main content */}
// //           <main className="lg:col-span-8">
// //             <div className={`bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden ${isLocked ? "ring-2 ring-emerald-400/20" : ""}`}>

// //               {/* Panel header */}
// //               <div className="p-4 sm:p-5 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
// //                 <div className="flex items-center gap-2 font-bold text-slate-700 text-sm">
// //                   <Clock size={16} className="text-indigo-500" />
// //                   Daily Progress Log
// //                 </div>
// //                 {!isLocked && daysLeft !== null && daysLeft <= 3 && daysLeft >= 0 && (
// //                   <div className="flex items-center gap-1.5 text-[11px] font-black text-white bg-red-500 px-2.5 py-1 rounded-full">
// //                     <AlertCircle size={11} /> Due Soon
// //                   </div>
// //                 )}
// //               </div>

// //               {isOverdue && (
// //                 <OverdueBanner
// //                   onRequest={handleQuickExtension}
// //                   loading={quickExtLoading}
// //                   alreadyRequested={quickExtSent}
// //                 />
// //               )}

// //               <div className="p-4 sm:p-5 max-h-[500px] overflow-y-auto">
// //                 {isProgressLoading ? (
// //                   <div className="flex flex-col justify-center items-center py-16 gap-3">
// //                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
// //                     <p className="text-slate-400 text-sm font-medium">Loading daily logs...</p>
// //                   </div>
// //                 ) : isLocked ? (
// //                   <CompletionBadge />
// //                 ) : (
// //                   <div className="space-y-3">
// //                     {dailyProgress.length === 0 ? (
// //                       <p className="text-center text-slate-400 py-10 font-medium text-sm">
// //                         No schedule available for this task.
// //                       </p>
// //                     ) : (
// //                       dailyProgress.map((item, index) => {
// //                         const status       = getDayStatus(item.date);
// //                         const isRowEditing = editingIndex === index;
// //                         return (
// //                           <div
// //                             key={`${selectedTask?.id}-${index}`}
// //                             className={`flex flex-col gap-3 p-4 rounded-xl border transition-all duration-200 ${
// //                               isRowEditing
// //                                 ? "border-violet-300 bg-violet-50/60 ring-2 ring-violet-200/50 shadow-sm"
// //                                 : status === "today"
// //                                 ? "border-indigo-200 bg-indigo-50/30 shadow-sm"
// //                                 : status === "past"
// //                                 ? "border-slate-100 bg-slate-50/50"
// //                                 : "border-amber-100 bg-amber-50/20 opacity-70"
// //                             }`}
// //                           >
// //                             <div className="flex items-center justify-between">
// //                               <div className="flex items-center gap-3">
// //                                 <div className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center font-black text-xs transition-all shrink-0 ${
// //                                   item.progress === 100
// //                                     ? "bg-green-500 text-white shadow-md"
// //                                     : isRowEditing
// //                                     ? "bg-violet-600 text-white"
// //                                     : status === "today"
// //                                     ? "bg-indigo-600 text-white"
// //                                     : "bg-slate-100 text-slate-400"
// //                                 }`}>
// //                                   {item.day}
// //                                 </div>
// //                                 <div>
// //                                   <div className="font-bold text-slate-800 text-sm flex items-center gap-2 flex-wrap">
// //                                     {(() => {
// //                                       const d = new Date(item.date);
// //                                       return isNaN(d) ? item.date : d.toLocaleDateString("en-GB");
// //                                     })()}
// //                                     <DayBadge status={status} isEditing={isRowEditing} />
// //                                   </div>
// //                                   <div className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${
// //                                     item.progress === 100 ? "text-green-600" : "text-slate-400"
// //                                   }`}>
// //                                     {isRowEditing
// //                                       ? `Draft: ${editingValue}%`
// //                                       : item.progress === 100
// //                                       ? "Completed"
// //                                       : `Progress: ${item.progress}%`}
// //                                   </div>
// //                                 </div>
// //                               </div>

// //                               {!isLocked && (
// //                                 <div className="flex items-center gap-2 shrink-0">
// //                                   {isRowEditing ? (
// //                                     <>
// //                                       <button
// //                                         onClick={() => handleConfirmEdit(index)}
// //                                         className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black bg-emerald-500 hover:bg-emerald-600 text-white transition-all"
// //                                       >
// //                                         <Check size={11} /> Save
// //                                       </button>
// //                                       <button
// //                                         onClick={handleCancelEdit}
// //                                         className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black bg-slate-200 hover:bg-slate-300 text-slate-600 transition-all"
// //                                       >
// //                                         <X size={11} /> Cancel
// //                                       </button>
// //                                     </>
// //                                   ) : (
// //                                     <button
// //                                       onClick={() => handleStartEdit(index, item.progress)}
// //                                       disabled={editingIndex !== -1}
// //                                       title={editingIndex !== -1 ? "Finish editing the current row first" : "Edit progress"}
// //                                       className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all ${
// //                                         editingIndex !== -1
// //                                           ? "bg-slate-100 text-slate-300 cursor-not-allowed"
// //                                           : status === "today"
// //                                           ? "bg-indigo-100 hover:bg-indigo-200 text-indigo-700 border border-indigo-200"
// //                                           : "bg-slate-100 hover:bg-indigo-100 text-slate-500 hover:text-indigo-600 border border-slate-200"
// //                                       }`}
// //                                     >
// //                                       <Pencil size={11} />
// //                                     </button>
// //                                   )}
// //                                 </div>
// //                               )}
// //                             </div>

// //                             {/* Progress selector when editing */}
// //                             {isRowEditing && (
// //                               <div className="flex p-1 rounded-xl bg-slate-100/70 overflow-x-auto gap-0.5">
// //                                 {progressOptions.map((opt) => (
// //                                   <button
// //                                     key={opt}
// //                                     onClick={() => setEditingValue(opt)}
// //                                     className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
// //                                       editingValue === opt
// //                                         ? "bg-white text-violet-600 shadow-sm"
// //                                         : "text-slate-400 hover:text-slate-600 hover:bg-white/50"
// //                                     }`}
// //                                   >
// //                                     {opt}%
// //                                   </button>
// //                                 ))}
// //                               </div>
// //                             )}

// //                             {/* Progress bar */}
// //                             <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
// //                               <div
// //                                 className={`h-full rounded-full transition-all duration-500 ${
// //                                   isRowEditing ? "bg-violet-400"
// //                                   : item.progress === 100 ? "bg-emerald-400"
// //                                   : status === "today" ? "bg-indigo-400"
// //                                   : "bg-slate-300"
// //                                 }`}
// //                                 style={{ width: `${isRowEditing ? editingValue : item.progress}%` }}
// //                               />
// //                             </div>
// //                           </div>
// //                         );
// //                       })
// //                     )}
// //                   </div>
// //                 )}
// //               </div>

// //               {/* Footer buttons */}
// //               <div className="p-4 sm:p-5 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
// //                 <button
// //                   disabled={isSubmitting || !selectedTask || isLocked || isProgressLoading}
// //                   onClick={handleSave}
// //                   className={`flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold transition-all ${
// //                     isLocked
// //                       ? "bg-emerald-100 text-emerald-700 cursor-not-allowed"
// //                       : "bg-slate-900 hover:bg-black text-white disabled:opacity-50"
// //                   }`}
// //                 >
// //                   {isLocked ? (
// //                     <><Lock size={16} /> Task Completed</>
// //                   ) : isSubmitting ? (
// //                     "Saving..."
// //                   ) : (
// //                     <><Save size={16} /> Save Progress</>
// //                   )}
// //                 </button>
// //                 {!isLocked && (
// //                   <button
// //                     onClick={() => setShowExtension(true)}
// //                     disabled={!selectedTask || isProgressLoading}
// //                     className="flex-1 flex items-center justify-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 px-6 py-3.5 rounded-xl font-bold transition-all disabled:opacity-50"
// //                   >
// //                     <Calendar size={16} className="text-orange-500" />
// //                     Request Extension
// //                   </button>
// //                 )}
// //               </div>
// //             </div>
// //           </main>
// //         </div>

// //         {/* Extension modal */}
// //         {showExtension && (
// //           <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 backdrop-blur-sm bg-slate-900/40">
// //             <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
// //               <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-indigo-50/30">
// //                 <div className="flex items-center gap-2 font-bold text-indigo-900 text-sm">
// //                   <AlertCircle size={16} /> Request Deadline Extension
// //                 </div>
// //                 <button
// //                   onClick={() => setShowExtension(false)}
// //                   className="p-2 hover:bg-white rounded-full transition-colors"
// //                 >
// //                   <X size={18} className="text-slate-400" />
// //                 </button>
// //               </div>
// //               <div className="p-5 sm:p-6 space-y-5">
// //                 <div className="space-y-2">
// //                   <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
// //                     Reason for Extension
// //                   </label>
// //                   <textarea
// //                     placeholder="Explain why you need more time..."
// //                     value={reason}
// //                     onChange={(e) => setReason(e.target.value)}
// //                     className="w-full border border-slate-200 bg-slate-50 p-4 rounded-xl focus:ring-2 focus:ring-indigo-400 outline-none transition-all min-h-[90px] text-sm text-slate-800 placeholder-slate-400"
// //                   />
// //                 </div>
// //                 <div className="space-y-2">
// //                   <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
// //                     Requested New Deadline
// //                   </label>
// //                   <input
// //                     type="date"
// //                     min={new Date().toISOString().split("T")[0]}
// //                     value={newDate}
// //                     onChange={(e) => setNewDate(e.target.value)}
// //                     className="w-full border border-slate-200 bg-slate-50 p-4 rounded-xl focus:ring-2 focus:ring-indigo-400 outline-none text-sm font-semibold text-slate-700"
// //                   />
// //                 </div>
// //                 <button
// //                   disabled={isSubmitting}
// //                   onClick={handleExtensionSubmit}
// //                   className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-xl font-bold transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
// //                 >
// //                   {isSubmitting ? "Submitting..." : <><SendHorizontal size={16} /> Send Request</>}
// //                 </button>
// //               </div>
// //             </div>
// //           </div>
// //         )}
// //       </div>
// //     </div>
// //   );
// // };

// // export default Tltask;



// import React, { useState, useEffect, useCallback, useRef } from "react";
// import axios from "axios";
// import {
//   CheckCircle2,
//   Clock,
//   Save,
//   Calendar,
//   LayoutDashboard,
//   Target,
//   AlertCircle,
//   Timer,
//   X,
//   SendHorizontal,
//   Lock,
//   Star,
//   Trophy,
//   Sparkles,
//   ChevronRight,
//   Plus,
//   CalendarClock,
//   ShieldCheck,
//   Pencil,
//   Check,
//   AlertTriangle,
//   Ban,
// } from "lucide-react";

// /* ── Helpers ── */
// const parseDateToISO = (dateStr) => {
//   if (!dateStr) return "";
//   if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
//   if (dateStr.includes("T")) return dateStr.split("T")[0];
//   const match = dateStr.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
//   if (match)
//     return `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
//   try {
//     const parsed = new Date(dateStr);
//     if (!isNaN(parsed.getTime())) return parsed.toISOString().split("T")[0];
//   } catch (e) {}
//   return dateStr;
// };

// const getTodayISO = () => {
//   const today = new Date();
//   return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
// };

// const getDayStatus = (dateISO) => {
//   const today = getTodayISO();
//   if (dateISO < today) return "past";
//   if (dateISO === today) return "today";
//   return "future";
// };

// /* ── Constants ── */
// const MAX_EXTENSION_DAYS = 4;
// const MAX_EXTENSION_REQUESTS = 2;

// /* ── Day badge ── */
// const DayBadge = ({ status, isEditing }) => {
//   if (isEditing)
//     return (
//       <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 text-[9px] font-black uppercase tracking-wider border border-violet-200">
//         <Pencil size={9} /> Editing
//       </span>
//     );
//   if (status === "today")
//     return (
//       <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[9px] font-black uppercase tracking-wider border border-indigo-200">
//         <CalendarClock size={9} /> Today
//       </span>
//     );
//   if (status === "past")
//     return (
//       <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-400 text-[9px] font-black uppercase tracking-wider border border-slate-200">
//         <Lock size={9} /> Logged
//       </span>
//     );
//   return (
//     <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-500 text-[9px] font-black uppercase tracking-wider border border-amber-200">
//       <ShieldCheck size={9} /> Upcoming
//     </span>
//   );
// };

// /* ── Completion badge ── */
// const CompletionBadge = () => (
//   <div className="relative flex flex-col items-center justify-center py-8 gap-4 select-none">
//     <div className="absolute w-32 h-32 rounded-full bg-emerald-400/20 animate-ping" />
//     <div className="absolute w-24 h-24 rounded-full bg-emerald-400/30" />
//     <div className="relative z-10 w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-emerald-500 flex items-center justify-center shadow-xl shadow-emerald-200">
//       <Trophy size={34} className="text-white drop-shadow" />
//     </div>
//     <div className="flex gap-2 z-10">
//       {[...Array(5)].map((_, i) => (
//         <Star key={i} size={16} className="text-yellow-400 fill-yellow-400 drop-shadow" />
//       ))}
//     </div>
//     <div className="z-10 text-center">
//       <p className="text-lg font-black text-emerald-700 flex items-center justify-center gap-2">
//         <CheckCircle2 size={18} className="text-emerald-600" />
//         Task Completed
//       </p>
//       <p className="text-xs text-emerald-500 font-semibold mt-1 flex items-center justify-center gap-1">
//         <Lock size={10} /> Progress is locked
//       </p>
//     </div>
//     <div className="flex gap-2 flex-wrap justify-center z-10">
//       {["Champion", "On Time", "100%"].map((label) => (
//         <span key={label} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-black border border-emerald-200">
//           {label === "Champion" && <Trophy size={10} />}
//           {label === "On Time" && <CheckCircle2 size={10} />}
//           {label === "100%" && <Target size={10} />}
//           {label}
//         </span>
//       ))}
//     </div>
//   </div>
// );

// /* ── Penalty Banner ── */
// const PenaltyBanner = ({ extensionDaysUsed, daysOverLimit }) => (
//   <div className="mx-4 sm:mx-6 mb-4 mt-5 rounded-2xl border border-red-300 bg-red-50 p-4">
//     <div className="flex items-start gap-3">
//       <div className="w-9 h-9 rounded-xl bg-red-500 flex items-center justify-center shrink-0">
//         <AlertTriangle size={18} className="text-white" />
//       </div>
//       <div>
//         <p className="text-sm font-black text-red-700 flex items-center gap-2">
//           <AlertTriangle size={15} className="text-red-600" />
//           Penalty Applied
//         </p>
//         <p className="text-xs text-red-600 mt-1 leading-relaxed">
//           You have used <strong>{extensionDaysUsed} of {MAX_EXTENSION_DAYS}</strong> allowed extension days.
//           {daysOverLimit > 0 && (
//             <> Task is <strong>{daysOverLimit} day{daysOverLimit > 1 ? "s" : ""}</strong> past the maximum extension limit — a penalty has been recorded.</>
//           )}
//         </p>
//         <div className="flex gap-1.5 mt-2">
//           {[...Array(MAX_EXTENSION_DAYS)].map((_, i) => (
//             <div
//               key={i}
//               className={`h-2 flex-1 rounded-full ${i < extensionDaysUsed ? "bg-red-500" : "bg-red-200"}`}
//             />
//           ))}
//         </div>
//         <p className="text-[10px] text-red-400 mt-1 font-semibold">
//           {extensionDaysUsed}/{MAX_EXTENSION_DAYS} extension days used
//         </p>
//       </div>
//     </div>
//   </div>
// );

// /* ── Extension Limit Banner ── */
// const ExtensionLimitBanner = () => (
//   <div className="mx-4 sm:mx-6 mb-4 mt-5 rounded-2xl border border-orange-200 bg-orange-50 p-4 flex items-start gap-3">
//     <div className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center shrink-0">
//       <Ban size={16} className="text-white" />
//     </div>
//     <div>
//       <p className="text-sm font-black text-orange-700">Maximum Extensions Reached</p>
//       <p className="text-xs text-orange-600 mt-1">
//         You have used all <strong>{MAX_EXTENSION_DAYS} extension days</strong>. No further extension requests are allowed. Please contact your manager directly.
//       </p>
//     </div>
//   </div>
// );

// /* ── Overdue Banner ── */
// const OverdueBanner = ({ onRequest, loading, alreadyRequested, canRequestMore, extensionDaysUsed, approvedCount }) => {
//   const reachedRequestLimit = approvedCount >= MAX_EXTENSION_REQUESTS;

//   if (!canRequestMore) return <ExtensionLimitBanner />;

//   return (
//     <div className="mx-4 sm:mx-6 mb-4 mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
//       <div className="flex items-start gap-3">
//         <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
//         <div>
//           <p className="text-sm font-bold text-red-700">Deadline Passed</p>
//           <p className="text-xs text-red-500 mt-0.5">
//             You can request a 1-day extension from management.{" "}
//             <span className="font-bold">
//               {MAX_EXTENSION_DAYS - extensionDaysUsed} day{MAX_EXTENSION_DAYS - extensionDaysUsed !== 1 ? "s" : ""} remaining.
//             </span>
//           </p>
//           <div className="flex gap-1 mt-1.5">
//             {[...Array(MAX_EXTENSION_DAYS)].map((_, i) => (
//               <div
//                 key={i}
//                 className={`w-3 h-3 rounded-full border ${
//                   i < extensionDaysUsed
//                     ? "bg-red-500 border-red-500"
//                     : "bg-white border-red-300"
//                 }`}
//               />
//             ))}
//           </div>
//         </div>
//       </div>
//       <button
//         onClick={onRequest}
//         disabled={loading || alreadyRequested || reachedRequestLimit}
//         className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all shrink-0 w-full sm:w-auto justify-center ${
//           alreadyRequested || reachedRequestLimit
//             ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
//             : "bg-red-600 hover:bg-red-700 text-white shadow-sm"
//         }`}
//       >
//         <Plus size={14} />
//         {alreadyRequested
//           ? "Request Sent"
//           : reachedRequestLimit
//           ? "Limit Reached"
//           : loading
//           ? "Sending..."
//           : "Request +1 Day"}
//       </button>
//     </div>
//   );
// };

// /* ── Main component ── */
// const Tltask = () => {
//   const empId = localStorage.getItem("empId");

//   const [tasks, setTasks]                         = useState([]);
//   const [selectedTask, setSelectedTask]           = useState(null);
//   const [loading, setLoading]                     = useState(true);
//   const [isProgressLoading, setIsProgressLoading] = useState(false);
//   const [isSubmitting, setIsSubmitting]           = useState(false);
//   const [dailyProgress, setDailyProgress]         = useState([]);
//   const [isSavedAsComplete, setIsSavedAsComplete] = useState(false);
//   const [editingIndex, setEditingIndex]           = useState(-1);
//   const [editingValue, setEditingValue]           = useState(0);
//   const [showExtension, setShowExtension]         = useState(false);
//   const [reason, setReason]                       = useState("");
//   const [newDate, setNewDate]                     = useState("");
//   const [quickExtLoading, setQuickExtLoading]     = useState(false);
//   const [quickExtSent, setQuickExtSent]           = useState(false);

//   /* ── Extension tracking state ── */
//   const [extensionDaysUsed, setExtensionDaysUsed] = useState(0);
//   const [approvedCount, setApprovedCount]         = useState(0);
//   const [extensionsFetched, setExtensionsFetched] = useState(false);

//   const progressOptions = [0, 25, 50, 75, 100];
//   const hasAutoOpened   = useRef({});

//   const overallProgress =
//     dailyProgress.length > 0
//       ? Math.round(dailyProgress.reduce((a, b) => a + (Number(b.progress) || 0), 0) / dailyProgress.length)
//       : 0;

//   const isCompleted = overallProgress === 100;
//   const isLocked    =
//     dailyProgress.length > 0 &&
//     isCompleted &&
//     (selectedTask?.status === "Completed" || isSavedAsComplete);

//   /* ── Extension derived state ── */
//   const remainingExtDays = MAX_EXTENSION_DAYS - extensionDaysUsed;
//   const canRequestMore   = remainingExtDays > 0 && approvedCount < MAX_EXTENSION_REQUESTS;
//   const daysOverLimit    = extensionDaysUsed > MAX_EXTENSION_DAYS ? extensionDaysUsed - MAX_EXTENSION_DAYS : 0;
//   const hasPenalty       = daysOverLimit > 0;

//   const getDaysRemaining = (endDate) => {
//     if (!endDate) return null;
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);
//     const end = new Date(endDate);
//     end.setHours(0, 0, 0, 0);
//     return Math.ceil((end - today) / (1000 * 60 * 60 * 24));
//   };

//   const daysLeft  = getDaysRemaining(selectedTask?.end_date);
//   const isOverdue = daysLeft !== null && daysLeft < 0 && !isCompleted;

//   /* ── Fetch extension info for selected task ── */
//   const fetchExtensionInfo = useCallback(async () => {
//     if (!selectedTask) return;
//     setExtensionsFetched(false);
//     try {
//       const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
//       const res = await axios.get(
//         `http://localhost:5000/extension-requests/task/${cleanId}/employee/${empId}`
//       );

//       const requests = Array.isArray(res.data) ? res.data : (res.data?.requests || []);

//       const approved = requests.filter(
//         (r) => r.status?.toLowerCase() === "approved"
//       );

//       setApprovedCount(approved.length);
//       setExtensionDaysUsed(approved.length);

//       const hasPending = requests.some(
//         (r) => r.status?.toLowerCase() === "pending"
//       );
//       if (hasPending) setQuickExtSent(true);
//     } catch (err) {
//       console.warn("Extension fetch error (non-critical):", err.message);
//       setApprovedCount(0);
//       setExtensionDaysUsed(0);
//     } finally {
//       setExtensionsFetched(true);
//     }
//   }, [selectedTask, empId]);

//   const generateDailyProgressSkeleton = useCallback((startDate, endDate) => {
//     if (!endDate) return [];

//     const start = startDate ? new Date(startDate) : new Date();
//     const end = new Date(endDate);

//     const days = [];
//     let current = new Date(start);
//     let count = 0;

//     while (current <= end && count < 60) {
//       const local = new Date(current);
//       const dayOfWeek = local.getDay();
//       const date = local.getDate();
//       const isSaturday = dayOfWeek === 6;
//       const saturdayNumber = Math.ceil(date / 7);
//       const isThirdSaturday = isSaturday && saturdayNumber === 3;

//       if (dayOfWeek !== 0 && !isThirdSaturday) {
//         days.push({
//           day: local.toLocaleDateString("en-US", { weekday: "short" }),
//           date: `${local.getFullYear()}-${String(local.getMonth() + 1).padStart(2, "0")}-${String(local.getDate()).padStart(2, "0")}`,
//           progress: 0,
//         });
//       }

//       current.setDate(current.getDate() + 1);
//       count++;
//     }

//     return days;
//   }, []);

//   const mergeProgressWithSaved = (skeleton, saved) => {
//     if (!saved || !Array.isArray(saved)) return skeleton;
//     return skeleton.map((day) => {
//       const cleanDayDate = parseDateToISO(day.date);
//       const found = saved.find((s) => parseDateToISO(s.date) === cleanDayDate);
//       return found ? { ...day, progress: Number(found.progress) || 0 } : day;
//     });
//   };

//   const fetchProgress = useCallback(async () => {
//     if (!selectedTask) return;
//     setDailyProgress([]);
//     setIsSavedAsComplete(false);
//     setQuickExtSent(false);
//     setIsProgressLoading(true);
//     const skeleton = generateDailyProgressSkeleton(selectedTask.start_date, selectedTask.end_date);
//     try {
//       const res = await axios.get(
//         `http://localhost:5000/tasks/daily-progress/task/${selectedTask.id}/${empId}`
//       );
//       if (res.data && res.data.dailyProgress) {
//         let saved = res.data.dailyProgress;
//         if (typeof saved === "string") saved = JSON.parse(saved);
//         const rehydrated = saved.map((entry) => {
//           const isoDate = parseDateToISO(entry.date);
//           const parsed  = new Date(isoDate);
//           return {
//             day:      isNaN(parsed) ? "—" : parsed.toLocaleDateString("en-US", { weekday: "short" }),
//             date:     isoDate,
//             progress: Number(entry.progress) || 0,
//           };
//         });
//         setDailyProgress(mergeProgressWithSaved(skeleton, rehydrated));
//         setIsSavedAsComplete(res.data.isLocked || selectedTask.status === "Completed");
//       } else {
//         setDailyProgress(skeleton);
//         setIsSavedAsComplete(false);
//       }
//     } catch (err) {
//       console.error("Progress fetch error:", err.message);
//       setDailyProgress(skeleton);
//       setIsSavedAsComplete(false);
//     } finally {
//       setIsProgressLoading(false);
//     }
//   }, [selectedTask, empId, generateDailyProgressSkeleton]);

//   useEffect(() => {
//     const fetchTasks = async () => {
//       try {
//         setLoading(true);
//         const res = await axios.get(`http://localhost:5000/tasks/tl-only/${empId}`);
//         setTasks(res.data);
//         if (res.data.length > 0) setSelectedTask(res.data[0]);
//       } catch (err) {
//         console.error("Task fetch error:", err.message);
//       } finally {
//         setLoading(false);
//       }
//     };
//     if (empId) fetchTasks();
//   }, [empId]);

//   useEffect(() => { fetchProgress(); }, [fetchProgress]);
//   useEffect(() => { fetchExtensionInfo(); }, [fetchExtensionInfo]);
//   useEffect(() => { setEditingIndex(-1); setEditingValue(0); }, [selectedTask?.id]);

//   useEffect(() => {
//     if (
//       selectedTask &&
//       isOverdue &&
//       !isCompleted &&
//       selectedTask.status !== "Completed" &&
//       !isLocked &&
//       !hasAutoOpened.current[selectedTask.id]
//     ) {
//       setShowExtension(true);
//       hasAutoOpened.current[selectedTask.id] = true;
//     }
//   }, [selectedTask, isOverdue, isCompleted, isLocked]);

//   const handleStartEdit = (index, currentProgress) => {
//     if (isLocked) return;
//     setEditingIndex(index);
//     setEditingValue(currentProgress);
//   };
//   const handleCancelEdit = () => { setEditingIndex(-1); setEditingValue(0); };
//   const handleConfirmEdit = (index) => {
//     setDailyProgress((prev) =>
//       prev.map((item, idx) => idx === index ? { ...item, progress: editingValue } : item)
//     );
//     setEditingIndex(-1);
//     setEditingValue(0);
//   };

//   const handleSave = async () => {
//     if (!selectedTask || isLocked) return;
//     if (isNaN(overallProgress)) { alert("Progress value is invalid."); return; }
//     try {
//       setIsSubmitting(true);
//       const res = await axios.post("http://localhost:5000/tasks/update-daily", {
//         empId, taskId: selectedTask.id, subTaskId: null, dailyProgress, overallProgress,
//       });
//       if (res.data.success) {
//         window.dispatchEvent(new Event("taskUpdated"));
//         await refreshTasks();
//         setTimeout(() => window.dispatchEvent(new Event("taskUpdated")), 300);
//         if (overallProgress === 100) {
//           setIsSavedAsComplete(true);
//           alert("Progress saved and locked! 🏆");
//         } else {
//           alert("Progress saved!");
//         }
//       }
//     } catch (err) {
//       console.error(err);
//       alert("Error saving progress. Please try again.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const refreshTasks = async () => {
//     try {
//       const res = await axios.get(`http://localhost:5000/tasks/tl-only/${empId}`);
//       setTasks(res.data);
//       const updated = res.data.find((t) => t.id.toString() === selectedTask?.id?.toString());
//       if (updated) {
//         setSelectedTask((prev) => {
//           if (
//             prev?.status === updated.status &&
//             prev?.end_date === updated.end_date &&
//             prev?.title === updated.title
//           ) return prev;
//           return updated;
//         });
//       }
//     } catch (err) {
//       console.error("Refresh error:", err.message);
//     }
//   };

//   /* ── Quick +1 day extension ── */
//   const handleQuickExtension = async () => {
//     if (!selectedTask) return;

//     if (approvedCount >= MAX_EXTENSION_REQUESTS) {
//       alert(`You have already used ${MAX_EXTENSION_REQUESTS} extension requests for this task. No further requests are allowed.`);
//       return;
//     }

//     if (extensionDaysUsed >= MAX_EXTENSION_DAYS) {
//       alert(`Maximum extension limit of ${MAX_EXTENSION_DAYS} days reached. A penalty has been recorded for this task.`);
//       return;
//     }

//     const tomorrow = new Date(selectedTask.end_date || new Date());
//     tomorrow.setDate(tomorrow.getDate() + 1);
//     const newDeadline = tomorrow.toISOString().split("T")[0];
//     const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");

//     try {
//       setQuickExtLoading(true);
//       await axios.post("http://localhost:5000/extension-requests", {
//         taskId: cleanId,
//         empId,
//         reason: "Requesting a 1-day extension as the deadline has passed.",
//         requestedEndDate: newDeadline,
//         extensionDayNumber: approvedCount + 1,
//       });
//       setQuickExtSent(true);
//       window.dispatchEvent(new Event("extensionRequested"));
//       alert("Extension request sent!");
//       await fetchExtensionInfo();
//     } catch {
//       alert("Failed to send extension request.");
//     } finally {
//       setQuickExtLoading(false);
//     }
//   };

//   /* ── Full extension modal submit ── */
//   const handleExtensionSubmit = async () => {
//     if (!reason || !newDate) return alert("Please fill in all fields.");

//     if (approvedCount >= MAX_EXTENSION_REQUESTS) {
//       alert(`You have already used ${MAX_EXTENSION_REQUESTS} extension requests for this task. No further requests are allowed.`);
//       setShowExtension(false);
//       return;
//     }

//     const requestedDate = new Date(newDate);
//     const currentEnd    = new Date(selectedTask.end_date);
//     const daysRequested = Math.ceil((requestedDate - currentEnd) / (1000 * 60 * 60 * 24));

//     if (extensionDaysUsed + daysRequested > MAX_EXTENSION_DAYS) {
//       const allowed = MAX_EXTENSION_DAYS - extensionDaysUsed;
//       if (allowed <= 0) {
//         alert(`Maximum extension limit of ${MAX_EXTENSION_DAYS} days reached. No further extensions allowed.`);
//         setShowExtension(false);
//         return;
//       }
//       const confirmPenalty = window.confirm(
//         `You are requesting ${daysRequested} day(s), but only ${allowed} day(s) remain within the ${MAX_EXTENSION_DAYS}-day limit.\n\n` +
//         `Exceeding the limit will apply a penalty. Do you want to proceed anyway?`
//       );
//       if (!confirmPenalty) return;
//     }

//     const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
//     try {
//       setIsSubmitting(true);
//       await axios.post("http://localhost:5000/extension-requests", {
//         taskId: cleanId,
//         empId,
//         reason,
//         requestedEndDate: newDate,
//         extensionDayNumber: approvedCount + 1,
//         penaltyApplied: extensionDaysUsed + daysRequested > MAX_EXTENSION_DAYS,
//       });
//       window.dispatchEvent(new Event("extensionRequested"));
//       alert("Extension request submitted!");
//       setShowExtension(false);
//       setReason("");
//       setNewDate("");
//       await fetchExtensionInfo();
//     } catch {
//       alert("Failed to send request.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

// const getTaskDuration = (startDate, endDate) => {
//   if (!startDate || !endDate) return 0;

//   const start = new Date(startDate);
//   const end = new Date(endDate);
//   start.setHours(0, 0, 0, 0);
//   end.setHours(0, 0, 0, 0);

//   let count = 0;
//   let current = new Date(start);

//   while (current <= end) {
//     const dayOfWeek = current.getDay();       // 0 = Sunday, 6 = Saturday
//     const date = current.getDate();
//     const isSaturday = dayOfWeek === 6;
//     const saturdayNumber = Math.ceil(date / 7);
//     const isThirdSaturday = isSaturday && saturdayNumber === 3;

//     // Count only if NOT Sunday and NOT 3rd Saturday
//     if (dayOfWeek !== 0 && !isThirdSaturday) {
//       count++;
//     }

//     current.setDate(current.getDate() + 1);
//   }

//   return count;
// };

//   const totalTaskDays = getTaskDuration(selectedTask?.start_date, selectedTask?.end_date);
//   const todayIndex    = dailyProgress.findIndex((d) => getDayStatus(d.date) === "today");

//   /* ── Max allowed extension date ── */
//   const maxAllowedExtDate = (() => {
//     if (!selectedTask?.end_date) return "";
//     const base = new Date(selectedTask.end_date);
//     base.setDate(base.getDate() + (MAX_EXTENSION_DAYS - extensionDaysUsed));
//     return base.toISOString().split("T")[0];
//   })();

//   if (loading)
//     return (
//       <div className="flex flex-col justify-center items-center h-64 gap-3">
//         <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
//         <p className="text-slate-500 font-medium text-sm">Loading tasks...</p>
//       </div>
//     );

//   return (
//     <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-12">
//       <div className="max-w-5xl mx-auto">

//         {/* Header */}
//         <header className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
//           <div>
//             <div className="flex items-center gap-2 text-indigo-600 font-bold tracking-wider text-xs uppercase mb-2">
//               <LayoutDashboard size={15} />
//               My Tasks
//               {isLocked && (
//                 <span className="ml-2 text-emerald-600 flex items-center gap-1 font-black">
//                   <Lock size={11} /> Locked
//                 </span>
//               )}
//             </div>
//             <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
//               Task Tracker
//             </h1>
//           </div>

//           <div className="flex flex-col gap-1.5">
//             <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">
//               Select Task
//             </label>
//             <div className="relative">
//               <select
//                 className="w-full sm:w-72 bg-white border border-slate-200 py-2.5 px-4 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 outline-none transition-all appearance-none font-semibold text-slate-700 text-sm"
//                 value={selectedTask?.id || ""}
//                 onChange={(e) => {
//                   const task = tasks.find((t) => t.id.toString() === e.target.value.toString());
//                   setDailyProgress([]);
//                   setIsSavedAsComplete(false);
//                   setQuickExtSent(false);
//                   setExtensionDaysUsed(0);
//                   setApprovedCount(0);
//                   setExtensionsFetched(false);
//                   setSelectedTask(task);
//                 }}
//               >
//                 {tasks.map((t) => (
//                   <option key={t.id} value={t.id}>{t.title}</option>
//                 ))}
//               </select>
//               <ChevronRight size={16} className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
//             </div>
//           </div>
//         </header>

//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7">

//           {/* Left sidebar */}
//           <aside className="lg:col-span-4 space-y-5">

//             {/* Task info */}
//             <div className={`bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden ${isLocked ? "opacity-75" : ""}`}>
//               <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-3 flex items-center gap-1.5">
//                 <Target size={14} /> Task Info
//               </h2>
//               <h3 className="text-xl font-bold mb-2">{selectedTask?.title || "No tasks"}</h3>
//               <p className="text-slate-500 text-sm leading-relaxed mb-5 italic">
//                 "{selectedTask?.description || "No description."}"
//               </p>
//               <div className="space-y-3 pt-4 border-t border-slate-100">
//                 <div className="font-bold text-sm flex justify-between">
//                   <span className="text-slate-500">Duration:</span>
//                   <span className="text-indigo-600">{totalTaskDays} Day{totalTaskDays !== 1 ? "s" : ""}</span>
//                 </div>

//                 {/* Extension usage indicator */}
//                 {extensionsFetched && extensionDaysUsed > 0 && (
//                   <div className={`p-3 rounded-xl border ${hasPenalty ? "bg-red-50 border-red-200" : "bg-orange-50 border-orange-200"}`}>
//                     <p className={`text-[10px] uppercase font-black tracking-wider mb-1.5 ${hasPenalty ? "text-red-600" : "text-orange-600"}`}>
//                       {hasPenalty ? "⚠ Penalty Active" : "Extensions Used"}
//                     </p>
//                     <div className="flex gap-1.5">
//                       {[...Array(MAX_EXTENSION_DAYS)].map((_, i) => (
//                         <div
//                           key={i}
//                           className={`h-2 flex-1 rounded-full ${
//                             i < extensionDaysUsed
//                               ? hasPenalty && i >= MAX_EXTENSION_DAYS
//                                 ? "bg-red-600"
//                                 : "bg-orange-500"
//                               : "bg-slate-200"
//                           }`}
//                         />
//                       ))}
//                     </div>
//                     <p className={`text-[10px] font-bold mt-1 ${hasPenalty ? "text-red-500" : "text-orange-500"}`}>
//                       {extensionDaysUsed}/{MAX_EXTENSION_DAYS} days •{" "}
//                       {approvedCount}/{MAX_EXTENSION_REQUESTS} requests used
//                     </p>
//                   </div>
//                 )}

//                 <div
//                   className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all ${
//                     isLocked
//                       ? "bg-emerald-50 border-emerald-200 text-emerald-700"
//                       : daysLeft !== null && daysLeft < 0
//                       ? "bg-red-50 border-red-200 text-red-700"
//                       : daysLeft === 0
//                       ? "bg-orange-50 border-orange-200 text-orange-700"
//                       : daysLeft <= 2
//                       ? "bg-amber-50 border-amber-200 text-amber-700"
//                       : "bg-indigo-50 border-indigo-200 text-indigo-700"
//                   }`}
//                 >
//                   <div
//                     className={`w-11 h-11 rounded-xl flex items-center justify-center ${
//                       isLocked
//                         ? "bg-emerald-100"
//                         : daysLeft !== null && daysLeft < 0
//                         ? "bg-red-100"
//                         : daysLeft === 0
//                         ? "bg-orange-100"
//                         : daysLeft <= 2
//                         ? "bg-amber-100"
//                         : "bg-indigo-100"
//                     }`}
//                   >
//                     <Timer size={18} />
//                   </div>

//                   <div className="flex-1">
//                     <p className="text-[10px] uppercase font-black tracking-widest opacity-70">
//                       {isLocked
//                         ? "Task Status"
//                         : daysLeft !== null && daysLeft < 0
//                         ? "Deadline Missed"
//                         : daysLeft === 0
//                         ? "Final Day"
//                         : daysLeft <= 2
//                         ? "Deadline Alert"
//                         : "Project Timeline"}
//                     </p>
//                     <p className="font-extrabold text-sm mt-1">
//                       {isLocked
//                         ? "Task Completed Successfully ✅"
//                         : daysLeft === 0
//                         ? "Due Today — Submit ASAP"
//                         : daysLeft !== null && daysLeft < 0
//                         ? `${Math.abs(daysLeft)} day overdue`
//                         : `${daysLeft} day${daysLeft > 1 ? "s" : ""} remaining`}
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Progress card */}
//             <div className={`${isLocked ? "bg-emerald-600" : hasPenalty ? "bg-red-600" : "bg-indigo-600"} p-5 sm:p-6 rounded-2xl text-white shadow-xl relative overflow-hidden transition-colors duration-700`}>
//               <div className="absolute bottom-0 right-0 p-3 opacity-10">
//                 <CheckCircle2 size={100} />
//               </div>
//               <h3 className="font-semibold text-white/80 mb-1.5 text-sm">
//                 {isLocked ? (
//                   <span className="flex items-center gap-2">
//                     <CheckCircle2 size={15} />
//                     Task Complete
//                   </span>
//                 ) : hasPenalty ? (
//                   <span className="flex items-center gap-2">
//                     <AlertTriangle size={15} />
//                     Penalty Applied
//                   </span>
//                 ) : (
//                   <span className="flex items-center gap-2">
//                     <Target size={15} />
//                     Overall Progress
//                   </span>
//                 )}
//               </h3>
//               <div className="flex items-baseline gap-1 mb-5">
//                 <span className="text-5xl font-black">{overallProgress}</span>
//                 <span className="text-xl font-bold text-white/50">%</span>
//               </div>
//               <div className="h-2.5 bg-black/20 rounded-full overflow-hidden">
//                 <div className="h-full bg-white transition-all duration-1000 ease-out" style={{ width: `${overallProgress}%` }} />
//               </div>
//               {isLocked && (
//                 <p className="mt-3 text-[10px] uppercase font-black tracking-widest text-emerald-100 flex items-center gap-1.5">
//                   <Lock size={11} /> Progress locked
//                 </p>
//               )}
//               {hasPenalty && !isLocked && (
//                 <p className="mt-3 text-[10px] uppercase font-black tracking-widest text-red-100 flex items-center gap-1.5">
//                   <AlertTriangle size={11} className="text-red-200" />
//                   Compliance Warning
//                 </p>
//               )}
//             </div>

//             {/* Edit guide */}
//             {!isLocked && (
//               <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm space-y-2.5">
//                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
//                   <ShieldCheck size={11} className="text-indigo-500" /> How to Edit
//                 </p>
//                 <div className="space-y-2 text-xs font-semibold">
//                   <div className="flex items-center gap-2 text-violet-700">
//                     <Pencil size={12} />
//                     <span>Click the pencil icon to edit a day's progress</span>
//                   </div>
//                   <div className="flex items-center gap-2 text-slate-500">
//                     <Check size={12} className="text-emerald-500" />
//                     <span>Click Confirm to save the new value</span>
//                   </div>
//                   <div className="flex items-center gap-2 text-slate-400">
//                     <X size={12} className="text-red-400" />
//                     <span>Click Cancel to discard changes</span>
//                   </div>
//                 </div>
//                 {todayIndex === -1 && (
//                   <p className="text-[11px] text-red-500 font-bold mt-1">
//                     {hasPenalty ? (
//                       <span className="flex items-center gap-1">
//                         <AlertTriangle size={11} />
//                         Penalty Active
//                       </span>
//                     ) : (
//                       <span className="flex items-center gap-1">
//                         <CalendarClock size={11} />
//                         ⚠ Today is outside this task's timeline.
//                       </span>
//                     )}
//                   </p>
//                 )}
//               </div>
//             )}
//           </aside>

//           {/* Main content */}
//           <main className="lg:col-span-8">
//             <div className={`bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden ${
//               isLocked ? "ring-2 ring-emerald-400/20" : hasPenalty ? "ring-2 ring-red-400/20" : ""
//             }`}>

//               {/* Panel header */}
//               <div className="p-4 sm:p-5 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
//                 <div className="flex items-center gap-2 font-bold text-slate-700 text-sm">
//                   <Clock size={16} className="text-indigo-500" />
//                   Daily Progress Log
//                 </div>
//                 <div className="flex items-center gap-2">
//                   {/* Extension counter badge */}
//                   {extensionsFetched && !isLocked && (
//                     <div className={`flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-full ${
//                       extensionDaysUsed >= MAX_EXTENSION_DAYS
//                         ? "bg-red-100 text-red-600 border border-red-200"
//                         : extensionDaysUsed > 0
//                         ? "bg-orange-100 text-orange-600 border border-orange-200"
//                         : "bg-slate-100 text-slate-400 border border-slate-200"
//                     }`}>
//                       <CalendarClock size={10} />
//                       Ext: {extensionDaysUsed}/{MAX_EXTENSION_DAYS}
//                     </div>
//                   )}
//                   {!isLocked && daysLeft !== null && daysLeft <= 3 && daysLeft >= 0 && (
//                     <div className="flex items-center gap-1.5 text-[11px] font-black text-white bg-red-500 px-2.5 py-1 rounded-full">
//                       <AlertCircle size={11} /> Due Soon
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Penalty banner — shown when over the limit */}
//               {hasPenalty && !isLocked && (
//                 <PenaltyBanner
//                   extensionDaysUsed={extensionDaysUsed}
//                   daysOverLimit={daysOverLimit}
//                 />
//               )}

//               {/* Overdue banner — shown when overdue but within limit */}
//               {isOverdue && !hasPenalty && (
//                 <OverdueBanner
//                   onRequest={handleQuickExtension}
//                   loading={quickExtLoading}
//                   alreadyRequested={quickExtSent}
//                   canRequestMore={canRequestMore}
//                   extensionDaysUsed={extensionDaysUsed}
//                   approvedCount={approvedCount}
//                 />
//               )}

//               {/* Overdue + max limit reached */}
//               {isOverdue && !hasPenalty && !canRequestMore && extensionsFetched && (
//                 <ExtensionLimitBanner />
//               )}

//               <div className="p-4 sm:p-5 max-h-[500px] overflow-y-auto">
//                 {isProgressLoading ? (
//                   <div className="flex flex-col justify-center items-center py-16 gap-3">
//                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
//                     <p className="text-slate-400 text-sm font-medium">Loading daily logs...</p>
//                   </div>
//                 ) : isLocked ? (
//                   <CompletionBadge />
//                 ) : (
//                   <div className="space-y-3">
//                     {dailyProgress.length === 0 ? (
//                       <p className="text-center text-slate-400 py-10 font-medium text-sm">
//                         No schedule available for this task.
//                       </p>
//                     ) : (
//                       dailyProgress.map((item, index) => {
//                         const status       = getDayStatus(item.date);
//                         const isRowEditing = editingIndex === index;
//                         return (
//                           <div
//                             key={`${selectedTask?.id}-${index}`}
//                             className={`flex flex-col gap-3 p-4 rounded-xl border transition-all duration-200 ${
//                               isRowEditing
//                                 ? "border-violet-300 bg-violet-50/60 ring-2 ring-violet-200/50 shadow-sm"
//                                 : status === "today"
//                                 ? "border-indigo-200 bg-indigo-50/30 shadow-sm"
//                                 : status === "past"
//                                 ? "border-slate-100 bg-slate-50/50"
//                                 : "border-amber-100 bg-amber-50/20 opacity-70"
//                             }`}
//                           >
//                             <div className="flex items-center justify-between">
//                               <div className="flex items-center gap-3">
//                                 <div className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center font-black text-xs transition-all shrink-0 ${
//                                   item.progress === 100
//                                     ? "bg-green-500 text-white shadow-md"
//                                     : isRowEditing
//                                     ? "bg-violet-600 text-white"
//                                     : status === "today"
//                                     ? "bg-indigo-600 text-white"
//                                     : "bg-slate-100 text-slate-400"
//                                 }`}>
//                                   {item.day}
//                                 </div>
//                                 <div>
//                                   <div className="font-bold text-slate-800 text-sm flex items-center gap-2 flex-wrap">
//                                     {(() => {
//                                       const d = new Date(item.date);
//                                       return isNaN(d) ? item.date : d.toLocaleDateString("en-GB");
//                                     })()}
//                                     <DayBadge status={status} isEditing={isRowEditing} />
//                                   </div>
//                                   <div className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${
//                                     item.progress === 100 ? "text-green-600" : "text-slate-400"
//                                   }`}>
//                                     {isRowEditing
//                                       ? `Draft: ${editingValue}%`
//                                       : item.progress === 100
//                                       ? "Completed"
//                                       : `Progress: ${item.progress}%`}
//                                   </div>
//                                 </div>
//                               </div>

//                               {!isLocked && (
//                                 <div className="flex items-center gap-2 shrink-0">
//                                   {isRowEditing ? (
//                                     <>
//                                       <button
//                                         onClick={() => handleConfirmEdit(index)}
//                                         className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black bg-emerald-500 hover:bg-emerald-600 text-white transition-all"
//                                       >
//                                         <Check size={11} /> Save
//                                       </button>
//                                       <button
//                                         onClick={handleCancelEdit}
//                                         className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black bg-slate-200 hover:bg-slate-300 text-slate-600 transition-all"
//                                       >
//                                         <X size={11} /> Cancel
//                                       </button>
//                                     </>
//                                   ) : (
//                                     <button
//                                       onClick={() => handleStartEdit(index, item.progress)}
//                                       disabled={editingIndex !== -1}
//                                       title={editingIndex !== -1 ? "Finish editing the current row first" : "Edit progress"}
//                                       className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all ${
//                                         editingIndex !== -1
//                                           ? "bg-slate-100 text-slate-300 cursor-not-allowed"
//                                           : status === "today"
//                                           ? "bg-indigo-100 hover:bg-indigo-200 text-indigo-700 border border-indigo-200"
//                                           : "bg-slate-100 hover:bg-indigo-100 text-slate-500 hover:text-indigo-600 border border-slate-200"
//                                       }`}
//                                     >
//                                       <Pencil size={11} />
//                                     </button>
//                                   )}
//                                 </div>
//                               )}
//                             </div>

//                             {/* Progress selector when editing */}
//                             {isRowEditing && (
//                               <div className="flex p-1 rounded-xl bg-slate-100/70 overflow-x-auto gap-0.5">
//                                 {progressOptions.map((opt) => (
//                                   <button
//                                     key={opt}
//                                     onClick={() => setEditingValue(opt)}
//                                     className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
//                                       editingValue === opt
//                                         ? "bg-white text-violet-600 shadow-sm"
//                                         : "text-slate-400 hover:text-slate-600 hover:bg-white/50"
//                                     }`}
//                                   >
//                                     {opt}%
//                                   </button>
//                                 ))}
//                               </div>
//                             )}

//                             {/* Progress bar */}
//                             <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
//                               <div
//                                 className={`h-full rounded-full transition-all duration-500 ${
//                                   isRowEditing ? "bg-violet-400"
//                                   : item.progress === 100 ? "bg-emerald-400"
//                                   : status === "today" ? "bg-indigo-400"
//                                   : "bg-slate-300"
//                                 }`}
//                                 style={{ width: `${isRowEditing ? editingValue : item.progress}%` }}
//                               />
//                             </div>
//                           </div>
//                         );
//                       })
//                     )}
//                   </div>
//                 )}
//               </div>

//               {/* Footer buttons */}
//               <div className="p-4 sm:p-5 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
//                 <button
//                   disabled={isSubmitting || !selectedTask || isLocked || isProgressLoading}
//                   onClick={handleSave}
//                   className={`flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold transition-all ${
//                     isLocked
//                       ? "bg-emerald-100 text-emerald-700 cursor-not-allowed"
//                       : "bg-slate-900 hover:bg-black text-white disabled:opacity-50"
//                   }`}
//                 >
//                   {isLocked ? (
//                     <><Lock size={16} /> Task Completed</>
//                   ) : isSubmitting ? (
//                     "Saving..."
//                   ) : (
//                     <><Save size={16} /> Save Progress</>
//                   )}
//                 </button>

//                 {/* Request Extension button — disabled/blocked if limit reached */}
//                 {!isLocked && (
//                   <button
//                     onClick={() => {
//                       if (!canRequestMore && approvedCount >= MAX_EXTENSION_REQUESTS) {
//                         alert(`Maximum of ${MAX_EXTENSION_REQUESTS} extension requests allowed per task. No further requests can be submitted.`);
//                         return;
//                       }
//                       if (extensionDaysUsed >= MAX_EXTENSION_DAYS) {
//                         alert(`Maximum extension limit of ${MAX_EXTENSION_DAYS} days reached. A penalty has been applied.`);
//                         return;
//                       }
//                       setShowExtension(true);
//                     }}
//                     disabled={!selectedTask || isProgressLoading}
//                     className={`flex-1 flex items-center justify-center gap-2 border px-6 py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 ${
//                       !canRequestMore
//                         ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
//                         : "bg-white border-slate-200 hover:bg-slate-50 text-slate-600"
//                     }`}
//                   >
//                     {!canRequestMore ? (
//                       <><Ban size={16} className="text-slate-400" /> Ext. Limit Reached</>
//                     ) : (
//                       <><Calendar size={16} className="text-orange-500" /> Request Extension</>
//                     )}
//                   </button>
//                 )}
//               </div>
//             </div>
//           </main>
//         </div>

//         {/* Extension modal */}
//         {showExtension && (
//           <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 backdrop-blur-sm bg-slate-900/40">
//             <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
//               <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-indigo-50/30">
//                 <div className="flex items-center gap-2 font-bold text-indigo-900 text-sm">
//                   <AlertCircle size={16} /> Request Deadline Extension
//                 </div>
//                 <button
//                   onClick={() => setShowExtension(false)}
//                   className="p-2 hover:bg-white rounded-full transition-colors"
//                 >
//                   <X size={18} className="text-slate-400" />
//                 </button>
//               </div>

//               {/* Extension usage info inside modal */}
//               <div className="px-5 pt-4">
//                 <div className={`p-3 rounded-xl border flex items-center gap-3 ${
//                   extensionDaysUsed >= MAX_EXTENSION_DAYS - 1
//                     ? "bg-red-50 border-red-200"
//                     : "bg-amber-50 border-amber-200"
//                 }`}>
//                   <AlertTriangle size={15} className={extensionDaysUsed >= MAX_EXTENSION_DAYS - 1 ? "text-red-500" : "text-amber-500"} />
//                   <div>
//                     <p className={`text-xs font-black ${extensionDaysUsed >= MAX_EXTENSION_DAYS - 1 ? "text-red-700" : "text-amber-700"}`}>
//                       Extension Limit: {extensionDaysUsed}/{MAX_EXTENSION_DAYS} days used
//                       &nbsp;•&nbsp; {approvedCount}/{MAX_EXTENSION_REQUESTS} requests used
//                     </p>
//                     <p className={`text-[10px] mt-0.5 ${extensionDaysUsed >= MAX_EXTENSION_DAYS - 1 ? "text-red-500" : "text-amber-500"}`}>
//                       {remainingExtDays > 0
//                         ? `You can request up to ${remainingExtDays} more day${remainingExtDays > 1 ? "s" : ""}.`
//                         : "No further extension days available. Penalty will apply."}
//                     </p>
//                   </div>
//                 </div>
//               </div>

//               <div className="p-5 sm:p-6 space-y-5">
//                 <div className="space-y-2">
//                   <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
//                     Reason for Extension
//                   </label>
//                   <textarea
//                     placeholder="Explain why you need more time..."
//                     value={reason}
//                     onChange={(e) => setReason(e.target.value)}
//                     className="w-full border border-slate-200 bg-slate-50 p-4 rounded-xl focus:ring-2 focus:ring-indigo-400 outline-none transition-all min-h-[90px] text-sm text-slate-800 placeholder-slate-400"
//                   />
//                 </div>
//                 <div className="space-y-2">
//                   <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
//                     Requested New Deadline
//                     {maxAllowedExtDate && (
//                       <span className="normal-case text-orange-500 ml-2 font-semibold">
//                         (max: {maxAllowedExtDate})
//                       </span>
//                     )}
//                   </label>
//                   <input
//                     type="date"
//                     min={new Date().toISOString().split("T")[0]}
//                     max={maxAllowedExtDate || undefined}
//                     value={newDate}
//                     onChange={(e) => setNewDate(e.target.value)}
//                     className="w-full border border-slate-200 bg-slate-50 p-4 rounded-xl focus:ring-2 focus:ring-indigo-400 outline-none text-sm font-semibold text-slate-700"
//                   />
//                 </div>
//                 <button
//                   disabled={isSubmitting}
//                   onClick={handleExtensionSubmit}
//                   className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-xl font-bold transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
//                 >
//                   {isSubmitting ? "Submitting..." : <><SendHorizontal size={16} /> Send Request</>}
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Tltask;



import React, { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import {
  CheckCircle2, Clock, Save, Calendar, LayoutDashboard, Target,
  AlertCircle, X, SendHorizontal, Lock, Star, Trophy,
  ChevronRight, Plus, CalendarClock, ShieldCheck, Pencil, Check,
  AlertTriangle, Ban, FileText, Zap, ClipboardList, MessageSquare,
  CheckSquare, Users, Eye, ChevronDown, ChevronUp,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────
const parseDateToISO = (dateStr) => {
  if (!dateStr) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  if (dateStr.includes("T")) return dateStr.split("T")[0];
  const match = dateStr.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (match)
    return `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
  try {
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) return parsed.toISOString().split("T")[0];
  } catch (e) {}
  return dateStr;
};

const getTodayISO = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

const getDayStatus = (dateISO) => {
  const today = getTodayISO();
  if (dateISO < today) return "past";
  if (dateISO === today) return "today";
  return "future";
};

const formatDateDisplay = (dateStr) => {
  const d = new Date(dateStr);
  return isNaN(d) ? dateStr : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

// ─────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────
const MAX_EXTENSION_DAYS     = 4;
const MAX_EXTENSION_REQUESTS = 2;

// ─────────────────────────────────────────────────────────────
// DayBadge
// ─────────────────────────────────────────────────────────────
const DayBadge = ({ status, isEditing }) => {
  if (isEditing)
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 text-[9px] font-black uppercase tracking-wider border border-violet-200">
        <Pencil size={9} /> Editing
      </span>
    );
  if (status === "today")
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[9px] font-black uppercase tracking-wider border border-indigo-200">
        <CalendarClock size={9} /> Today
      </span>
    );
  if (status === "past")
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-400 text-[9px] font-black uppercase tracking-wider border border-slate-200">
        <Lock size={9} /> Logged
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-500 text-[9px] font-black uppercase tracking-wider border border-amber-200">
      <ShieldCheck size={9} /> Upcoming
    </span>
  );
};

// ─────────────────────────────────────────────────────────────
// ReportStatusBadge
// ─────────────────────────────────────────────────────────────
const ReportStatusBadge = ({ status }) => {
  if (!status || status === "not_submitted") return null;
  if (status === "pending")
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-600 text-[9px] font-black uppercase tracking-wider border border-amber-200">
        <Clock size={9} /> Pending
      </span>
    );
  if (status === "reviewed")
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[9px] font-black uppercase tracking-wider border border-emerald-200">
        <CheckSquare size={9} /> Reviewed
      </span>
    );
  return null;
};

// ─────────────────────────────────────────────────────────────
// CompletionBadge
// ─────────────────────────────────────────────────────────────
const CompletionBadge = () => (
  <div className="relative flex flex-col items-center justify-center py-8 gap-4 select-none">
    <div className="absolute w-32 h-32 rounded-full bg-emerald-400/20 animate-ping" />
    <div className="absolute w-24 h-24 rounded-full bg-emerald-400/30" />
    <div className="relative z-10 w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-emerald-500 flex items-center justify-center shadow-xl shadow-emerald-200">
      <Trophy size={34} className="text-white drop-shadow" />
    </div>
    <div className="flex gap-2 z-10">
      {[...Array(5)].map((_, i) => (
        <Star key={i} size={16} className="text-yellow-400 fill-yellow-400 drop-shadow" />
      ))}
    </div>
    <div className="z-10 text-center">
      <p className="text-lg font-black text-emerald-700 flex items-center justify-center gap-2">
        <CheckCircle2 size={18} className="text-emerald-600" /> Task Completed
      </p>
      <p className="text-xs text-emerald-500 font-semibold mt-1 flex items-center justify-center gap-1">
        <Lock size={10} /> Progress is locked
      </p>
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────
// PenaltyBanner / ExtensionLimitBanner / OverdueBanner
// ─────────────────────────────────────────────────────────────
const PenaltyBanner = ({ extensionDaysUsed, daysOverLimit }) => (
  <div className="mx-4 sm:mx-6 mb-4 mt-5 rounded-2xl border border-red-300 bg-red-50 p-4">
    <div className="flex items-start gap-3">
      <div className="w-9 h-9 rounded-xl bg-red-500 flex items-center justify-center shrink-0">
        <AlertTriangle size={18} className="text-white" />
      </div>
      <div>
        <p className="text-sm font-black text-red-700">Penalty Applied</p>
        <p className="text-xs text-red-600 mt-1 leading-relaxed">
          Used <strong>{extensionDaysUsed} of {MAX_EXTENSION_DAYS}</strong> allowed extension days.
          {daysOverLimit > 0 && <> Task is <strong>{daysOverLimit} day{daysOverLimit > 1 ? "s" : ""}</strong> past the max limit — penalty recorded.</>}
        </p>
        <div className="flex gap-1.5 mt-2">
          {[...Array(MAX_EXTENSION_DAYS)].map((_, i) => (
            <div key={i} className={`h-2 flex-1 rounded-full ${i < extensionDaysUsed ? "bg-red-500" : "bg-red-200"}`} />
          ))}
        </div>
      </div>
    </div>
  </div>
);

const ExtensionLimitBanner = () => (
  <div className="mx-4 sm:mx-6 mb-4 mt-5 rounded-2xl border border-orange-200 bg-orange-50 p-4 flex items-start gap-3">
    <div className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center shrink-0">
      <Ban size={16} className="text-white" />
    </div>
    <div>
      <p className="text-sm font-black text-orange-700">Maximum Extensions Reached</p>
      <p className="text-xs text-orange-600 mt-1">All <strong>{MAX_EXTENSION_DAYS} extension days</strong> used. Contact your manager directly.</p>
    </div>
  </div>
);

const OverdueBanner = ({ onRequest, loading, alreadyRequested, canRequestMore, extensionDaysUsed, approvedCount }) => {
  const reachedRequestLimit = approvedCount >= MAX_EXTENSION_REQUESTS;
  if (!canRequestMore) return <ExtensionLimitBanner />;
  return (
    <div className="mx-4 sm:mx-6 mb-4 mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-red-700">Deadline Passed</p>
          <p className="text-xs text-red-500 mt-0.5">
            Request a 1-day extension.{" "}
            <span className="font-bold">{MAX_EXTENSION_DAYS - extensionDaysUsed} day{MAX_EXTENSION_DAYS - extensionDaysUsed !== 1 ? "s" : ""} remaining.</span>
          </p>
          <div className="flex gap-1 mt-1.5">
            {[...Array(MAX_EXTENSION_DAYS)].map((_, i) => (
              <div key={i} className={`w-3 h-3 rounded-full border ${i < extensionDaysUsed ? "bg-red-500 border-red-500" : "bg-white border-red-300"}`} />
            ))}
          </div>
        </div>
      </div>
      <button
        onClick={onRequest}
        disabled={loading || alreadyRequested || reachedRequestLimit}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all shrink-0 w-full sm:w-auto justify-center ${
          alreadyRequested || reachedRequestLimit ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200" : "bg-red-600 hover:bg-red-700 text-white shadow-sm"
        }`}
      >
        <Plus size={14} />
        {alreadyRequested ? "Request Sent" : reachedRequestLimit ? "Limit Reached" : loading ? "Sending..." : "Request +1 Day"}
      </button>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// EmployeeReportsModal — TL reviews employee's daily reports
// ─────────────────────────────────────────────────────────────
const EmployeeReportsModal = ({ onClose, selectedTask, tlId }) => {
  const [reports, setReports]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [expandedId, setExpandedId]   = useState(null);
  const [comment, setComment]         = useState("");
  const [reviewingId, setReviewingId] = useState(null);
  const [submitting, setSubmitting]   = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
        const res = await axios.get(
          `http://localhost:5000/daily-reports/task/${cleanId}/all`
        );
        const data = Array.isArray(res.data) ? res.data : (res.data?.reports || []);
        // Sort: pending first, then by date desc
        data.sort((a, b) => {
          if (a.status === "pending" && b.status !== "pending") return -1;
          if (b.status === "pending" && a.status !== "pending") return 1;
          return new Date(b.report_date) - new Date(a.report_date);
        });
        setReports(data);
      } catch {
        setReports([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [selectedTask]);

  const handleMarkReviewed = async (reportId) => {
    try {
      setSubmitting(true);
      await axios.patch(`http://localhost:5000/daily-reports/${reportId}/review`, {
        tlId,
        comment: comment.trim(),
        status: "reviewed",
      });
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId ? { ...r, status: "reviewed", tl_comment: comment.trim() } : r
        )
      );
      setExpandedId(null);
      setComment("");
      setReviewingId(null);
    } catch {
      alert("Failed to mark as reviewed.");
    } finally {
      setSubmitting(false);
    }
  };

  const pendingReports   = reports.filter((r) => r.status === "pending");
  const reviewedReports  = reports.filter((r) => r.status === "reviewed");

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 backdrop-blur-sm bg-slate-900/50">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex justify-between items-start bg-gradient-to-r from-violet-50 to-indigo-50 shrink-0">
          <div>
            <div className="flex items-center gap-2 font-black text-violet-900 text-sm">
              <Users size={16} className="text-violet-600" /> Employee Reports
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 font-medium">{selectedTask?.title}</p>
          </div>
          <div className="flex items-center gap-2">
            {pendingReports.length > 0 && (
              <span className="flex items-center gap-1 text-[10px] font-black text-amber-600 bg-amber-100 border border-amber-200 px-2 py-1 rounded-full">
                <Clock size={9} /> {pendingReports.length} Pending
              </span>
            )}
            <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors">
              <X size={18} className="text-slate-400" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 p-5 space-y-3">
          {loading ? (
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600" />
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-12">
              <ClipboardList size={32} className="text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400 font-semibold text-sm">No employee reports submitted yet.</p>
            </div>
          ) : (
            reports.map((report) => {
              const isExpanded  = expandedId === report.id;
              const isReviewing = reviewingId === report.id;

              return (
                <div
                  key={report.id}
                  className={`rounded-xl border transition-all ${
                    report.status === "pending" ? "border-amber-200 bg-amber-50/30" : "border-slate-100 bg-slate-50/30"
                  }`}
                >
                  {/* Report row header */}
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : report.id)}
                    className="w-full flex items-center justify-between p-4 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        report.status === "pending" ? "bg-amber-100" : "bg-emerald-100"
                      }`}>
                        {report.status === "pending"
                          ? <Clock size={15} className="text-amber-500" />
                          : <CheckSquare size={15} className="text-emerald-600" />
                        }
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-800">
                          {report.emp_name || `Employee #${report.emp_id}`}
                          <span className="font-semibold text-slate-400 ml-2">·</span>
                          <span className="font-semibold text-slate-500 ml-1">{formatDateDisplay(report.report_date)}</span>
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <ReportStatusBadge status={report.status} />
                          {report.progress !== undefined && (
                            <span className="text-[9px] font-bold text-indigo-500">Progress: {report.progress}%</span>
                          )}
                        </div>
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp size={15} className="text-slate-400 shrink-0" /> : <ChevronDown size={15} className="text-slate-400 shrink-0" />}
                  </button>

                  {/* Expanded details */}
                  {isExpanded && (
                    <div className="px-4 pb-4 space-y-3 border-t border-slate-100 pt-3">
                      {/* Report text */}
                      <div className="p-3 rounded-xl bg-white border border-slate-100">
                        <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                          <FileText size={10} /> Daily Report
                        </p>
                        <p className="text-xs text-slate-700 font-medium leading-relaxed whitespace-pre-wrap">{report.report_text}</p>
                      </div>

                      {/* Work log / blocker if present */}
                      {report.work_log && (
                        <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100">
                          <p className="text-[10px] font-black uppercase tracking-wider text-indigo-500 mb-1 flex items-center gap-1">
                            <FileText size={10} /> Work Log
                          </p>
                          <p className="text-xs text-indigo-700 font-medium leading-relaxed">{report.work_log}</p>
                        </div>
                      )}
                      {report.blocker && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-100">
                          <p className="text-[10px] font-black uppercase tracking-wider text-red-500 mb-1 flex items-center gap-1">
                            <Zap size={10} /> Blocker
                          </p>
                          <p className="text-xs text-red-600 font-medium leading-relaxed">{report.blocker}</p>
                        </div>
                      )}

                      {/* Existing TL comment */}
                      {report.status === "reviewed" && report.tl_comment && (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                          <p className="text-[10px] font-black uppercase tracking-wider text-emerald-600 mb-1 flex items-center gap-1">
                            <MessageSquare size={10} /> Your Comment
                          </p>
                          <p className="text-xs text-emerald-700 font-medium">{report.tl_comment}</p>
                        </div>
                      )}

                      {/* Review action — only for pending */}
                      {report.status === "pending" && (
                        <div className="space-y-2">
                          {isReviewing ? (
                            <>
                              <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Add a comment for the employee (optional)..."
                                rows={3}
                                maxLength={1000}
                                className="w-full border border-slate-200 bg-white px-3 py-2 rounded-xl text-xs text-slate-700 placeholder-slate-300 focus:ring-2 focus:ring-violet-300 outline-none resize-none transition-all"
                              />
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleMarkReviewed(report.id)}
                                  disabled={submitting}
                                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white transition-all disabled:opacity-50"
                                >
                                  <CheckSquare size={12} />
                                  {submitting ? "Marking..." : "Mark as Reviewed"}
                                </button>
                                <button
                                  onClick={() => { setReviewingId(null); setComment(""); }}
                                  className="px-4 py-2.5 rounded-xl text-xs font-black bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all"
                                >
                                  Cancel
                                </button>
                              </div>
                            </>
                          ) : (
                            <button
                              onClick={() => { setReviewingId(report.id); setExpandedId(report.id); }}
                              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-black bg-violet-600 hover:bg-violet-700 text-white transition-all"
                            >
                              <Eye size={12} /> Review This Report
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// TL Submit Report Modal — TL submits own daily report → HR reviews
// ─────────────────────────────────────────────────────────────
const TLSubmitReportModal = ({ onClose, dailyProgress, selectedTask, tlId, existingReports, onSubmitSuccess }) => {
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [reportText, setReportText]     = useState("");
  const [teamSummary, setTeamSummary]   = useState("");
  const [submitting, setSubmitting]     = useState(false);
  const [error, setError]               = useState("");

  const eligibleDays = dailyProgress.filter((d) => getDayStatus(d.date) !== "future");

  useEffect(() => {
    const existing = existingReports?.find((r) => parseDateToISO(r.report_date) === selectedDate);
    setReportText(existing?.report_text || "");
    setTeamSummary(existing?.team_summary || "");
    setError("");
  }, [selectedDate, existingReports]);

  const existingForDate = existingReports?.find((r) => parseDateToISO(r.report_date) === selectedDate);
  const alreadyReviewed = existingForDate?.status === "reviewed";

  const handleSubmit = async () => {
    if (!reportText.trim()) { setError("Report text cannot be empty."); return; }
    if (reportText.trim().length < 20) { setError("Please write at least 20 characters."); return; }
    try {
      setSubmitting(true);
      const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
      await axios.post("http://localhost:5000/daily-reports/tl", {
        tlId,
        taskId: cleanId,
        reportDate: selectedDate,
        reportText: reportText.trim(),
        teamSummary: teamSummary.trim(),
        progress: dailyProgress.find((d) => d.date === selectedDate)?.progress || 0,
      });
      onSubmitSuccess();
      alert("TL report submitted to HR successfully!");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 backdrop-blur-sm bg-slate-900/50">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-teal-50 to-indigo-50">
          <div>
            <div className="flex items-center gap-2 font-black text-teal-900 text-sm">
              <ClipboardList size={16} className="text-teal-600" /> Submit TL Daily Report
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Your report will be reviewed by HR</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors">
            <X size={18} className="text-slate-400" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Date selector */}
          <div>
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2 block">Select Day to Report</label>
            <div className="grid grid-cols-1 gap-2 max-h-36 overflow-y-auto pr-1">
              {eligibleDays.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-4">No eligible days yet.</p>
              ) : (
                [...eligibleDays].reverse().map((day) => {
                  const report     = existingReports?.find((r) => parseDateToISO(r.report_date) === day.date);
                  const isSelected = selectedDate === day.date;
                  const status     = report?.status || "not_submitted";
                  return (
                    <button
                      key={day.date}
                      onClick={() => setSelectedDate(day.date)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition-all ${
                        isSelected ? "border-teal-300 bg-teal-50 ring-2 ring-teal-200/50" : "border-slate-100 hover:border-teal-200 hover:bg-teal-50/30"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black ${
                          isSelected ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-500"
                        }`}>
                          {day.day}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-700">{formatDateDisplay(day.date)}</p>
                          <p className="text-[10px] text-slate-400 font-semibold">Progress: {day.progress}%</p>
                        </div>
                      </div>
                      <ReportStatusBadge status={status} />
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* HR review comment if reviewed */}
          {alreadyReviewed && existingForDate?.hr_comment && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <p className="text-[10px] font-black uppercase tracking-wider text-emerald-600 mb-1 flex items-center gap-1">
                <MessageSquare size={10} /> HR's Comment
              </p>
              <p className="text-[11px] text-emerald-700 font-medium">{existingForDate.hr_comment}</p>
            </div>
          )}

          {/* TL report */}
          <div>
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5 block flex items-center gap-1">
              <FileText size={10} className="text-teal-500" /> Your Daily Report
              {alreadyReviewed && <span className="text-emerald-500 normal-case font-semibold ml-1">(Reviewed by HR)</span>}
            </label>
            <textarea
              value={reportText}
              onChange={(e) => { setReportText(e.target.value); setError(""); }}
              placeholder={`Describe your work and progress for ${formatDateDisplay(selectedDate)}...`}
              maxLength={3000}
              rows={4}
              disabled={alreadyReviewed}
              className={`w-full border px-4 py-3 rounded-xl text-sm text-slate-700 placeholder-slate-300 focus:ring-2 focus:ring-teal-300 outline-none resize-none transition-all ${
                alreadyReviewed ? "bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed" : "bg-white border-slate-200"
              }`}
            />
            <p className="text-right text-[9px] text-slate-300 mt-0.5">{reportText.length}/3000</p>
          </div>

          {/* Team summary */}
          <div>
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5 block flex items-center gap-1">
              <Users size={10} className="text-teal-500" /> Team Summary
              <span className="text-slate-400 normal-case font-semibold ml-1">(optional)</span>
            </label>
            <textarea
              value={teamSummary}
              onChange={(e) => setTeamSummary(e.target.value)}
              placeholder="Briefly summarise your team's overall progress today..."
              maxLength={1500}
              rows={2}
              disabled={alreadyReviewed}
              className={`w-full border px-4 py-3 rounded-xl text-sm text-slate-700 placeholder-slate-300 focus:ring-2 focus:ring-teal-300 outline-none resize-none transition-all ${
                alreadyReviewed ? "bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed" : "bg-white border-slate-200"
              }`}
            />
          </div>

          {error && <p className="text-[11px] text-red-500 font-bold flex items-center gap-1"><AlertCircle size={11} /> {error}</p>}

          <button
            disabled={submitting || alreadyReviewed || eligibleDays.length === 0}
            onClick={handleSubmit}
            className={`w-full py-3.5 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
              alreadyReviewed
                ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                : "bg-teal-600 hover:bg-teal-700 text-white shadow-sm disabled:opacity-50"
            }`}
          >
            {submitting ? "Submitting..." : alreadyReviewed ? <><CheckSquare size={16} /> Already Reviewed by HR</> : <><SendHorizontal size={16} /> Submit to HR</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────
const Tltask = () => {
  const empId = localStorage.getItem("empId");

  const [tasks, setTasks]                         = useState([]);
  const [selectedTask, setSelectedTask]           = useState(null);
  const [loading, setLoading]                     = useState(true);
  const [isProgressLoading, setIsProgressLoading] = useState(false);
  const [isSubmitting, setIsSubmitting]           = useState(false);
  const [dailyProgress, setDailyProgress]         = useState([]);
  const [isSavedAsComplete, setIsSavedAsComplete] = useState(false);

  const [editingIndex, setEditingIndex] = useState(-1);
  const [editingValue, setEditingValue] = useState(0);

  // Modal state
  const [showEmpReports, setShowEmpReports]     = useState(false);
  const [showTLReport, setShowTLReport]         = useState(false);
  const [tlExistingReports, setTlExistingReports] = useState([]);
  const [tlReportsFetched, setTlReportsFetched]   = useState(false);
  const [empPendingCount, setEmpPendingCount]     = useState(0);

  // Extension state
  const [showExtension, setShowExtension]         = useState(false);
  const [reason, setReason]                       = useState("");
  const [newDate, setNewDate]                     = useState("");
  const [quickExtLoading, setQuickExtLoading]     = useState(false);
  const [quickExtSent, setQuickExtSent]           = useState(false);
  const [extensionDaysUsed, setExtensionDaysUsed] = useState(0);
  const [approvedCount, setApprovedCount]         = useState(0);
  const [extensionsFetched, setExtensionsFetched] = useState(false);

  const progressOptions = [0, 25, 50, 75, 100];
  const hasAutoOpened   = useRef({});

  const overallProgress =
    dailyProgress.length > 0
      ? Math.round(dailyProgress.reduce((a, b) => a + (Number(b.progress) || 0), 0) / dailyProgress.length)
      : 0;

  const isCompleted = overallProgress === 100;
  const isLocked    =
    dailyProgress.length > 0 &&
    isCompleted &&
    (selectedTask?.status === "Completed" || isSavedAsComplete);

  const remainingExtDays = MAX_EXTENSION_DAYS - extensionDaysUsed;
  const canRequestMore   = remainingExtDays > 0 && approvedCount < MAX_EXTENSION_REQUESTS;
  const daysOverLimit    = extensionDaysUsed > MAX_EXTENSION_DAYS ? extensionDaysUsed - MAX_EXTENSION_DAYS : 0;
  const hasPenalty       = daysOverLimit > 0;

  const getDaysRemaining = (endDate) => {
    if (!endDate) return null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const end   = new Date(endDate); end.setHours(0, 0, 0, 0);
    return Math.ceil((end - today) / (1000 * 60 * 60 * 24));
  };

  const daysLeft  = getDaysRemaining(selectedTask?.end_date);
  const isOverdue = daysLeft !== null && daysLeft < 0 && !isCompleted;

  // Today unsubmitted TL report check
  const todayISO = getTodayISO();
  const todayProgress = dailyProgress.find((d) => d.date === todayISO);
  const todayTLReport = tlExistingReports?.find((r) => parseDateToISO(r.report_date) === todayISO);
  const hasUnsubmittedTLToday = todayProgress && todayProgress.progress > 0 && !todayTLReport;

  // ── Fetch TL's own reports ───────────────────────────────
  const fetchTLReports = useCallback(async () => {
    if (!selectedTask) return;
    try {
      const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
      const res = await axios.get(
        `http://localhost:5000/daily-reports/tl/task/${cleanId}/employee/${empId}`
      );
      setTlExistingReports(Array.isArray(res.data) ? res.data : (res.data?.reports || []));
    } catch {
      setTlExistingReports([]);
    } finally {
      setTlReportsFetched(true);
    }
  }, [selectedTask, empId]);

  // ── Fetch employee pending count ─────────────────────────
  const fetchEmpPendingCount = useCallback(async () => {
    if (!selectedTask) return;
    try {
      const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
      const res = await axios.get(`http://localhost:5000/daily-reports/task/${cleanId}/all`);
      const data = Array.isArray(res.data) ? res.data : (res.data?.reports || []);
      setEmpPendingCount(data.filter((r) => r.status === "pending").length);
    } catch {
      setEmpPendingCount(0);
    }
  }, [selectedTask]);

  // ── Fetch extension info ─────────────────────────────────
  const fetchExtensionInfo = useCallback(async () => {
    if (!selectedTask) return;
    setExtensionsFetched(false);
    try {
      const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
      const res = await axios.get(
        `http://localhost:5000/extension-requests/task/${cleanId}/employee/${empId}`
      );
      const requests = Array.isArray(res.data) ? res.data : (res.data?.requests || []);
      const approved = requests.filter((r) => r.status?.toLowerCase() === "approved");
      setApprovedCount(approved.length);
      setExtensionDaysUsed(approved.length);
      if (requests.some((r) => r.status?.toLowerCase() === "pending")) setQuickExtSent(true);
    } catch {
      setApprovedCount(0); setExtensionDaysUsed(0);
    } finally {
      setExtensionsFetched(true);
    }
  }, [selectedTask, empId]);

  const generateDailyProgressSkeleton = useCallback((startDate, endDate) => {
    if (!endDate) return [];
    const start = startDate ? new Date(startDate) : new Date();
    const end = new Date(endDate);
    const days = []; let current = new Date(start); let count = 0;
    while (current <= end && count < 60) {
      const local = new Date(current);
      const dow = local.getDay();
      const isThirdSat = dow === 6 && Math.ceil(local.getDate() / 7) === 3;
      if (dow !== 0 && !isThirdSat) {
        days.push({
          day: local.toLocaleDateString("en-US", { weekday: "short" }),
          date: `${local.getFullYear()}-${String(local.getMonth() + 1).padStart(2, "0")}-${String(local.getDate()).padStart(2, "0")}`,
          progress: 0,
        });
      }
      current.setDate(current.getDate() + 1); count++;
    }
    return days;
  }, []);

  const mergeProgressWithSaved = (skeleton, saved) => {
    if (!saved || !Array.isArray(saved)) return skeleton;
    return skeleton.map((day) => {
      const cleanDate = parseDateToISO(day.date);
      const found = saved.find((s) => parseDateToISO(s.date) === cleanDate);
      return found ? { ...day, progress: Number(found.progress) || 0 } : day;
    });
  };

  const fetchProgress = useCallback(async () => {
    if (!selectedTask) return;
    setDailyProgress([]); setIsSavedAsComplete(false); setQuickExtSent(false); setIsProgressLoading(true);
    const skeleton = generateDailyProgressSkeleton(selectedTask.start_date, selectedTask.end_date);
    try {
      const res = await axios.get(
        `http://localhost:5000/tasks/daily-progress/task/${selectedTask.id}/${empId}`
      );
      if (res.data && res.data.dailyProgress) {
        let saved = res.data.dailyProgress;
        if (typeof saved === "string") saved = JSON.parse(saved);
        const rehydrated = saved.map((entry) => {
          const isoDate = parseDateToISO(entry.date);
          const parsed  = new Date(isoDate);
          return {
            day:      isNaN(parsed) ? "—" : parsed.toLocaleDateString("en-US", { weekday: "short" }),
            date:     isoDate,
            progress: Number(entry.progress) || 0,
          };
        });
        setDailyProgress(mergeProgressWithSaved(skeleton, rehydrated));
        setIsSavedAsComplete(res.data.isLocked || selectedTask.status === "Completed");
      } else {
        setDailyProgress(skeleton); setIsSavedAsComplete(false);
      }
    } catch (err) {
      console.error("Progress fetch error:", err.message);
      setDailyProgress(skeleton); setIsSavedAsComplete(false);
    } finally {
      setIsProgressLoading(false);
    }
  }, [selectedTask, empId, generateDailyProgressSkeleton]);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:5000/tasks/tl-only/${empId}`);
        setTasks(res.data);
        if (res.data.length > 0) setSelectedTask(res.data[0]);
      } catch (err) { console.error("Task fetch error:", err.message); }
      finally { setLoading(false); }
    };
    if (empId) fetchTasks();
  }, [empId]);

  useEffect(() => { fetchProgress(); },         [fetchProgress]);
  useEffect(() => { fetchExtensionInfo(); },    [fetchExtensionInfo]);
  useEffect(() => { fetchTLReports(); },        [fetchTLReports]);
  useEffect(() => { fetchEmpPendingCount(); },  [fetchEmpPendingCount]);
  useEffect(() => { setEditingIndex(-1); setEditingValue(0); }, [selectedTask?.id]);

  useEffect(() => {
    if (selectedTask && isOverdue && !isCompleted && selectedTask.status !== "Completed"
      && !isLocked && !hasAutoOpened.current[selectedTask.id]) {
      setShowExtension(true);
      hasAutoOpened.current[selectedTask.id] = true;
    }
  }, [selectedTask, isOverdue, isCompleted, isLocked]);

  const handleStartEdit = (index, currentProgress) => {
    if (isLocked) return;
    setEditingIndex(index); setEditingValue(currentProgress);
  };
  const handleCancelEdit = () => { setEditingIndex(-1); setEditingValue(0); };
  const handleConfirmEdit = (index) => {
    setDailyProgress((prev) =>
      prev.map((item, idx) => idx === index ? { ...item, progress: editingValue } : item)
    );
    setEditingIndex(-1); setEditingValue(0);
  };

  const handleSave = async () => {
    if (!selectedTask || isLocked) return;
    if (isNaN(overallProgress)) { alert("Progress value is invalid."); return; }
    try {
      setIsSubmitting(true);
      const res = await axios.post("http://localhost:5000/tasks/update-daily", {
        empId, taskId: selectedTask.id, subTaskId: null, dailyProgress, overallProgress,
      });
      if (res.data.success) {
        window.dispatchEvent(new Event("taskUpdated"));
        await refreshTasks();
        setTimeout(() => window.dispatchEvent(new Event("taskUpdated")), 300);
        if (overallProgress === 100) { setIsSavedAsComplete(true); alert("Progress saved and locked! 🏆"); }
        else { alert("Progress saved!"); }
      }
    } catch (err) { console.error(err); alert("Error saving progress. Please try again."); }
    finally { setIsSubmitting(false); }
  };

  const refreshTasks = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/tasks/tl-only/${empId}`);
      setTasks(res.data);
      const updated = res.data.find((t) => t.id.toString() === selectedTask?.id?.toString());
      if (updated) {
        setSelectedTask((prev) => {
          if (prev?.status === updated.status && prev?.end_date === updated.end_date && prev?.title === updated.title) return prev;
          return updated;
        });
      }
    } catch (err) { console.error("Refresh error:", err.message); }
  };

  const handleQuickExtension = async () => {
    if (!selectedTask) return;
    if (approvedCount >= MAX_EXTENSION_REQUESTS) { alert(`Max ${MAX_EXTENSION_REQUESTS} requests reached.`); return; }
    if (extensionDaysUsed >= MAX_EXTENSION_DAYS) { alert(`Max ${MAX_EXTENSION_DAYS} days reached. Penalty applied.`); return; }
    const tomorrow = new Date(selectedTask.end_date || new Date());
    tomorrow.setDate(tomorrow.getDate() + 1);
    const newDeadline = tomorrow.toISOString().split("T")[0];
    const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
    try {
      setQuickExtLoading(true);
      await axios.post("http://localhost:5000/extension-requests", {
        taskId: cleanId, empId,
        reason: "Requesting a 1-day extension as the deadline has passed.",
        requestedEndDate: newDeadline,
        extensionDayNumber: approvedCount + 1,
      });
      setQuickExtSent(true);
      window.dispatchEvent(new Event("extensionRequested"));
      alert("Extension request sent!");
      await fetchExtensionInfo();
    } catch { alert("Failed to send extension request."); }
    finally { setQuickExtLoading(false); }
  };

  const handleExtensionSubmit = async () => {
    if (!reason || !newDate) return alert("Please fill in all fields.");
    if (approvedCount >= MAX_EXTENSION_REQUESTS) { alert(`Max ${MAX_EXTENSION_REQUESTS} requests reached.`); setShowExtension(false); return; }
    const daysReq = Math.ceil((new Date(newDate) - new Date(selectedTask.end_date)) / (1000 * 60 * 60 * 24));
    if (extensionDaysUsed + daysReq > MAX_EXTENSION_DAYS) {
      const allowed = MAX_EXTENSION_DAYS - extensionDaysUsed;
      if (allowed <= 0) { alert(`Max ${MAX_EXTENSION_DAYS} days reached.`); setShowExtension(false); return; }
      if (!window.confirm(`Only ${allowed} day(s) remain. Exceeding will apply a penalty. Continue?`)) return;
    }
    try {
      setIsSubmitting(true);
      await axios.post("http://localhost:5000/extension-requests", {
        taskId: selectedTask.id, empId, reason, requestedEndDate: newDate,
        extensionDayNumber: approvedCount + 1,
        penaltyApplied: extensionDaysUsed + daysReq > MAX_EXTENSION_DAYS,
      });
      window.dispatchEvent(new Event("extensionRequested"));
      alert("Extension request submitted!");
      setShowExtension(false); setReason(""); setNewDate("");
      await fetchExtensionInfo();
    } catch { alert("Failed to send request."); }
    finally { setIsSubmitting(false); }
  };

  const getTaskDuration = (startDate, endDate) => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate); start.setHours(0, 0, 0, 0);
    const end   = new Date(endDate);   end.setHours(0, 0, 0, 0);
    let count = 0; let current = new Date(start);
    while (current <= end) {
      const dow = current.getDay();
      if (dow !== 0 && !(dow === 6 && Math.ceil(current.getDate() / 7) === 3)) count++;
      current.setDate(current.getDate() + 1);
    }
    return count;
  };

  const totalTaskDays = getTaskDuration(selectedTask?.start_date, selectedTask?.end_date);
  const maxAllowedExtDate = (() => {
    if (!selectedTask?.end_date) return "";
    const base = new Date(selectedTask.end_date);
    base.setDate(base.getDate() + remainingExtDays);
    return base.toISOString().split("T")[0];
  })();

  const tlPendingCount  = tlExistingReports?.filter((r) => r.status === "pending").length  || 0;
  const tlReviewedCount = tlExistingReports?.filter((r) => r.status === "reviewed").length || 0;

  if (loading)
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-3">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
        <p className="text-slate-500 font-medium text-sm">Loading tasks...</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-12">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 font-bold tracking-wider text-xs uppercase mb-2">
              <LayoutDashboard size={15} /> My Tasks
              {isLocked && <span className="ml-2 text-emerald-600 flex items-center gap-1 font-black"><Lock size={11} /> Locked</span>}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Task Tracker</h1>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Select Task</label>
            <div className="relative">
              <select
                className="w-full sm:w-72 bg-white border border-slate-200 py-2.5 px-4 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 outline-none transition-all appearance-none font-semibold text-slate-700 text-sm"
                value={selectedTask?.id || ""}
                onChange={(e) => {
                  const task = tasks.find((t) => t.id.toString() === e.target.value.toString());
                  setDailyProgress([]); setIsSavedAsComplete(false); setQuickExtSent(false);
                  setExtensionDaysUsed(0); setApprovedCount(0); setExtensionsFetched(false);
                  setTlExistingReports([]); setTlReportsFetched(false); setEmpPendingCount(0);
                  setSelectedTask(task);
                }}
              >
                {tasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
              </select>
              <ChevronRight size={16} className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7">

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            <div className={`bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-100 ${isLocked ? "opacity-75" : ""}`}>
              <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                <Target size={14} /> Task Info
              </h2>
              <h3 className="text-xl font-bold mb-2">{selectedTask?.title || "No tasks"}</h3>
              <p className="text-slate-500 text-sm leading-relaxed mb-5 italic">"{selectedTask?.description || "No description."}"</p>
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="font-bold text-sm flex justify-between">
                  <span className="text-slate-500">Duration:</span>
                  <span className="text-indigo-600">{totalTaskDays} Day{totalTaskDays !== 1 ? "s" : ""}</span>
                </div>

                {/* TL report summary */}
                {tlReportsFetched && tlExistingReports.length > 0 && (
                  <div className="p-3 rounded-xl border bg-teal-50 border-teal-100">
                    <p className="text-[10px] uppercase font-black tracking-wider text-teal-600 mb-1.5 flex items-center gap-1">
                      <ClipboardList size={10} /> Your TL Reports
                    </p>
                    <div className="flex gap-2">
                      <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-full">
                        <Clock size={9} /> {tlPendingCount} Pending HR
                      </span>
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full">
                        <CheckSquare size={9} /> {tlReviewedCount} Reviewed
                      </span>
                    </div>
                  </div>
                )}

                {/* Employee reports summary */}
                {empPendingCount > 0 && (
                  <div className="p-3 rounded-xl border bg-violet-50 border-violet-100">
                    <p className="text-[10px] uppercase font-black tracking-wider text-violet-600 mb-1 flex items-center gap-1">
                      <Users size={10} /> Employee Reports
                    </p>
                    <p className="text-[10px] font-bold text-amber-600 flex items-center gap-1">
                      <Clock size={9} /> {empPendingCount} report{empPendingCount !== 1 ? "s" : ""} awaiting your review
                    </p>
                  </div>
                )}

                {extensionsFetched && extensionDaysUsed > 0 && (
                  <div className={`p-3 rounded-xl border ${hasPenalty ? "bg-red-50 border-red-200" : "bg-orange-50 border-orange-200"}`}>
                    <p className={`text-[10px] uppercase font-black tracking-wider mb-1.5 ${hasPenalty ? "text-red-600" : "text-orange-600"}`}>
                      {hasPenalty ? "⚠ Penalty Active" : "Extensions Used"}
                    </p>
                    <div className="flex gap-1.5">
                      {[...Array(MAX_EXTENSION_DAYS)].map((_, i) => (
                        <div key={i} className={`h-2 flex-1 rounded-full ${i < extensionDaysUsed ? "bg-orange-500" : "bg-slate-200"}`} />
                      ))}
                    </div>
                    <p className={`text-[10px] font-bold mt-1 ${hasPenalty ? "text-red-500" : "text-orange-500"}`}>
                      {extensionDaysUsed}/{MAX_EXTENSION_DAYS} days • {approvedCount}/{MAX_EXTENSION_REQUESTS} requests
                    </p>
                  </div>
                )}

                <div className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all ${
                  isLocked ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : daysLeft !== null && daysLeft < 0 ? "bg-red-50 border-red-200 text-red-700"
                    : daysLeft === 0 ? "bg-orange-50 border-orange-200 text-orange-700"
                    : daysLeft <= 2 ? "bg-amber-50 border-amber-200 text-amber-700"
                    : "bg-indigo-50 border-indigo-200 text-indigo-700"
                }`}>
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                    isLocked ? "bg-emerald-100" : daysLeft !== null && daysLeft < 0 ? "bg-red-100"
                      : daysLeft === 0 ? "bg-orange-100" : daysLeft <= 2 ? "bg-amber-100" : "bg-indigo-100"
                  }`}>
                    <Clock size={18} />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] uppercase font-black tracking-widest opacity-70">
                      {isLocked ? "Task Status" : daysLeft !== null && daysLeft < 0 ? "Deadline Missed"
                        : daysLeft === 0 ? "Final Day" : daysLeft <= 2 ? "Deadline Alert" : "Project Timeline"}
                    </p>
                    <p className="font-extrabold text-sm mt-1">
                      {isLocked ? "Completed ✅"
                        : daysLeft === 0 ? "Due Today — Submit ASAP"
                        : daysLeft !== null && daysLeft < 0 ? `${Math.abs(daysLeft)} day overdue`
                        : `${daysLeft} day${daysLeft > 1 ? "s" : ""} remaining`}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress card */}
            <div className={`${isLocked ? "bg-emerald-600" : hasPenalty ? "bg-red-600" : "bg-indigo-600"} p-5 sm:p-6 rounded-2xl text-white shadow-xl relative overflow-hidden transition-colors duration-700`}>
              <div className="absolute bottom-0 right-0 p-3 opacity-10"><CheckCircle2 size={100} /></div>
              <h3 className="font-semibold text-white/80 mb-1.5 text-sm">
                {isLocked ? <span className="flex items-center gap-2"><CheckCircle2 size={15} /> Task Complete</span>
                  : hasPenalty ? <span className="flex items-center gap-2"><AlertTriangle size={15} /> Penalty Applied</span>
                  : <span className="flex items-center gap-2"><Target size={15} /> Overall Progress</span>}
              </h3>
              <div className="flex items-baseline gap-1 mb-5">
                <span className="text-5xl font-black">{overallProgress}</span>
                <span className="text-xl font-bold text-white/50">%</span>
              </div>
              <div className="h-2.5 bg-black/20 rounded-full overflow-hidden">
                <div className="h-full bg-white transition-all duration-1000 ease-out" style={{ width: `${overallProgress}%` }} />
              </div>
              {isLocked && <p className="mt-3 text-[10px] uppercase font-black tracking-widest text-emerald-100 flex items-center gap-1.5"><Lock size={11} /> Progress locked</p>}
              {hasPenalty && !isLocked && <p className="mt-3 text-[10px] uppercase font-black tracking-widest text-red-100 flex items-center gap-1.5"><AlertTriangle size={11} /> Compliance Warning</p>}
            </div>

            {!isLocked && (
              <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm space-y-2.5">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                  <ShieldCheck size={11} className="text-indigo-500" /> How to Edit
                </p>
                <div className="space-y-2 text-xs font-semibold">
                  <div className="flex items-center gap-2 text-violet-700"><Pencil size={12} /><span>Click pencil to edit a day's progress</span></div>
                  <div className="flex items-center gap-2 text-slate-500"><Check size={12} className="text-emerald-500" /><span>Confirm to save the new value</span></div>
                  <div className="flex items-center gap-2 text-slate-400"><X size={12} className="text-red-400" /><span>Cancel to discard changes</span></div>
                </div>
              </div>
            )}
          </aside>

          {/* Main content */}
          <main className="lg:col-span-8">
            <div className={`bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden ${
              isLocked ? "ring-2 ring-emerald-400/20" : hasPenalty ? "ring-2 ring-red-400/20" : ""
            }`}>

              {/* Panel header */}
              <div className="p-4 sm:p-5 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                <div className="flex items-center gap-2 font-bold text-slate-700 text-sm">
                  <Clock size={16} className="text-indigo-500" /> Daily Progress Log
                </div>
                <div className="flex items-center gap-2">
                  {extensionsFetched && !isLocked && (
                    <div className={`flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-full ${
                      extensionDaysUsed >= MAX_EXTENSION_DAYS ? "bg-red-100 text-red-600 border border-red-200"
                        : extensionDaysUsed > 0 ? "bg-orange-100 text-orange-600 border border-orange-200"
                        : "bg-slate-100 text-slate-400 border border-slate-200"
                    }`}>
                      <CalendarClock size={10} /> Ext: {extensionDaysUsed}/{MAX_EXTENSION_DAYS}
                    </div>
                  )}
                  {!isLocked && daysLeft !== null && daysLeft <= 3 && daysLeft >= 0 && (
                    <div className="flex items-center gap-1.5 text-[11px] font-black text-white bg-red-500 px-2.5 py-1 rounded-full">
                      <AlertCircle size={11} /> Due Soon
                    </div>
                  )}
                </div>
              </div>

              {/* TL unsubmitted report nudge */}
              {hasUnsubmittedTLToday && !isLocked && (
                <div className="mx-4 sm:mx-6 mt-4 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ClipboardList size={15} className="text-teal-500 shrink-0" />
                    <p className="text-xs font-bold text-teal-700">
                      You have logged progress today — submit your TL report for HR review.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowTLReport(true)}
                    className="shrink-0 text-[11px] font-black text-white bg-teal-600 hover:bg-teal-700 px-3 py-1.5 rounded-lg transition-all"
                  >
                    Submit Now
                  </button>
                </div>
              )}

              {/* Employee reports nudge */}
              {empPendingCount > 0 && !isLocked && (
                <div className="mx-4 sm:mx-6 mt-4 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Users size={15} className="text-violet-500 shrink-0" />
                    <p className="text-xs font-bold text-violet-700">
                      {empPendingCount} employee report{empPendingCount !== 1 ? "s" : ""} waiting for your review.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowEmpReports(true)}
                    className="shrink-0 text-[11px] font-black text-white bg-violet-600 hover:bg-violet-700 px-3 py-1.5 rounded-lg transition-all"
                  >
                    Review Now
                  </button>
                </div>
              )}

              {hasPenalty && !isLocked && <PenaltyBanner extensionDaysUsed={extensionDaysUsed} daysOverLimit={daysOverLimit} />}
              {isOverdue && !hasPenalty && (
                <OverdueBanner
                  onRequest={handleQuickExtension}
                  loading={quickExtLoading}
                  alreadyRequested={quickExtSent}
                  canRequestMore={canRequestMore}
                  extensionDaysUsed={extensionDaysUsed}
                  approvedCount={approvedCount}
                />
              )}
              {isOverdue && !hasPenalty && !canRequestMore && extensionsFetched && <ExtensionLimitBanner />}

              <div className="p-4 sm:p-5 max-h-[500px] overflow-y-auto">
                {isProgressLoading ? (
                  <div className="flex flex-col justify-center items-center py-16 gap-3">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
                    <p className="text-slate-400 text-sm font-medium">Loading daily logs...</p>
                  </div>
                ) : isLocked ? (
                  <CompletionBadge />
                ) : (
                  <div className="space-y-3">
                    {dailyProgress.length === 0 ? (
                      <p className="text-center text-slate-400 py-10 font-medium text-sm">No schedule available for this task.</p>
                    ) : (
                      dailyProgress.map((item, index) => {
                        const status       = getDayStatus(item.date);
                        const isRowEditing = editingIndex === index;
                        return (
                          <div
                            key={`${selectedTask?.id}-${index}`}
                            className={`flex flex-col gap-3 p-4 rounded-xl border transition-all duration-200 ${
                              isRowEditing ? "border-violet-300 bg-violet-50/60 ring-2 ring-violet-200/50 shadow-sm"
                                : status === "today" ? "border-indigo-200 bg-indigo-50/30 shadow-sm"
                                : status === "past"  ? "border-slate-100 bg-slate-50/50"
                                : "border-amber-100 bg-amber-50/20 opacity-70"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center font-black text-xs shrink-0 ${
                                  item.progress === 100 ? "bg-green-500 text-white shadow-md"
                                    : isRowEditing ? "bg-violet-600 text-white"
                                    : status === "today" ? "bg-indigo-600 text-white"
                                    : "bg-slate-100 text-slate-400"
                                }`}>
                                  {item.day}
                                </div>
                                <div>
                                  <div className="font-bold text-slate-800 text-sm flex items-center gap-2 flex-wrap">
                                    {formatDateDisplay(item.date)}
                                    <DayBadge status={status} isEditing={isRowEditing} />
                                  </div>
                                  <div className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${item.progress === 100 ? "text-green-600" : "text-slate-400"}`}>
                                    {isRowEditing ? `Draft: ${editingValue}%` : item.progress === 100 ? "Completed" : `Progress: ${item.progress}%`}
                                  </div>
                                </div>
                              </div>
                              {!isLocked && (
                                <div className="flex items-center gap-2 shrink-0">
                                  {isRowEditing ? (
                                    <>
                                      <button onClick={() => handleConfirmEdit(index)} className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black bg-emerald-500 hover:bg-emerald-600 text-white transition-all">
                                        <Check size={11} /> Save
                                      </button>
                                      <button onClick={handleCancelEdit} className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black bg-slate-200 hover:bg-slate-300 text-slate-600 transition-all">
                                        <X size={11} /> Cancel
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      onClick={() => handleStartEdit(index, item.progress)}
                                      disabled={editingIndex !== -1}
                                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all ${
                                        editingIndex !== -1 ? "bg-slate-100 text-slate-300 cursor-not-allowed"
                                          : status === "today" ? "bg-indigo-100 hover:bg-indigo-200 text-indigo-700 border border-indigo-200"
                                          : "bg-slate-100 hover:bg-indigo-100 text-slate-500 hover:text-indigo-600 border border-slate-200"
                                      }`}
                                    >
                                      <Pencil size={11} />
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>

                            {isRowEditing && (
                              <div className="flex p-1 rounded-xl bg-slate-100/70 overflow-x-auto gap-0.5">
                                {progressOptions.map((opt) => (
                                  <button
                                    key={opt}
                                    onClick={() => setEditingValue(opt)}
                                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                                      editingValue === opt ? "bg-white text-violet-600 shadow-sm" : "text-slate-400 hover:text-slate-600 hover:bg-white/50"
                                    }`}
                                  >
                                    {opt}%
                                  </button>
                                ))}
                              </div>
                            )}

                            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  isRowEditing ? "bg-violet-400"
                                    : item.progress === 100 ? "bg-emerald-400"
                                    : status === "today" ? "bg-indigo-400"
                                    : "bg-slate-300"
                                }`}
                                style={{ width: `${isRowEditing ? editingValue : item.progress}%` }}
                              />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              {/* Footer buttons */}
              <div className="p-4 sm:p-5 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row gap-3 flex-wrap">
                {/* Save Progress */}
                <button
                  disabled={isSubmitting || !selectedTask || isLocked || isProgressLoading}
                  onClick={handleSave}
                  className={`flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold transition-all ${
                    isLocked ? "bg-emerald-100 text-emerald-700 cursor-not-allowed" : "bg-slate-900 hover:bg-black text-white disabled:opacity-50"
                  }`}
                >
                  {isLocked ? <><Lock size={16} /> Task Completed</> : isSubmitting ? "Saving..." : <><Save size={16} /> Save Progress</>}
                </button>

                {/* Submit TL Report */}
                {!isLocked && (
                  <button
                    onClick={() => setShowTLReport(true)}
                    disabled={!selectedTask || isProgressLoading || dailyProgress.length === 0}
                    className="flex-1 relative flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-5 py-3.5 rounded-xl font-bold transition-all disabled:opacity-50"
                  >
                    <ClipboardList size={16} />
                    My Report
                    {hasUnsubmittedTLToday && (
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 border-2 border-white" />
                    )}
                  </button>
                )}

                {/* View Employee Reports */}
                {!isLocked && (
                  <button
                    onClick={() => setShowEmpReports(true)}
                    disabled={!selectedTask || isProgressLoading}
                    className="flex-1 relative flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-5 py-3.5 rounded-xl font-bold transition-all disabled:opacity-50"
                  >
                    <Users size={16} />
                    Emp Reports
                    {empPendingCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] rounded-full bg-amber-400 border-2 border-white text-[9px] font-black text-white flex items-center justify-center px-0.5">
                        {empPendingCount}
                      </span>
                    )}
                  </button>
                )}

                {/* Request Extension */}
                {!isLocked && (
                  <button
                    onClick={() => {
                      if (!canRequestMore && approvedCount >= MAX_EXTENSION_REQUESTS) { alert(`Max ${MAX_EXTENSION_REQUESTS} requests reached.`); return; }
                      if (extensionDaysUsed >= MAX_EXTENSION_DAYS) { alert(`Max ${MAX_EXTENSION_DAYS} days reached. Penalty applied.`); return; }
                      setShowExtension(true);
                    }}
                    disabled={!selectedTask || isProgressLoading}
                    className={`flex-1 flex items-center justify-center gap-2 border px-5 py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 ${
                      !canRequestMore ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed" : "bg-white border-slate-200 hover:bg-slate-50 text-slate-600"
                    }`}
                  >
                    {!canRequestMore ? <><Ban size={16} className="text-slate-400" /> Ext. Limit</> : <><Calendar size={16} className="text-orange-500" /> Extension</>}
                  </button>
                )}
              </div>
            </div>
          </main>
        </div>

        {/* Employee Reports Modal */}
        {showEmpReports && (
          <EmployeeReportsModal
            onClose={() => { setShowEmpReports(false); fetchEmpPendingCount(); }}
            selectedTask={selectedTask}
            tlId={empId}
          />
        )}

        {/* TL Submit Report Modal */}
        {showTLReport && (
          <TLSubmitReportModal
            onClose={() => setShowTLReport(false)}
            dailyProgress={dailyProgress}
            selectedTask={selectedTask}
            tlId={empId}
            existingReports={tlExistingReports}
            onSubmitSuccess={() => { setShowTLReport(false); fetchTLReports(); }}
          />
        )}

        {/* Extension modal */}
        {showExtension && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 backdrop-blur-sm bg-slate-900/40">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-indigo-50/30">
                <div className="flex items-center gap-2 font-bold text-indigo-900 text-sm">
                  <AlertCircle size={16} /> Request Deadline Extension
                </div>
                <button onClick={() => setShowExtension(false)} className="p-2 hover:bg-white rounded-full transition-colors">
                  <X size={18} className="text-slate-400" />
                </button>
              </div>
              <div className="px-5 pt-4">
                <div className={`p-3 rounded-xl border flex items-center gap-3 ${extensionDaysUsed >= MAX_EXTENSION_DAYS - 1 ? "bg-red-50 border-red-200" : "bg-amber-50 border-amber-200"}`}>
                  <AlertTriangle size={15} className={extensionDaysUsed >= MAX_EXTENSION_DAYS - 1 ? "text-red-500" : "text-amber-500"} />
                  <div>
                    <p className={`text-xs font-black ${extensionDaysUsed >= MAX_EXTENSION_DAYS - 1 ? "text-red-700" : "text-amber-700"}`}>
                      {extensionDaysUsed}/{MAX_EXTENSION_DAYS} days used • {approvedCount}/{MAX_EXTENSION_REQUESTS} requests used
                    </p>
                    <p className={`text-[10px] mt-0.5 ${extensionDaysUsed >= MAX_EXTENSION_DAYS - 1 ? "text-red-500" : "text-amber-500"}`}>
                      {remainingExtDays > 0 ? `Up to ${remainingExtDays} more day${remainingExtDays > 1 ? "s" : ""} available.` : "No further days available. Penalty will apply."}
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-5 sm:p-6 space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Reason for Extension</label>
                  <textarea
                    placeholder="Explain why you need more time..."
                    value={reason} onChange={(e) => setReason(e.target.value)}
                    className="w-full border border-slate-200 bg-slate-50 p-4 rounded-xl focus:ring-2 focus:ring-indigo-400 outline-none transition-all min-h-[90px] text-sm text-slate-800 placeholder-slate-400"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                    Requested New Deadline
                    {maxAllowedExtDate && <span className="normal-case text-orange-500 ml-2 font-semibold">(max: {maxAllowedExtDate})</span>}
                  </label>
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    max={maxAllowedExtDate || undefined}
                    value={newDate} onChange={(e) => setNewDate(e.target.value)}
                    className="w-full border border-slate-200 bg-slate-50 p-4 rounded-xl focus:ring-2 focus:ring-indigo-400 outline-none text-sm font-semibold text-slate-700"
                  />
                </div>
                <button
                  disabled={isSubmitting} onClick={handleExtensionSubmit}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-xl font-bold transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting..." : <><SendHorizontal size={16} /> Send Request</>}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tltask;