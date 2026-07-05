import React, { useEffect, useState } from "react";
import axios from "axios";
import { Users, ShieldCheck, X, Award, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const TlTeam = () => {
  const [teamName, setTeamName] = useState("");
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [performance, setPerformance] = useState(null);
  const [loadingPerf, setLoadingPerf] = useState(false);

  const empId = localStorage.getItem("empId");

  useEffect(() => {
    if (empId) fetchTeam();
  }, [empId]);

  const fetchTeam = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/teams");
      const myTeam = res.data?.find((team) => String(team.leader_empId) === String(empId));
      if (!myTeam) {
        setMembers([]);
        return;
      }
      setTeamName(myTeam.name || "My Team");
      setMembers((myTeam.members || []).map((m) => ({
        name: m.name || "Unknown",
        empId: m.empId,
        role: "Team Member",
      })));
    } catch (err) { 
      console.error(err); 
    } finally { 
      setLoading(false); 
    }
  };

  const fetchPerformance = async (emp) => {
    setLoadingPerf(true);
    setSelectedEmp(emp);
    try {
      const res = await axios.get(`http://localhost:5000/employee/performance/${emp.empId}`);
      setPerformance(res.data);
    } catch (err) { 
      setPerformance(null); 
    } finally { 
      setLoadingPerf(false); 
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 lg:p-10">
      {/* Header */}
      <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">{teamName}</h1>
          <div className="flex items-center gap-2 mt-2 text-slate-500 font-medium">
            <Users size={16} /> <span>{members.length} Active Members</span>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
          <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600"><ShieldCheck size={20} /></div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Team Leader ID</p>
            <p className="font-bold text-slate-800">{empId}</p>
          </div>
        </div>
      </header>

      {/* List / Table Layout */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                <th className="py-5 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider">Member Details</th>
                <th className="py-5 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider hidden sm:table-cell">Employee ID</th>
                <th className="py-5 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider hidden md:table-cell">Role</th>
                <th className="py-5 px-6 text-xs font-bold text-slate-400 uppercase tracking-wider text-right pr-8">Performance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.length === 0 && !loading ? (
                <tr>
                  <td colSpan="4" className="text-center py-10 text-sm text-slate-400 font-medium">No team members found</td>
                </tr>
              ) : (
                members.map((m, i) => (
                  <motion.tr 
                    key={m.empId}
                    initial={{ opacity: 0, x: -15 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    transition={{ delay: i * 0.06, duration: 0.3 }}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-black text-base shadow-md shadow-indigo-100 group-hover:scale-105 transition-transform">
                          {m.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm">{m.name}</h3>
                          <p className="text-[11px] text-indigo-500 font-semibold uppercase sm:hidden mt-0.5">{m.role}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-6 text-sm font-semibold text-slate-500 hidden sm:table-cell">
                      {m.empId}
                    </td>

                    <td className="py-4 px-6 hidden md:table-cell">
                      <span className="text-xs text-indigo-600 bg-indigo-50 font-bold uppercase tracking-wider px-2.5 py-1 rounded-md">
                        {m.role}
                      </span>
                    </td>

                    <td className="py-4 px-6 text-right pr-8">
                      <button 
                        onClick={() => fetchPerformance(m)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-indigo-600 transition-colors shadow-sm"
                      >
                        Analytics <ChevronRight size={14} />
                      </button>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Insights Modal */}
      <AnimatePresence>
        {selectedEmp && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={() => setSelectedEmp(null)} />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white w-full max-w-lg rounded-3xl p-8 shadow-2xl relative z-10">
              <button onClick={() => setSelectedEmp(null)} className="absolute top-6 right-6 p-2 bg-slate-100 rounded-full hover:bg-slate-200"><X size={16} /></button>
              
              <h2 className="text-2xl font-black text-slate-900 mb-6">{selectedEmp.name}'s Insights</h2>
              
              {loadingPerf ? <div className="text-center py-10 text-sm text-slate-400 font-medium">Loading...</div> : performance ? (
                <div className="space-y-6">
                  {/* Expanded Completion Card (No KPI) */}
                  <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Average Completion</p>
                      <p className="text-3xl font-black text-slate-900">{performance.avgProgress}%</p>
                    </div>
                    <div className="text-emerald-500 bg-emerald-50 p-3 rounded-xl">
                      <Award size={24} />
                    </div>
                  </div>

                  {/* Recent Activity Section */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">Recent Activity</p>
                    <div className="space-y-2">
                       {performance.tasks?.slice(0, 3).map((t, idx) => (
                         <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-xl text-sm border border-slate-100 shadow-sm">
                           <span className="font-semibold text-slate-700">{t.title}</span>
                           <span className="text-indigo-600 font-bold bg-indigo-50/50 px-2.5 py-1 rounded-lg text-xs">{t.progress}%</span>
                         </div>
                       ))}
                    </div>
                  </div>
                </div>
              ) : <p className="text-center py-10 text-sm text-slate-400">No data found.</p>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TlTeam;