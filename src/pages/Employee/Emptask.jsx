// import React, { useState, useEffect, useCallback, useRef } from "react";
// import axios from "axios";
// import {
//   CheckCircle2, Clock, Save, Calendar, LayoutDashboard, Target,
//   AlertCircle, X, SendHorizontal, Lock, Star, Trophy, Sparkles,
//   ChevronRight, Plus, CalendarClock, ShieldCheck, Pencil, Check,
//   AlertTriangle, Ban, FileText, Zap, TrendingUp, BarChart2,
//   Activity, Award, Download, Eye,
// } from "lucide-react";

// // ─────────────────────────────────────────────────────────────
// // Helpers
// // ─────────────────────────────────────────────────────────────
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

// // ─────────────────────────────────────────────────────────────
// // Constants
// // ─────────────────────────────────────────────────────────────
// const MAX_EXTENSION_DAYS = 4;
// const MAX_EXTENSION_REQUESTS = 2;
// const PROGRESS_OPTIONS = [0, 25, 50, 75, 100];

// // ─────────────────────────────────────────────────────────────
// // DayBadge
// // ─────────────────────────────────────────────────────────────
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

// // ─────────────────────────────────────────────────────────────
// // WorkLogPreview
// // ─────────────────────────────────────────────────────────────
// const WorkLogPreview = ({ workLog, blocker }) => {
//   if (!workLog && !blocker) return null;
//   return (
//     <div className="mt-2 space-y-1.5">
//       {workLog && (
//         <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-100">
//           <FileText size={11} className="text-indigo-400 mt-0.5 shrink-0" />
//           <p className="text-[11px] text-slate-600 leading-relaxed font-medium line-clamp-2">
//             {workLog}
//           </p>
//         </div>
//       )}
//       {blocker && (
//         <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-red-50 border border-red-100">
//           <Zap size={11} className="text-red-400 mt-0.5 shrink-0" />
//           <p className="text-[11px] text-red-600 leading-relaxed font-medium line-clamp-2">
//             {blocker}
//           </p>
//         </div>
//       )}
//     </div>
//   );
// };

// // ─────────────────────────────────────────────────────────────
// // EditPanel
// // ─────────────────────────────────────────────────────────────
// const EditPanel = ({ editingValue, onProgressChange, workLog, onWorkLogChange, blocker, onBlockerChange }) => (
//   <div className="mt-3 space-y-3">
//     <div>
//       <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
//         <Target size={10} /> Progress
//       </p>
//       <div className="flex p-1 rounded-xl bg-slate-100/70 overflow-x-auto gap-0.5">
//         {PROGRESS_OPTIONS.map((opt) => (
//           <button
//             key={opt}
//             onClick={() => onProgressChange(opt)}
//             className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
//               editingValue === opt
//                 ? "bg-white text-violet-600 shadow-sm"
//                 : "text-slate-400 hover:text-slate-600 hover:bg-white/50"
//             }`}
//           >
//             {opt}%
//           </button>
//         ))}
//       </div>
//     </div>
//     <div>
//       <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
//         <FileText size={10} className="text-indigo-400" />
//         Work Done
//         <span className="text-indigo-500 normal-case font-semibold ml-1">(required if progress &gt; 0)</span>
//       </label>
//       <textarea
//         value={workLog}
//         onChange={(e) => onWorkLogChange(e.target.value)}
//         placeholder="Briefly describe what you accomplished today..."
//         maxLength={2000}
//         rows={2}
//         className="w-full border border-slate-200 bg-white px-3 py-2 rounded-xl text-xs text-slate-700 placeholder-slate-300 focus:ring-2 focus:ring-indigo-300 outline-none resize-none transition-all"
//       />
//       <p className="text-right text-[9px] text-slate-300 mt-0.5">{workLog.length}/2000</p>
//     </div>
//   </div>
// );

// // ─────────────────────────────────────────────────────────────
// // CompletionBadge
// // ─────────────────────────────────────────────────────────────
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
//         <CheckCircle2 size={18} className="text-emerald-600" /> Task Completed
//       </p>
//       <p className="text-xs text-emerald-500 font-semibold mt-1 flex items-center justify-center gap-1">
//         <Lock size={10} /> Progress is locked
//       </p>
//     </div>
//     <div className="flex gap-2 flex-wrap justify-center z-10">
//       {[["Champion", <Trophy size={10} />], ["On Time", <CheckCircle2 size={10} />], ["100%", <Target size={10} />]].map(([label, icon]) => (
//         <span key={label} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-black border border-emerald-200">
//           {icon} {label}
//         </span>
//       ))}
//     </div>
//   </div>
// );

// // ─────────────────────────────────────────────────────────────
// // PenaltyBanner
// // ─────────────────────────────────────────────────────────────
// const PenaltyBanner = ({ extensionDaysUsed, daysOverLimit }) => (
//   <div className="mx-4 sm:mx-6 mb-4 mt-5 rounded-2xl border border-red-300 bg-red-50 p-4">
//     <div className="flex items-start gap-3">
//       <div className="w-9 h-9 rounded-xl bg-red-500 flex items-center justify-center shrink-0">
//         <AlertTriangle size={18} className="text-white" />
//       </div>
//       <div className="flex-1">
//         <p className="text-sm font-black text-red-700 flex items-center gap-2">
//           <AlertTriangle size={15} className="text-red-600" /> Penalty Applied
//         </p>
//         <p className="text-xs text-red-600 mt-1 leading-relaxed">
//           You have used <strong>{extensionDaysUsed} of {MAX_EXTENSION_DAYS}</strong> allowed extension days.
//           {daysOverLimit > 0 && (
//             <> Task is <strong>{daysOverLimit} day{daysOverLimit > 1 ? "s" : ""}</strong> past the maximum extension limit — a penalty has been recorded.</>
//           )}
//         </p>
//         <div className="flex gap-1.5 mt-2">
//           {[...Array(MAX_EXTENSION_DAYS)].map((_, i) => (
//             <div key={i} className={`h-2 flex-1 rounded-full ${i < extensionDaysUsed ? "bg-red-500" : "bg-red-200"}`} />
//           ))}
//         </div>
//         <p className="text-[10px] text-red-400 mt-1 font-semibold">
//           {extensionDaysUsed}/{MAX_EXTENSION_DAYS} extension days used
//         </p>
//       </div>
//     </div>
//   </div>
// );

// // ─────────────────────────────────────────────────────────────
// // ExtensionLimitBanner
// // ─────────────────────────────────────────────────────────────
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

// // ─────────────────────────────────────────────────────────────
// // OverdueBanner
// // ─────────────────────────────────────────────────────────────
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
//               <div key={i} className={`w-3 h-3 rounded-full border ${i < extensionDaysUsed ? "bg-red-500 border-red-500" : "bg-white border-red-300"}`} />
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
//         {alreadyRequested ? "Request Sent" : reachedRequestLimit ? "Limit Reached" : loading ? "Sending..." : "Request +1 Day"}
//       </button>
//     </div>
//   );
// };

// // ─────────────────────────────────────────────────────────────
// // ProgressReportModal — shows after save
// // ─────────────────────────────────────────────────────────────
// const ProgressReportModal = ({ report, onClose, taskTitle }) => {
//   if (!report) return null;

//   const {
//     overallProgress = 0,
//     totalDays = 0,
//     loggedDays = 0,
//     completedDays = 0,
//     averageDaily = 0,
//     recentLogs = [],
//     blockers = [],
//     trend = "steady",
//     savedAt = new Date().toISOString(),
//   } = report;

//   const trendColor =
//     trend === "improving" ? "text-emerald-600" :
//     trend === "declining" ? "text-red-500" :
//     "text-indigo-500";

//   const trendLabel =
//     trend === "improving" ? "↑ Improving" :
//     trend === "declining" ? "↓ Declining" :
//     "→ Steady";

//   const progressColor =
//     overallProgress >= 75 ? "bg-emerald-500" :
//     overallProgress >= 40 ? "bg-indigo-500" :
//     "bg-amber-500";

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm bg-slate-900/50">
//       <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in">
//         {/* Header */}
//         <div className="relative bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-white overflow-hidden">
//           <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white/5 -translate-y-10 translate-x-10" />
//           <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-white/5 translate-y-8 -translate-x-6" />
//           <button
//             onClick={onClose}
//             className="absolute top-4 right-4 p-1.5 hover:bg-white/20 rounded-full transition-colors z-10"
//           >
//             <X size={18} />
//           </button>
//           <div className="flex items-center gap-2 text-indigo-200 text-xs font-bold uppercase tracking-widest mb-3">
//             <BarChart2 size={13} /> Progress Report
//           </div>
//           <h2 className="text-xl font-black leading-tight pr-8">{taskTitle || "Task"}</h2>
//           <p className="text-indigo-200 text-xs mt-1">
//             Saved {new Date(savedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
//           </p>

//           {/* Big progress ring */}
//           <div className="mt-5 flex items-center gap-5">
//             <div className="relative w-20 h-20 shrink-0">
//               <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
//                 <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="8" />
//                 <circle
//                   cx="40" cy="40" r="34" fill="none"
//                   stroke="white" strokeWidth="8"
//                   strokeLinecap="round"
//                   strokeDasharray={`${2 * Math.PI * 34}`}
//                   strokeDashoffset={`${2 * Math.PI * 34 * (1 - overallProgress / 100)}`}
//                   className="transition-all duration-1000"
//                 />
//               </svg>
//               <span className="absolute inset-0 flex items-center justify-center text-lg font-black">{overallProgress}%</span>
//             </div>
//             <div className="space-y-1">
//               <p className="text-sm font-bold text-white">Overall Completion</p>
//               <p className={`text-xs font-black ${trendColor.replace("text-", "text-").replace("600", "200").replace("500", "200")}`}>
//                 {trendLabel}
//               </p>
//               <div className="flex gap-2 mt-2 flex-wrap">
//                 <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
//                   {loggedDays}/{totalDays} days logged
//                 </span>
//                 <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
//                   {completedDays} days at 100%
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Stats row */}
//         <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-100">
//           {[
//             { label: "Avg Daily", value: `${averageDaily}%`, icon: <Activity size={14} className="text-indigo-400" /> },
//             { label: "Days Done", value: `${completedDays}`, icon: <CheckCircle2 size={14} className="text-emerald-500" /> },
//             { label: "Blockers", value: `${blockers.length}`, icon: <Zap size={14} className={blockers.length > 0 ? "text-red-400" : "text-slate-300"} /> },
//           ].map(({ label, value, icon }) => (
//             <div key={label} className="flex flex-col items-center py-4 gap-1">
//               {icon}
//               <p className="text-base font-black text-slate-800">{value}</p>
//               <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{label}</p>
//             </div>
//           ))}
//         </div>

//         {/* Scrollable body */}
//         <div className="p-5 space-y-4 max-h-64 overflow-y-auto">
//           {/* Daily progress bars */}
//           {recentLogs.length > 0 && (
//             <div>
//               <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
//                 <TrendingUp size={10} /> Recent Daily Progress
//               </p>
//               <div className="space-y-1.5">
//                 {recentLogs.slice(-5).map((log, i) => (
//                   <div key={i} className="flex items-center gap-2">
//                     <span className="text-[10px] text-slate-400 w-20 shrink-0 font-semibold">
//                       {new Date(log.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
//                     </span>
//                     <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
//                       <div
//                         className={`h-full rounded-full transition-all duration-700 ${
//                           log.progress === 100 ? "bg-emerald-400" :
//                           log.progress >= 50 ? "bg-indigo-400" :
//                           log.progress > 0 ? "bg-amber-400" : "bg-slate-200"
//                         }`}
//                         style={{ width: `${log.progress}%` }}
//                       />
//                     </div>
//                     <span className="text-[10px] font-black text-slate-500 w-8 text-right">{log.progress}%</span>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}

//           {/* Recent work logs */}
//           {recentLogs.filter((l) => l.workLog).length > 0 && (
//             <div>
//               <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
//                 <FileText size={10} /> Work Done
//               </p>
//               <div className="space-y-1.5">
//                 {recentLogs.filter((l) => l.workLog).slice(-3).map((log, i) => (
//                   <div key={i} className="flex items-start gap-2 px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-100">
//                     <span className="text-[9px] text-indigo-400 font-bold mt-0.5 shrink-0 w-14">
//                       {new Date(log.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
//                     </span>
//                     <p className="text-[11px] text-indigo-700 font-medium leading-relaxed line-clamp-2">{log.workLog}</p>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}

//           {/* Blockers */}
//           {blockers.length > 0 && (
//             <div>
//               <p className="text-[10px] font-black uppercase tracking-wider text-red-400 mb-2 flex items-center gap-1">
//                 <Zap size={10} /> Active Blockers
//               </p>
//               <div className="space-y-1.5">
//                 {blockers.slice(-3).map((b, i) => (
//                   <div key={i} className="flex items-start gap-2 px-3 py-2 rounded-xl bg-red-50 border border-red-100">
//                     <span className="text-[9px] text-red-400 font-bold mt-0.5 shrink-0 w-14">
//                       {new Date(b.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
//                     </span>
//                     <p className="text-[11px] text-red-600 font-medium leading-relaxed line-clamp-2">{b.blocker}</p>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}

//           {recentLogs.length === 0 && (
//             <p className="text-center text-slate-400 text-sm py-4">No progress data logged yet.</p>
//           )}
//         </div>

//         {/* Footer */}
//         <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex gap-2">
//           <button
//             onClick={onClose}
//             className="flex-1 py-3 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-all flex items-center justify-center gap-2"
//           >
//             <CheckCircle2 size={15} /> Got It
//           </button>
//         </div>
//       </div>

//       <style>{`
//         @keyframes animateIn {
//           from { opacity: 0; transform: scale(0.95) translateY(10px); }
//           to   { opacity: 1; transform: scale(1) translateY(0); }
//         }
//         .animate-in { animation: animateIn 0.25s ease-out forwards; }
//       `}</style>
//     </div>
//   );
// };

// // ─────────────────────────────────────────────────────────────
// // Build report from dailyProgress (client-side fallback)
// // ─────────────────────────────────────────────────────────────
// const buildReportFromProgress = (dailyProgress, overallProgress) => {
//   const logged = dailyProgress.filter((d) => d.progress > 0);
//   const completed = dailyProgress.filter((d) => d.progress === 100);
//   const blockers = dailyProgress.filter((d) => d.blocker && d.blocker.trim()).map((d) => ({ date: d.date, blocker: d.blocker }));
//   const avgDaily = logged.length > 0
//     ? Math.round(logged.reduce((s, d) => s + d.progress, 0) / logged.length)
//     : 0;

//   // Trend: compare last 3 vs previous 3 logged days
//   const loggedSorted = [...logged].sort((a, b) => a.date.localeCompare(b.date));
//   let trend = "steady";
//   if (loggedSorted.length >= 4) {
//     const half = Math.floor(loggedSorted.length / 2);
//     const firstHalfAvg = loggedSorted.slice(0, half).reduce((s, d) => s + d.progress, 0) / half;
//     const secondHalfAvg = loggedSorted.slice(-half).reduce((s, d) => s + d.progress, 0) / half;
//     if (secondHalfAvg > firstHalfAvg + 10) trend = "improving";
//     else if (secondHalfAvg < firstHalfAvg - 10) trend = "declining";
//   }

//   return {
//     overallProgress,
//     totalDays: dailyProgress.length,
//     loggedDays: logged.length,
//     completedDays: completed.length,
//     averageDaily: avgDaily,
//     recentLogs: loggedSorted.slice(-5),
//     blockers,
//     trend,
//     savedAt: new Date().toISOString(),
//   };
// };

// // ─────────────────────────────────────────────────────────────
// // Main Component
// // ─────────────────────────────────────────────────────────────
// const Emptask = () => {
//   const empId = localStorage.getItem("empId");

//   // ── Core state ──────────────────────────────────────────
//   const [tasks, setTasks]                         = useState([]);
//   const [selectedTask, setSelectedTask]           = useState(null);
//   const [loading, setLoading]                     = useState(true);
//   const [isProgressLoading, setIsProgressLoading] = useState(false);
//   const [isSubmitting, setIsSubmitting]           = useState(false);
//   const [dailyProgress, setDailyProgress]         = useState([]);
//   const [isSavedAsComplete, setIsSavedAsComplete] = useState(false);

//   // ── Edit state ──────────────────────────────────────────
//   const [editingIndex, setEditingIndex]     = useState(-1);
//   const [editingValue, setEditingValue]     = useState(0);
//   const [editingWorkLog, setEditingWorkLog] = useState("");
//   const [editingBlocker, setEditingBlocker] = useState("");
//   const [editError, setEditError]           = useState("");

//   // ── Report state ────────────────────────────────────────
//   const [showReport, setShowReport]   = useState(false);
//   const [reportData, setReportData]   = useState(null);

//   // ── Extension state ─────────────────────────────────────
//   const [showExtension, setShowExtension]         = useState(false);
//   const [reason, setReason]                       = useState("");
//   const [newDate, setNewDate]                     = useState("");
//   const [quickExtLoading, setQuickExtLoading]     = useState(false);
//   const [quickExtSent, setQuickExtSent]           = useState(false);
//   const [extensionDaysUsed, setExtensionDaysUsed] = useState(0);
//   const [approvedCount, setApprovedCount]         = useState(0);
//   const [extensionsFetched, setExtensionsFetched] = useState(false);

//   const hasAutoOpened = useRef({});

//   // ── Derived ─────────────────────────────────────────────
//   const overallProgress =
//     dailyProgress.length > 0
//       ? Math.round(dailyProgress.reduce((a, b) => a + (Number(b.progress) || 0), 0) / dailyProgress.length)
//       : 0;

//   const isLocked         = selectedTask?.status === "Completed";
//   const remainingExtDays = MAX_EXTENSION_DAYS - extensionDaysUsed;
//   const canRequestMore   = remainingExtDays > 0 && approvedCount < MAX_EXTENSION_REQUESTS;

//   const getDaysRemaining = (endDate) => {
//     if (!endDate) return null;
//     const today = new Date(); today.setHours(0, 0, 0, 0);
//     const end   = new Date(endDate); end.setHours(0, 0, 0, 0);
//     return Math.ceil((end - today) / (1000 * 60 * 60 * 24));
//   };

//   const daysLeft      = getDaysRemaining(selectedTask?.end_date);
//   const isOverdue     = daysLeft !== null && daysLeft < 0 && !isLocked;
//   const daysOverLimit = extensionDaysUsed > MAX_EXTENSION_DAYS ? extensionDaysUsed - MAX_EXTENSION_DAYS : 0;
//   const hasPenalty    = daysOverLimit > 0;

//   // ── Fetch extension info ─────────────────────────────────
//   const fetchExtensionInfo = useCallback(async () => {
//     if (!selectedTask) return;
//     setExtensionsFetched(false);
//     try {
//       const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
//       const res = await axios.get(
//         `http://localhost:5000/extension-requests/task/${cleanId}/employee/${empId}`
//       );
//       const requests = Array.isArray(res.data) ? res.data : (res.data?.requests || []);
//       const approved = requests.filter((r) => r.status?.toLowerCase() === "approved");
//       setApprovedCount(approved.length);
//       setExtensionDaysUsed(approved.length);
//       if (requests.some((r) => r.status?.toLowerCase() === "pending")) setQuickExtSent(true);
//     } catch {
//       setApprovedCount(0); setExtensionDaysUsed(0);
//     } finally {
//       setExtensionsFetched(true);
//     }
//   }, [selectedTask, empId]);

//   // ── Skeleton generator ───────────────────────────────────
//   const generateDailyProgressSkeleton = useCallback((startDate, endDate) => {
//     if (!endDate) return [];
//     const start = startDate ? new Date(startDate) : new Date();
//     const end = new Date(endDate);
//     const days = []; let current = new Date(start); let count = 0;
//     while (current <= end && count < 60) {
//       const local = new Date(current);
//       const dow = local.getDay();
//       const isThirdSat = dow === 6 && Math.ceil(local.getDate() / 7) === 3;
//       if (dow !== 0 && !isThirdSat) {
//         days.push({
//           day: local.toLocaleDateString("en-US", { weekday: "short" }),
//           date: `${local.getFullYear()}-${String(local.getMonth() + 1).padStart(2, "0")}-${String(local.getDate()).padStart(2, "0")}`,
//           progress: 0, workLog: "", blocker: "",
//         });
//       }
//       current.setDate(current.getDate() + 1); count++;
//     }
//     return days;
//   }, []);

//   const mergeProgressWithSaved = (skeleton, saved) => {
//     if (!saved || !Array.isArray(saved)) return skeleton;
//     return skeleton.map((day) => {
//       const cleanDate = parseDateToISO(day.date);
//       const found = saved.find((s) => parseDateToISO(s.date) === cleanDate);
//       return found
//         ? { ...day, progress: Number(found.progress) || 0, workLog: found.workLog || "", blocker: found.blocker || "" }
//         : day;
//     });
//   };

//   // ── Fetch progress ───────────────────────────────────────
//   const fetchProgress = useCallback(async () => {
//     if (!selectedTask) return;
//     setDailyProgress([]); setIsSavedAsComplete(false); setQuickExtSent(false); setIsProgressLoading(true);
//     const skeleton = generateDailyProgressSkeleton(selectedTask.start_date, selectedTask.end_date);
//     try {
//       const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
//       const url = selectedTask.type === "SUBTASK"
//         ? `http://localhost:5000/tasks/daily-progress/subtask/${cleanId}/${empId}`
//         : `http://localhost:5000/tasks/daily-progress/task/${cleanId}/${empId}`;
//       const res = await axios.get(url);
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
//             workLog:  entry.workLog  || "",
//             blocker:  entry.blocker  || "",
//           };
//         });
//         setDailyProgress(mergeProgressWithSaved(skeleton, rehydrated));
//         setIsSavedAsComplete(res.data.isLocked || selectedTask.status === "Completed");
//       } else {
//         setDailyProgress(skeleton); setIsSavedAsComplete(false);
//       }
//     } catch (err) {
//       console.error("Progress fetch error:", err.message);
//       setDailyProgress(skeleton); setIsSavedAsComplete(false);
//     } finally {
//       setIsProgressLoading(false);
//     }
//   }, [selectedTask, empId, generateDailyProgressSkeleton]);

//   // ── Mount effects ────────────────────────────────────────
//   useEffect(() => {
//     const fetchTasks = async () => {
//       try {
//         setLoading(true);
//         const res = await axios.get(`http://localhost:5000/tasks/employee/${empId}`);
//         setTasks(res.data);
//         if (res.data.length > 0) setSelectedTask(res.data[0]);
//       } catch (err) { console.error("Task fetch error:", err.message); }
//       finally { setLoading(false); }
//     };
//     if (empId) fetchTasks();
//   }, [empId]);

//   useEffect(() => { fetchProgress(); },      [fetchProgress]);
//   useEffect(() => { fetchExtensionInfo(); }, [fetchExtensionInfo]);
//   useEffect(() => {
//     setEditingIndex(-1); setEditingValue(0); setEditingWorkLog("");
//     setEditingBlocker(""); setEditError("");
//   }, [selectedTask?.id]);
//   useEffect(() => {
//     if (selectedTask && isOverdue && !isLocked && !hasAutoOpened.current[selectedTask.id]) {
//       setShowExtension(true);
//       hasAutoOpened.current[selectedTask.id] = true;
//     }
//   }, [selectedTask, isOverdue, isLocked]);

//   // ── Edit handlers ────────────────────────────────────────
//   const handleStartEdit = (index, item) => {
//     if (isLocked) return;
//     setEditingIndex(index); setEditingValue(item.progress);
//     setEditingWorkLog(item.workLog || ""); setEditingBlocker(item.blocker || ""); setEditError("");
//   };
//   const handleCancelEdit = () => {
//     setEditingIndex(-1); setEditingValue(0);
//     setEditingWorkLog(""); setEditingBlocker(""); setEditError("");
//   };
//   const handleConfirmEdit = (index) => {
//     if (editingValue > 0 && !editingWorkLog.trim()) {
//       setEditError("Please describe what you worked on today.");
//       return;
//     }
//     setDailyProgress((prev) =>
//       prev.map((item, idx) =>
//         idx === index
//           ? { ...item, progress: editingValue, workLog: editingWorkLog.trim(), blocker: editingBlocker.trim() }
//           : item
//       )
//     );
//     setEditingIndex(-1); setEditingValue(0);
//     setEditingWorkLog(""); setEditingBlocker(""); setEditError("");
//   };

//   // ── Fetch report from backend ────────────────────────────
//   const fetchProgressReport = async (taskId, isSubtask) => {
//     try {
//       const cleanId = taskId.toString().replace(/^(direct-|subtask-)/, "");
//       const url = isSubtask
//         ? `http://localhost:5000/tasks/progress-report/subtask/${cleanId}/${empId}`
//         : `http://localhost:5000/tasks/progress-report/task/${cleanId}/${empId}`;
//       const res = await axios.get(url);
//       if (res.data && res.data.report) return res.data.report;
//     } catch (err) {
//       console.warn("Backend report fetch failed, using client-side fallback:", err.message);
//     }
//     return null;
//   };

//   // ── Save ─────────────────────────────────────────────────
//   const handleSave = async () => {
//     if (!selectedTask || isLocked) return;
//     if (isNaN(overallProgress)) { alert("Progress value is invalid."); return; }
//     try {
//       setIsSubmitting(true);
//       const isSubtask = selectedTask.type === "SUBTASK";
//       const cleanId   = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
//       const taskId    = isSubtask ? (selectedTask.task_id || selectedTask.parent_task_id || cleanId).toString() : cleanId;
//       const subTaskId = isSubtask ? cleanId : null;

//       const res = await axios.post("http://localhost:5000/tasks/update-daily", {
//         empId, taskId, subTaskId, dailyProgress, overallProgress,
//       });

//       if (res.data.success) {
//         window.dispatchEvent(new Event("taskUpdated"));
//         await refreshTasks();
//         setTimeout(() => window.dispatchEvent(new Event("taskUpdated")), 300);

//         // ── Fetch or build the report ──────────────────────
//         let report = await fetchProgressReport(selectedTask.id, isSubtask);
//         if (!report) {
//           // Client-side fallback using current dailyProgress
//           report = buildReportFromProgress(dailyProgress, overallProgress);
//         }
//         setReportData(report);
//         setShowReport(true);
//       }
//     } catch (err) {
//       console.error(err);
//       alert("Error saving progress. Please try again.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   // ── Refresh tasks ────────────────────────────────────────
//   const refreshTasks = async () => {
//     try {
//       const res = await axios.get(`http://localhost:5000/tasks/employee/${empId}`);
//       setTasks(res.data);
//       const updated = res.data.find((t) => t.id.toString() === selectedTask?.id?.toString());
//       if (updated) {
//         setSelectedTask((prev) => {
//           if (prev?.status === updated.status && prev?.end_date === updated.end_date && prev?.title === updated.title) return prev;
//           return updated;
//         });
//       }
//     } catch (err) { console.error("Refresh error:", err.message); }
//   };

//   // ── Quick extension ──────────────────────────────────────
//   const handleQuickExtension = async () => {
//     if (!selectedTask) return;
//     if (approvedCount >= MAX_EXTENSION_REQUESTS) { alert(`Max ${MAX_EXTENSION_REQUESTS} extension requests reached.`); return; }
//     if (extensionDaysUsed >= MAX_EXTENSION_DAYS) { alert(`Max ${MAX_EXTENSION_DAYS} extension days reached. Penalty applied.`); return; }
//     const tomorrow = new Date(selectedTask.end_date || new Date());
//     tomorrow.setDate(tomorrow.getDate() + 1);
//     const newDeadline = tomorrow.toISOString().split("T")[0];
//     const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
//     try {
//       setQuickExtLoading(true);
//       await axios.post("http://localhost:5000/extension-requests", {
//         taskId: cleanId, empId,
//         reason: "Requesting a 1-day extension as the deadline has passed.",
//         requestedEndDate: newDeadline,
//         extensionDayNumber: approvedCount + 1,
//       });
//       setQuickExtSent(true);
//       window.dispatchEvent(new Event("extensionRequested"));
//       alert("Extension request sent!");
//       await fetchExtensionInfo();
//     } catch { alert("Failed to send extension request."); }
//     finally { setQuickExtLoading(false); }
//   };

//   // ── Full extension submit ────────────────────────────────
//   const handleExtensionSubmit = async () => {
//     if (!reason || !newDate) return alert("Please fill in all fields.");
//     if (approvedCount >= MAX_EXTENSION_REQUESTS) { alert(`Max ${MAX_EXTENSION_REQUESTS} extension requests reached.`); setShowExtension(false); return; }
//     const daysReq = Math.ceil((new Date(newDate) - new Date(selectedTask.end_date)) / (1000 * 60 * 60 * 24));
//     if (extensionDaysUsed + daysReq > MAX_EXTENSION_DAYS) {
//       const allowed = MAX_EXTENSION_DAYS - extensionDaysUsed;
//       if (allowed <= 0) { alert(`Max ${MAX_EXTENSION_DAYS} days reached.`); setShowExtension(false); return; }
//       if (!window.confirm(`Requesting ${daysReq} day(s), but only ${allowed} remain within limit. Exceeding will apply a penalty. Continue?`)) return;
//     }
//     try {
//       setIsSubmitting(true);
//       await axios.post("http://localhost:5000/extension-requests", {
//         taskId: selectedTask.id, empId, reason, requestedEndDate: newDate,
//         extensionDayNumber: approvedCount + 1,
//         penaltyApplied: extensionDaysUsed + daysReq > MAX_EXTENSION_DAYS,
//       });
//       window.dispatchEvent(new Event("extensionRequested"));
//       alert("Extension request submitted!");
//       setShowExtension(false); setReason(""); setNewDate("");
//       await fetchExtensionInfo();
//     } catch { alert("Failed to send request."); }
//     finally { setIsSubmitting(false); }
//   };

//   // ── Duration ─────────────────────────────────────────────
//   const getTaskDuration = (startDate, endDate) => {
//     if (!startDate || !endDate) return 0;
//     const start = new Date(startDate); start.setHours(0, 0, 0, 0);
//     const end   = new Date(endDate);   end.setHours(0, 0, 0, 0);
//     let count = 0; let current = new Date(start);
//     while (current <= end) {
//       const dow = current.getDay();
//       if (dow !== 0 && !(dow === 6 && Math.ceil(current.getDate() / 7) === 3)) count++;
//       current.setDate(current.getDate() + 1);
//     }
//     return count;
//   };

//   const totalTaskDays = getTaskDuration(selectedTask?.start_date, selectedTask?.end_date);
//   const maxAllowedExtDate = (() => {
//     if (!selectedTask?.end_date) return "";
//     const base = new Date(selectedTask.end_date);
//     base.setDate(base.getDate() + remainingExtDays);
//     return base.toISOString().split("T")[0];
//   })();

//   if (loading)
//     return (
//       <div className="flex flex-col justify-center items-center h-64 gap-3">
//         <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
//         <p className="text-slate-500 font-medium text-sm">Loading tasks...</p>
//       </div>
//     );

//   // ──────────────────────────────────────────────────────────
//   // RENDER
//   // ──────────────────────────────────────────────────────────
//   return (
//     <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-12">
//       <div className="max-w-5xl mx-auto">

//         {/* Header */}
//         <header className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
//           <div>
//             <div className="flex items-center gap-2 text-indigo-600 font-bold tracking-wider text-xs uppercase mb-2">
//               <LayoutDashboard size={15} /> My Tasks
//               {isLocked && <span className="ml-2 text-emerald-600 flex items-center gap-1 font-black"><Lock size={11} /> Locked</span>}
//             </div>
//             <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Task Tracker</h1>
//           </div>
//           <div className="flex flex-col gap-1.5">
//             <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Select Task</label>
//             <div className="relative">
//               <select
//                 className="w-full sm:w-72 bg-white border border-slate-200 py-2.5 px-4 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-400 outline-none transition-all appearance-none font-semibold text-slate-700 text-sm"
//                 value={selectedTask?.id || ""}
//                 onChange={(e) => {
//                   const task = tasks.find((t) => t.id.toString() === e.target.value.toString());
//                   setDailyProgress([]); setIsSavedAsComplete(false); setQuickExtSent(false);
//                   setExtensionDaysUsed(0); setApprovedCount(0); setExtensionsFetched(false);
//                   setSelectedTask(task);
//                 }}
//               >
//                 {tasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
//               </select>
//               <ChevronRight size={16} className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
//             </div>
//           </div>
//         </header>

//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7">

//           {/* Sidebar */}
//           <aside className="lg:col-span-4 space-y-5">
//             <div className={`bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-100 ${isLocked ? "opacity-75" : ""}`}>
//               <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-3 flex items-center gap-1.5">
//                 <Target size={14} /> Task Info
//               </h2>
//               <h3 className="text-xl font-bold mb-2">{selectedTask?.title || "No tasks"}</h3>
//               <p className="text-slate-500 text-sm leading-relaxed mb-5 italic">"{selectedTask?.description || "No description."}"</p>
//               <div className="space-y-3 pt-4 border-t border-slate-100">
//                 <div className="font-bold text-sm flex justify-between">
//                   <span className="text-slate-500">Duration:</span>
//                   <span className="text-indigo-600">{totalTaskDays} Day{totalTaskDays !== 1 ? "s" : ""}</span>
//                 </div>
//                 {extensionsFetched && extensionDaysUsed > 0 && (
//                   <div className={`p-3 rounded-xl border ${hasPenalty ? "bg-red-50 border-red-200" : "bg-orange-50 border-orange-200"}`}>
//                     <p className={`text-[10px] uppercase font-black tracking-wider mb-1.5 ${hasPenalty ? "text-red-600" : "text-orange-600"}`}>
//                       {hasPenalty ? "⚠ Penalty Active" : "Extensions Used"}
//                     </p>
//                     <div className="flex gap-1.5">
//                       {[...Array(MAX_EXTENSION_DAYS)].map((_, i) => (
//                         <div key={i} className={`h-2 flex-1 rounded-full ${i < extensionDaysUsed ? "bg-orange-500" : "bg-slate-200"}`} />
//                       ))}
//                     </div>
//                     <p className={`text-[10px] font-bold mt-1 ${hasPenalty ? "text-red-500" : "text-orange-500"}`}>
//                       {extensionDaysUsed}/{MAX_EXTENSION_DAYS} days • {approvedCount}/{MAX_EXTENSION_REQUESTS} requests
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>

//             {/* Progress card */}
//             <div className={`${isLocked ? "bg-emerald-600" : hasPenalty ? "bg-red-600" : "bg-indigo-600"} p-5 sm:p-6 rounded-2xl text-white shadow-xl relative overflow-hidden transition-colors duration-700`}>
//               <div className="absolute bottom-0 right-0 p-3 opacity-10"><CheckCircle2 size={100} /></div>
//               <h3 className="font-semibold text-white/80 mb-1.5 text-sm">
//                 {isLocked ? <span className="flex items-center gap-2"><CheckCircle2 size={15} /> Task Complete</span>
//                   : hasPenalty ? <span className="flex items-center gap-2"><AlertTriangle size={15} /> Penalty Applied</span>
//                   : <span className="flex items-center gap-2"><Target size={15} /> Overall Progress</span>}
//               </h3>
//               <div className="flex items-baseline gap-1 mb-5">
//                 <span className="text-5xl font-black">{overallProgress}</span>
//                 <span className="text-xl font-bold text-white/50">%</span>
//               </div>
//               <div className="h-2.5 bg-black/20 rounded-full overflow-hidden">
//                 <div className="h-full bg-white transition-all duration-1000 ease-out" style={{ width: `${overallProgress}%` }} />
//               </div>
//               {isLocked && <p className="mt-3 text-[10px] uppercase font-black tracking-widest text-emerald-100 flex items-center gap-1.5"><Lock size={11} /> Progress locked</p>}
//               {hasPenalty && !isLocked && <p className="mt-3 text-[10px] uppercase font-black tracking-widest text-red-100 flex items-center gap-1.5"><AlertTriangle size={11} /> Compliance Warning</p>}

//               {/* View last report button */}
//               {reportData && !isLocked && (
//                 <button
//                   onClick={() => setShowReport(true)}
//                   className="mt-4 flex items-center gap-1.5 text-[11px] font-bold text-white/70 hover:text-white transition-colors"
//                 >
//                   <Eye size={12} /> View Last Report
//                 </button>
//               )}
//             </div>
//           </aside>

//           {/* Main content */}
//           <main className="lg:col-span-8">
//             <div className={`bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden ${isLocked ? "ring-2 ring-emerald-400/20" : hasPenalty ? "ring-2 ring-red-400/20" : ""}`}>

//               {/* Panel header */}
//               <div className="p-4 sm:p-5 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
//                 <div className="flex items-center gap-2 font-bold text-slate-700 text-sm">
//                   <Clock size={16} className="text-indigo-500" /> Daily Progress Log
//                 </div>
//                 <div className="flex items-center gap-2">
//                   {extensionsFetched && !isLocked && (
//                     <div className={`flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-full ${
//                       extensionDaysUsed >= MAX_EXTENSION_DAYS ? "bg-red-100 text-red-600 border border-red-200"
//                         : extensionDaysUsed > 0 ? "bg-orange-100 text-orange-600 border border-orange-200"
//                         : "bg-slate-100 text-slate-400 border border-slate-200"
//                     }`}>
//                       <CalendarClock size={10} /> Ext: {extensionDaysUsed}/{MAX_EXTENSION_DAYS}
//                     </div>
//                   )}
//                   {!isLocked && daysLeft !== null && daysLeft <= 3 && daysLeft >= 0 && (
//                     <div className="flex items-center gap-1.5 text-[11px] font-black text-white bg-red-500 px-2.5 py-1 rounded-full">
//                       <AlertCircle size={11} /> Due Soon
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {hasPenalty && !isLocked && <PenaltyBanner extensionDaysUsed={extensionDaysUsed} daysOverLimit={daysOverLimit} />}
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
//               {isOverdue && !hasPenalty && !canRequestMore && extensionsFetched && <ExtensionLimitBanner />}

//               <div className="p-4 sm:p-5 max-h-[600px] overflow-y-auto">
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
//                       <p className="text-center text-slate-400 py-10 font-medium text-sm">No schedule available for this task.</p>
//                     ) : (
//                       dailyProgress.map((item, index) => {
//                         const status       = getDayStatus(item.date);
//                         const isRowEditing = editingIndex === index;

//                         return (
//                           <div
//                             key={`${selectedTask?.id}-${index}`}
//                             className={`flex flex-col gap-2 p-4 rounded-xl border transition-all duration-200 ${
//                               isRowEditing
//                                 ? "border-violet-300 bg-violet-50/60 ring-2 ring-violet-200/50 shadow-sm"
//                                 : status === "today" ? "border-indigo-200 bg-indigo-50/30 shadow-sm"
//                                 : status === "past"  ? "border-slate-100 bg-slate-50/50"
//                                 : "border-amber-100 bg-amber-50/20 opacity-70"
//                             }`}
//                           >
//                             <div className="flex items-center justify-between">
//                               <div className="flex items-center gap-3">
//                                 <div className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center font-black text-xs shrink-0 ${
//                                   item.progress === 100 ? "bg-green-500 text-white shadow-md"
//                                     : isRowEditing ? "bg-violet-600 text-white"
//                                     : status === "today" ? "bg-indigo-600 text-white"
//                                     : "bg-slate-100 text-slate-400"
//                                 }`}>
//                                   {item.day}
//                                 </div>
//                                 <div>
//                                   <div className="font-bold text-slate-800 text-sm flex items-center gap-2 flex-wrap">
//                                     {(() => { const d = new Date(item.date); return isNaN(d) ? item.date : d.toLocaleDateString("en-GB"); })()}
//                                     <DayBadge status={status} isEditing={isRowEditing} />
//                                   </div>
//                                   <div className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${item.progress === 100 ? "text-green-600" : "text-slate-400"}`}>
//                                     {isRowEditing ? `Draft: ${editingValue}%` : item.progress === 100 ? "Completed" : `Progress: ${item.progress}%`}
//                                   </div>
//                                 </div>
//                               </div>
//                               {!isLocked && (
//                                 <div className="flex items-center gap-2 shrink-0">
//                                   {isRowEditing ? (
//                                     <>
//                                       <button onClick={() => handleConfirmEdit(index)} className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black bg-emerald-500 hover:bg-emerald-600 text-white transition-all">
//                                         <Check size={11} /> Save
//                                       </button>
//                                       <button onClick={handleCancelEdit} className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black bg-slate-200 hover:bg-slate-300 text-slate-600 transition-all">
//                                         <X size={11} /> Cancel
//                                       </button>
//                                     </>
//                                   ) : (
//                                     <button
//                                       onClick={() => handleStartEdit(index, item)}
//                                       disabled={editingIndex !== -1}
//                                       title={editingIndex !== -1 ? "Finish editing the current row first" : "Edit progress"}
//                                       className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all ${
//                                         editingIndex !== -1 ? "bg-slate-100 text-slate-300 cursor-not-allowed"
//                                           : status === "today" ? "bg-indigo-100 hover:bg-indigo-200 text-indigo-700 border border-indigo-200"
//                                           : "bg-slate-100 hover:bg-indigo-100 text-slate-500 hover:text-indigo-600 border border-slate-200"
//                                       }`}
//                                     >
//                                       <Pencil size={11} />
//                                     </button>
//                                   )}
//                                 </div>
//                               )}
//                             </div>

//                             {!isRowEditing && (item.workLog || item.blocker) && (
//                               <WorkLogPreview workLog={item.workLog} blocker={item.blocker} />
//                             )}

//                             {isRowEditing && (
//                               <>
//                                 <EditPanel
//                                   editingValue={editingValue}
//                                   onProgressChange={(v) => { setEditingValue(v); setEditError(""); }}
//                                   workLog={editingWorkLog}
//                                   onWorkLogChange={(v) => { setEditingWorkLog(v); setEditError(""); }}
//                                   blocker={editingBlocker}
//                                   onBlockerChange={setEditingBlocker}
//                                 />
//                                 {editError && (
//                                   <p className="text-[11px] text-red-500 font-bold flex items-center gap-1 mt-1">
//                                     <AlertCircle size={11} /> {editError}
//                                   </p>
//                                 )}
//                               </>
//                             )}

//                             <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
//                               <div
//                                 className={`h-full rounded-full transition-all duration-500 ${
//                                   isRowEditing ? "bg-violet-400"
//                                     : item.progress === 100 ? "bg-emerald-400"
//                                     : status === "today" ? "bg-indigo-400"
//                                     : "bg-slate-300"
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

//               {/* Footer */}
//               <div className="p-4 sm:p-5 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
//                 <button
//                   disabled={isSubmitting || !selectedTask || isLocked || isProgressLoading}
//                   onClick={handleSave}
//                   className={`flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold transition-all ${
//                     isLocked ? "bg-emerald-100 text-emerald-700 cursor-not-allowed"
//                       : "bg-slate-900 hover:bg-black text-white disabled:opacity-50"
//                   }`}
//                 >
//                   {isLocked ? <><Lock size={16} /> Task Completed</> : isSubmitting ? "Saving..." : <><Save size={16} /> Save Progress</>}
//                 </button>
//                 {!isLocked && (
//                   <button
//                     onClick={() => {
//                       if (!canRequestMore && approvedCount >= MAX_EXTENSION_REQUESTS) { alert(`Max ${MAX_EXTENSION_REQUESTS} requests reached.`); return; }
//                       if (extensionDaysUsed >= MAX_EXTENSION_DAYS) { alert(`Max ${MAX_EXTENSION_DAYS} days reached. Penalty applied.`); return; }
//                       setShowExtension(true);
//                     }}
//                     disabled={!selectedTask || isProgressLoading}
//                     className={`flex-1 flex items-center justify-center gap-2 border px-6 py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 ${
//                       !canRequestMore ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
//                         : "bg-white border-slate-200 hover:bg-slate-50 text-slate-600"
//                     }`}
//                   >
//                     {!canRequestMore ? <><Ban size={16} className="text-slate-400" /> Ext. Limit Reached</> : <><Calendar size={16} className="text-orange-500" /> Request Extension</>}
//                   </button>
//                 )}
//               </div>
//             </div>
//           </main>
//         </div>

//         {/* Progress Report Modal */}
//         {showReport && (
//           <ProgressReportModal
//             report={reportData}
//             taskTitle={selectedTask?.title}
//             onClose={() => setShowReport(false)}
//           />
//         )}

//         {/* Extension modal */}
//         {showExtension && (
//           <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 backdrop-blur-sm bg-slate-900/40">
//             <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
//               <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-indigo-50/30">
//                 <div className="flex items-center gap-2 font-bold text-indigo-900 text-sm">
//                   <AlertCircle size={16} /> Request Deadline Extension
//                 </div>
//                 <button onClick={() => setShowExtension(false)} className="p-2 hover:bg-white rounded-full transition-colors">
//                   <X size={18} className="text-slate-400" />
//                 </button>
//               </div>
//               <div className="px-5 pt-4">
//                 <div className={`p-3 rounded-xl border flex items-center gap-3 ${extensionDaysUsed >= MAX_EXTENSION_DAYS - 1 ? "bg-red-50 border-red-200" : "bg-amber-50 border-amber-200"}`}>
//                   <AlertTriangle size={15} className={extensionDaysUsed >= MAX_EXTENSION_DAYS - 1 ? "text-red-500" : "text-amber-500"} />
//                   <div>
//                     <p className={`text-xs font-black ${extensionDaysUsed >= MAX_EXTENSION_DAYS - 1 ? "text-red-700" : "text-amber-700"}`}>
//                       {extensionDaysUsed}/{MAX_EXTENSION_DAYS} days used • {approvedCount}/{MAX_EXTENSION_REQUESTS} requests used
//                     </p>
//                     <p className={`text-[10px] mt-0.5 ${extensionDaysUsed >= MAX_EXTENSION_DAYS - 1 ? "text-red-500" : "text-amber-500"}`}>
//                       {remainingExtDays > 0 ? `Up to ${remainingExtDays} more day${remainingExtDays > 1 ? "s" : ""} available.` : "No further days available. Penalty will apply."}
//                     </p>
//                   </div>
//                 </div>
//               </div>
//               <div className="p-5 sm:p-6 space-y-5">
//                 <div className="space-y-2">
//                   <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Reason for Extension</label>
//                   <textarea
//                     placeholder="Explain why you need more time..."
//                     value={reason} onChange={(e) => setReason(e.target.value)}
//                     className="w-full border border-slate-200 bg-slate-50 p-4 rounded-xl focus:ring-2 focus:ring-indigo-400 outline-none transition-all min-h-[90px] text-sm text-slate-800 placeholder-slate-400"
//                   />
//                 </div>
//                 <div className="space-y-2">
//                   <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">
//                     Requested New Deadline
//                     {maxAllowedExtDate && <span className="normal-case text-orange-500 ml-2 font-semibold">(max: {maxAllowedExtDate})</span>}
//                   </label>
//                   <input
//                     type="date"
//                     min={new Date().toISOString().split("T")[0]}
//                     max={maxAllowedExtDate || undefined}
//                     value={newDate} onChange={(e) => setNewDate(e.target.value)}
//                     className="w-full border border-slate-200 bg-slate-50 p-4 rounded-xl focus:ring-2 focus:ring-indigo-400 outline-none text-sm font-semibold text-slate-700"
//                   />
//                 </div>
//                 <button
//                   disabled={isSubmitting} onClick={handleExtensionSubmit}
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

// export default Emptask;




import React, { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import {
  CheckCircle2, Clock, Save, Calendar, LayoutDashboard, Target,
  AlertCircle, X, SendHorizontal, Lock, Star, Trophy,
  ChevronRight, Plus, CalendarClock, ShieldCheck, Pencil, Check,
  AlertTriangle, Ban, FileText, Zap, TrendingUp, BarChart2,
  Activity, Eye, ClipboardList, MessageSquare, CheckSquare,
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
const MAX_EXTENSION_DAYS = 4;
const MAX_EXTENSION_REQUESTS = 2;
const PROGRESS_OPTIONS = [0, 25, 50, 75, 100];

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
  if (!status || status === "not_submitted")
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-400 text-[9px] font-black uppercase tracking-wider border border-slate-200">
        Not Submitted
      </span>
    );
  if (status === "pending")
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-600 text-[9px] font-black uppercase tracking-wider border border-amber-200">
        <Clock size={9} /> Pending Review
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
// WorkLogPreview
// ─────────────────────────────────────────────────────────────
const WorkLogPreview = ({ workLog, blocker }) => {
  if (!workLog && !blocker) return null;
  return (
    <div className="mt-2 space-y-1.5">
      {workLog && (
        <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-100">
          <FileText size={11} className="text-indigo-400 mt-0.5 shrink-0" />
          <p className="text-[11px] text-slate-600 leading-relaxed font-medium line-clamp-2">{workLog}</p>
        </div>
      )}
      {blocker && (
        <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-red-50 border border-red-100">
          <Zap size={11} className="text-red-400 mt-0.5 shrink-0" />
          <p className="text-[11px] text-red-600 leading-relaxed font-medium line-clamp-2">{blocker}</p>
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// EditPanel
// ─────────────────────────────────────────────────────────────
const EditPanel = ({ editingValue, onProgressChange, workLog, onWorkLogChange, blocker, onBlockerChange }) => (
  <div className="mt-3 space-y-3">
    <div>
      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
        <Target size={10} /> Progress
      </p>
      <div className="flex p-1 rounded-xl bg-slate-100/70 overflow-x-auto gap-0.5">
        {PROGRESS_OPTIONS.map((opt) => (
          <button
            key={opt}
            onClick={() => onProgressChange(opt)}
            className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              editingValue === opt ? "bg-white text-violet-600 shadow-sm" : "text-slate-400 hover:text-slate-600 hover:bg-white/50"
            }`}
          >
            {opt}%
          </button>
        ))}
      </div>
    </div>
    <div>
      <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
        <FileText size={10} className="text-indigo-400" />
        Work Done
        <span className="text-indigo-500 normal-case font-semibold ml-1">(required if progress &gt; 0)</span>
      </label>
      <textarea
        value={workLog}
        onChange={(e) => onWorkLogChange(e.target.value)}
        placeholder="Briefly describe what you accomplished today..."
        maxLength={2000}
        rows={2}
        className="w-full border border-slate-200 bg-white px-3 py-2 rounded-xl text-xs text-slate-700 placeholder-slate-300 focus:ring-2 focus:ring-indigo-300 outline-none resize-none transition-all"
      />
      <p className="text-right text-[9px] text-slate-300 mt-0.5">{workLog.length}/2000</p>
    </div>
  </div>
);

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
// PenaltyBanner
// ─────────────────────────────────────────────────────────────
const PenaltyBanner = ({ extensionDaysUsed, daysOverLimit }) => (
  <div className="mx-4 sm:mx-6 mb-4 mt-5 rounded-2xl border border-red-300 bg-red-50 p-4">
    <div className="flex items-start gap-3">
      <div className="w-9 h-9 rounded-xl bg-red-500 flex items-center justify-center shrink-0">
        <AlertTriangle size={18} className="text-white" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-black text-red-700">Penalty Applied</p>
        <p className="text-xs text-red-600 mt-1 leading-relaxed">
          Used <strong>{extensionDaysUsed} of {MAX_EXTENSION_DAYS}</strong> extension days.
          {daysOverLimit > 0 && <> Task is <strong>{daysOverLimit} day{daysOverLimit > 1 ? "s" : ""}</strong> past the max limit — a penalty has been recorded.</>}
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
// SubmitReportModal — employee submits daily report for TL review
// ─────────────────────────────────────────────────────────────
const SubmitReportModal = ({ onClose, dailyProgress, selectedTask, empId, existingReports, onSubmitSuccess }) => {
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [reportText, setReportText]     = useState("");
  const [submitting, setSubmitting]     = useState(false);
  const [error, setError]               = useState("");

  // Filter to past + today only (can't report future)
  const eligibleDays = dailyProgress.filter(
    (d) => getDayStatus(d.date) !== "future"
  );

  const selectedDay = eligibleDays.find((d) => d.date === selectedDate) || eligibleDays[eligibleDays.length - 1];

  // Load existing report text when date changes
  useEffect(() => {
    const existing = existingReports?.find((r) => parseDateToISO(r.report_date) === selectedDate);
    setReportText(existing?.report_text || "");
    setError("");
  }, [selectedDate, existingReports]);

  const existingForDate = existingReports?.find((r) => parseDateToISO(r.report_date) === selectedDate);
  const alreadyReviewed = existingForDate?.status === "reviewed";

  const handleSubmit = async () => {
    if (!reportText.trim()) { setError("Report text cannot be empty."); return; }
    if (reportText.trim().length < 20) { setError("Please write at least 20 characters describing your work."); return; }

    try {
      setSubmitting(true);
      const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
      await axios.post("http://localhost:5000/daily-reports", {
        empId,
        taskId: cleanId,
        reportDate: selectedDate,
        reportText: reportText.trim(),
        progress: selectedDay?.progress || 0,
        workLog: selectedDay?.workLog || "",
        blocker: selectedDay?.blocker || "",
      });
      onSubmitSuccess();
      alert("Report submitted successfully!");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to submit report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 backdrop-blur-sm bg-slate-900/50">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-indigo-50 to-violet-50">
          <div>
            <div className="flex items-center gap-2 font-black text-indigo-900 text-sm">
              <ClipboardList size={16} className="text-indigo-600" />
              Submit Daily Report
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Your TL will review this report</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors">
            <X size={18} className="text-slate-400" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Date selector */}
          <div>
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2 block">
              Select Day to Report
            </label>
            <div className="grid grid-cols-1 gap-2 max-h-36 overflow-y-auto pr-1">
              {eligibleDays.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-4">No eligible days yet.</p>
              ) : (
                [...eligibleDays].reverse().map((day) => {
                  const report = existingReports?.find((r) => parseDateToISO(r.report_date) === day.date);
                  const isSelected = selectedDate === day.date;
                  const status = report?.status || "not_submitted";
                  return (
                    <button
                      key={day.date}
                      onClick={() => setSelectedDate(day.date)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition-all ${
                        isSelected ? "border-indigo-300 bg-indigo-50 ring-2 ring-indigo-200/50" : "border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black ${
                          isSelected ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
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

          {/* Selected day context */}
          {selectedDay && (selectedDay.workLog || selectedDay.blocker) && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">Work Log for {formatDateDisplay(selectedDate)}</p>
              {selectedDay.workLog && (
                <p className="text-[11px] text-slate-600 font-medium">{selectedDay.workLog}</p>
              )}
              {selectedDay.blocker && (
                <p className="text-[11px] text-red-500 font-medium mt-1 flex items-center gap-1">
                  <Zap size={10} /> {selectedDay.blocker}
                </p>
              )}
            </div>
          )}

          {/* TL review comment (if already reviewed) */}
          {alreadyReviewed && existingForDate?.tl_comment && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <p className="text-[10px] font-black uppercase tracking-wider text-emerald-600 mb-1 flex items-center gap-1">
                <MessageSquare size={10} /> TL's Comment
              </p>
              <p className="text-[11px] text-emerald-700 font-medium">{existingForDate.tl_comment}</p>
            </div>
          )}

          {/* Report text area */}
          <div>
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5 block flex items-center gap-1">
              <FileText size={10} className="text-indigo-400" />
              Daily Report
              {alreadyReviewed && <span className="text-emerald-500 normal-case font-semibold ml-1">(Already reviewed — resubmitting will reset status)</span>}
            </label>
            <textarea
              value={reportText}
              onChange={(e) => { setReportText(e.target.value); setError(""); }}
              placeholder={`Summarise what you worked on for ${formatDateDisplay(selectedDate)}. Include any challenges, blockers, and progress made...`}
              maxLength={3000}
              rows={5}
              disabled={alreadyReviewed}
              className={`w-full border px-4 py-3 rounded-xl text-sm text-slate-700 placeholder-slate-300 focus:ring-2 focus:ring-indigo-300 outline-none resize-none transition-all ${
                alreadyReviewed ? "bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed" : "bg-white border-slate-200"
              }`}
            />
            <div className="flex justify-between items-center mt-0.5">
              {error && <p className="text-[11px] text-red-500 font-bold flex items-center gap-1"><AlertCircle size={11} /> {error}</p>}
              <p className="text-[9px] text-slate-300 ml-auto">{reportText.length}/3000</p>
            </div>
          </div>

          {/* Submit */}
          <button
            disabled={submitting || alreadyReviewed || eligibleDays.length === 0}
            onClick={handleSubmit}
            className={`w-full py-3.5 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
              alreadyReviewed
                ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm disabled:opacity-50"
            }`}
          >
            {submitting ? "Submitting..." : alreadyReviewed ? <><CheckSquare size={16} /> Already Reviewed</> : <><SendHorizontal size={16} /> Submit to TL</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────
const Emptask = () => {
  const empId = localStorage.getItem("empId");

  const [tasks, setTasks]                         = useState([]);
  const [selectedTask, setSelectedTask]           = useState(null);
  const [loading, setLoading]                     = useState(true);
  const [isProgressLoading, setIsProgressLoading] = useState(false);
  const [isSubmitting, setIsSubmitting]           = useState(false);
  const [dailyProgress, setDailyProgress]         = useState([]);
  const [isSavedAsComplete, setIsSavedAsComplete] = useState(false);

  const [editingIndex, setEditingIndex]     = useState(-1);
  const [editingValue, setEditingValue]     = useState(0);
  const [editingWorkLog, setEditingWorkLog] = useState("");
  const [editingBlocker, setEditingBlocker] = useState("");
  const [editError, setEditError]           = useState("");

  // Report state
  const [showReportModal, setShowReportModal] = useState(false);
  const [existingReports, setExistingReports] = useState([]);
  const [reportsFetched, setReportsFetched]   = useState(false);

  // Extension state
  const [showExtension, setShowExtension]         = useState(false);
  const [reason, setReason]                       = useState("");
  const [newDate, setNewDate]                     = useState("");
  const [quickExtLoading, setQuickExtLoading]     = useState(false);
  const [quickExtSent, setQuickExtSent]           = useState(false);
  const [extensionDaysUsed, setExtensionDaysUsed] = useState(0);
  const [approvedCount, setApprovedCount]         = useState(0);
  const [extensionsFetched, setExtensionsFetched] = useState(false);

  const hasAutoOpened = useRef({});

  const overallProgress =
    dailyProgress.length > 0
      ? Math.round(dailyProgress.reduce((a, b) => a + (Number(b.progress) || 0), 0) / dailyProgress.length)
      : 0;

  const isLocked         = selectedTask?.status === "Completed";
  const remainingExtDays = MAX_EXTENSION_DAYS - extensionDaysUsed;
  const canRequestMore   = remainingExtDays > 0 && approvedCount < MAX_EXTENSION_REQUESTS;

  const getDaysRemaining = (endDate) => {
    if (!endDate) return null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const end   = new Date(endDate); end.setHours(0, 0, 0, 0);
    return Math.ceil((end - today) / (1000 * 60 * 60 * 24));
  };

  const daysLeft      = getDaysRemaining(selectedTask?.end_date);
  const isOverdue     = daysLeft !== null && daysLeft < 0 && !isLocked;
  const daysOverLimit = extensionDaysUsed > MAX_EXTENSION_DAYS ? extensionDaysUsed - MAX_EXTENSION_DAYS : 0;
  const hasPenalty    = daysOverLimit > 0;

  // Unsubmitted today report indicator
  const todayISO = getTodayISO();
  const todayProgress = dailyProgress.find((d) => d.date === todayISO);
  const todayReport = existingReports?.find((r) => parseDateToISO(r.report_date) === todayISO);
  const hasUnsubmittedToday = todayProgress && todayProgress.progress > 0 && !todayReport;

  // Count pending reports
  const pendingCount  = existingReports?.filter((r) => r.status === "pending").length || 0;
  const reviewedCount = existingReports?.filter((r) => r.status === "reviewed").length || 0;

  // ── Fetch reports ────────────────────────────────────────
  const fetchReports = useCallback(async () => {
    if (!selectedTask) return;
    try {
      const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
      const res = await axios.get(
        `http://localhost:5000/daily-reports/task/${cleanId}/employee/${empId}`
      );
      setExistingReports(Array.isArray(res.data) ? res.data : (res.data?.reports || []));
    } catch {
      setExistingReports([]);
    } finally {
      setReportsFetched(true);
    }
  }, [selectedTask, empId]);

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

  // ── Skeleton generator ───────────────────────────────────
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
          progress: 0, workLog: "", blocker: "",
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
      return found
        ? { ...day, progress: Number(found.progress) || 0, workLog: found.workLog || "", blocker: found.blocker || "" }
        : day;
    });
  };

  // ── Fetch progress ───────────────────────────────────────
  const fetchProgress = useCallback(async () => {
    if (!selectedTask) return;
    setDailyProgress([]); setIsSavedAsComplete(false); setQuickExtSent(false); setIsProgressLoading(true);
    const skeleton = generateDailyProgressSkeleton(selectedTask.start_date, selectedTask.end_date);
    try {
      const cleanId = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
      const url = selectedTask.type === "SUBTASK"
        ? `http://localhost:5000/tasks/daily-progress/subtask/${cleanId}/${empId}`
        : `http://localhost:5000/tasks/daily-progress/task/${cleanId}/${empId}`;
      const res = await axios.get(url);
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
            workLog:  entry.workLog  || "",
            blocker:  entry.blocker  || "",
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
        const res = await axios.get(`http://localhost:5000/tasks/employee/${empId}`);
        setTasks(res.data);
        if (res.data.length > 0) setSelectedTask(res.data[0]);
      } catch (err) { console.error("Task fetch error:", err.message); }
      finally { setLoading(false); }
    };
    if (empId) fetchTasks();
  }, [empId]);

  useEffect(() => { fetchProgress(); },      [fetchProgress]);
  useEffect(() => { fetchExtensionInfo(); }, [fetchExtensionInfo]);
  useEffect(() => { fetchReports(); },       [fetchReports]);

  useEffect(() => {
    setEditingIndex(-1); setEditingValue(0);
    setEditingWorkLog(""); setEditingBlocker(""); setEditError("");
    setExistingReports([]); setReportsFetched(false);
  }, [selectedTask?.id]);

  useEffect(() => {
    if (selectedTask && isOverdue && !isLocked && !hasAutoOpened.current[selectedTask.id]) {
      setShowExtension(true);
      hasAutoOpened.current[selectedTask.id] = true;
    }
  }, [selectedTask, isOverdue, isLocked]);

  // ── Edit handlers ────────────────────────────────────────
  const handleStartEdit = (index, item) => {
    if (isLocked) return;
    setEditingIndex(index); setEditingValue(item.progress);
    setEditingWorkLog(item.workLog || ""); setEditingBlocker(item.blocker || ""); setEditError("");
  };
  const handleCancelEdit = () => {
    setEditingIndex(-1); setEditingValue(0);
    setEditingWorkLog(""); setEditingBlocker(""); setEditError("");
  };
  const handleConfirmEdit = (index) => {
    if (editingValue > 0 && !editingWorkLog.trim()) {
      setEditError("Please describe what you worked on today.");
      return;
    }
    setDailyProgress((prev) =>
      prev.map((item, idx) =>
        idx === index
          ? { ...item, progress: editingValue, workLog: editingWorkLog.trim(), blocker: editingBlocker.trim() }
          : item
      )
    );
    setEditingIndex(-1); setEditingValue(0);
    setEditingWorkLog(""); setEditingBlocker(""); setEditError("");
  };

  // ── Save progress ────────────────────────────────────────
  const handleSave = async () => {
    if (!selectedTask || isLocked) return;
    if (isNaN(overallProgress)) { alert("Progress value is invalid."); return; }
    try {
      setIsSubmitting(true);
      const isSubtask = selectedTask.type === "SUBTASK";
      const cleanId   = selectedTask.id.toString().replace(/^(direct-|subtask-)/, "");
      const taskId    = isSubtask ? (selectedTask.task_id || selectedTask.parent_task_id || cleanId).toString() : cleanId;
      const subTaskId = isSubtask ? cleanId : null;

      const res = await axios.post("http://localhost:5000/tasks/update-daily", {
        empId, taskId, subTaskId, dailyProgress, overallProgress,
      });

      if (res.data.success) {
        window.dispatchEvent(new Event("taskUpdated"));
        await refreshTasks();
        setTimeout(() => window.dispatchEvent(new Event("taskUpdated")), 300);
        if (overallProgress === 100) {
          setIsSavedAsComplete(true);
          alert("Progress saved and locked! 🏆");
        } else {
          alert("Progress saved!");
        }
      }
    } catch (err) {
      console.error(err);
      alert("Error saving progress. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const refreshTasks = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/tasks/employee/${empId}`);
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
    if (approvedCount >= MAX_EXTENSION_REQUESTS) { alert(`Max ${MAX_EXTENSION_REQUESTS} extension requests reached.`); return; }
    if (extensionDaysUsed >= MAX_EXTENSION_DAYS) { alert(`Max ${MAX_EXTENSION_DAYS} extension days reached. Penalty applied.`); return; }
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
    if (approvedCount >= MAX_EXTENSION_REQUESTS) { alert(`Max ${MAX_EXTENSION_REQUESTS} extension requests reached.`); setShowExtension(false); return; }
    const daysReq = Math.ceil((new Date(newDate) - new Date(selectedTask.end_date)) / (1000 * 60 * 60 * 24));
    if (extensionDaysUsed + daysReq > MAX_EXTENSION_DAYS) {
      const allowed = MAX_EXTENSION_DAYS - extensionDaysUsed;
      if (allowed <= 0) { alert(`Max ${MAX_EXTENSION_DAYS} days reached.`); setShowExtension(false); return; }
      if (!window.confirm(`Only ${allowed} day(s) remain within limit. Exceeding will apply a penalty. Continue?`)) return;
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
                  setExistingReports([]); setReportsFetched(false);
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

                {/* Report summary pill */}
                {reportsFetched && existingReports.length > 0 && (
                  <div className="p-3 rounded-xl border bg-indigo-50 border-indigo-100">
                    <p className="text-[10px] uppercase font-black tracking-wider text-indigo-600 mb-1.5 flex items-center gap-1">
                      <ClipboardList size={10} /> Daily Reports
                    </p>
                    <div className="flex gap-2">
                      <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-full">
                        <Clock size={9} /> {pendingCount} Pending
                      </span>
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full">
                        <CheckSquare size={9} /> {reviewedCount} Reviewed
                      </span>
                    </div>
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

            {/* How to edit guide */}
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

              {/* Today report nudge */}
              {hasUnsubmittedToday && !isLocked && (
                <div className="mx-4 sm:mx-6 mt-4 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ClipboardList size={15} className="text-indigo-500 shrink-0" />
                    <p className="text-xs font-bold text-indigo-700">
                      You have logged progress today — submit your daily report for TL review.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowReportModal(true)}
                    className="shrink-0 text-[11px] font-black text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-lg transition-all"
                  >
                    Submit Now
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

              <div className="p-4 sm:p-5 max-h-[600px] overflow-y-auto">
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
                        const dayReport    = existingReports?.find((r) => parseDateToISO(r.report_date) === item.date);
                        const reportStatus = dayReport?.status || (status !== "future" && item.progress > 0 ? "not_submitted" : null);

                        return (
                          <div
                            key={`${selectedTask?.id}-${index}`}
                            className={`flex flex-col gap-2 p-4 rounded-xl border transition-all duration-200 ${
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
                                    {reportStatus && <ReportStatusBadge status={reportStatus} />}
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
                                      onClick={() => handleStartEdit(index, item)}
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

                            {/* TL Comment on reviewed report */}
                            {dayReport?.status === "reviewed" && dayReport?.tl_comment && (
                              <div className="mt-1 flex items-start gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-100">
                                <MessageSquare size={11} className="text-emerald-500 mt-0.5 shrink-0" />
                                <div>
                                  <p className="text-[9px] font-black uppercase text-emerald-500 tracking-wider mb-0.5">TL Comment</p>
                                  <p className="text-[11px] text-emerald-700 font-medium">{dayReport.tl_comment}</p>
                                </div>
                              </div>
                            )}

                            {!isRowEditing && (item.workLog || item.blocker) && (
                              <WorkLogPreview workLog={item.workLog} blocker={item.blocker} />
                            )}

                            {isRowEditing && (
                              <>
                                <EditPanel
                                  editingValue={editingValue}
                                  onProgressChange={(v) => { setEditingValue(v); setEditError(""); }}
                                  workLog={editingWorkLog}
                                  onWorkLogChange={(v) => { setEditingWorkLog(v); setEditError(""); }}
                                  blocker={editingBlocker}
                                  onBlockerChange={setEditingBlocker}
                                />
                                {editError && (
                                  <p className="text-[11px] text-red-500 font-bold flex items-center gap-1 mt-1">
                                    <AlertCircle size={11} /> {editError}
                                  </p>
                                )}
                              </>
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
              <div className="p-4 sm:p-5 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
                <button
                  disabled={isSubmitting || !selectedTask || isLocked || isProgressLoading}
                  onClick={handleSave}
                  className={`flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold transition-all ${
                    isLocked ? "bg-emerald-100 text-emerald-700 cursor-not-allowed" : "bg-slate-900 hover:bg-black text-white disabled:opacity-50"
                  }`}
                >
                  {isLocked ? <><Lock size={16} /> Task Completed</> : isSubmitting ? "Saving..." : <><Save size={16} /> Save Progress</>}
                </button>

                {/* Submit Report button */}
                {!isLocked && (
                  <button
                    onClick={() => setShowReportModal(true)}
                    disabled={!selectedTask || isProgressLoading || dailyProgress.length === 0}
                    className="flex-1 relative flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3.5 rounded-xl font-bold transition-all disabled:opacity-50"
                  >
                    <ClipboardList size={16} />
                    Submit Report
                    {hasUnsubmittedToday && (
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 border-2 border-white" />
                    )}
                  </button>
                )}

                {!isLocked && (
                  <button
                    onClick={() => {
                      if (!canRequestMore && approvedCount >= MAX_EXTENSION_REQUESTS) { alert(`Max ${MAX_EXTENSION_REQUESTS} requests reached.`); return; }
                      if (extensionDaysUsed >= MAX_EXTENSION_DAYS) { alert(`Max ${MAX_EXTENSION_DAYS} days reached. Penalty applied.`); return; }
                      setShowExtension(true);
                    }}
                    disabled={!selectedTask || isProgressLoading}
                    className={`flex-1 flex items-center justify-center gap-2 border px-6 py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 ${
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

        {/* Submit Report Modal */}
        {showReportModal && (
          <SubmitReportModal
            onClose={() => setShowReportModal(false)}
            dailyProgress={dailyProgress}
            selectedTask={selectedTask}
            empId={empId}
            existingReports={existingReports}
            onSubmitSuccess={() => {
              setShowReportModal(false);
              fetchReports();
            }}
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

export default Emptask;