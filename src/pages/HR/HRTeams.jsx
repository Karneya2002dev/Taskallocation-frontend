import React, { useState, useEffect } from 'react';
import {
  Users, Pencil, Trash2, ShieldCheck,
  CheckCircle2, LayoutGrid, UserPlus, X, Search,
  ChevronLeft, ChevronRight, Eye, Mail, Hash,
  Crown, UserCheck, ArrowUpDown
} from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const ITEMS_PER_PAGE = 6;

const HRTeams = () => {
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [membersList, setMembersList]         = useState([]);
  const [teams, setTeams]                     = useState([]);
  const [teamName, setTeamName]               = useState('');
  const [teamLeader, setTeamLeader]           = useState('');
  const [editTeamId, setEditTeamId]           = useState(null);
  const [isModalOpen, setIsModalOpen]         = useState(false);
  const [isViewOpen, setIsViewOpen]           = useState(false);
  const [viewTeam, setViewTeam]               = useState(null);
  const [search, setSearch]                   = useState('');
  const [currentPage, setCurrentPage]         = useState(1);

  // ── data fetching ──────────────────────────────────────────
  const fetchMembers = async () => {
    try { const res = await axios.get('http://localhost:5000/users'); setMembersList(res.data); }
    catch (err) { console.error("Failed to fetch members", err); }
  };
  const fetchTeams = async () => {
    try { const res = await axios.get('http://localhost:5000/teams'); setTeams(res.data); }
    catch (err) { console.error("Failed to fetch teams", err); }
  };
  useEffect(() => { fetchMembers(); fetchTeams(); }, []);

  // ── helpers ────────────────────────────────────────────────
  const toggleMember = (empId) =>
    setSelectedMembers(prev =>
      prev.includes(empId) ? prev.filter(id => id !== empId) : [...prev, empId]
    );

  const handleCreateOrUpdate = async () => {
    if (!teamName.trim())          { alert("⚠️ Team name is required");            return; }
    if (!teamLeader)               { alert("⚠️ Please select a Team Leader");       return; }
    if (!selectedMembers.length)   { alert("⚠️ Select at least one team member");  return; }
    try {
      const payload = { name: teamName.trim(), leader: teamLeader, members: selectedMembers };
      if (editTeamId) {
        await axios.put(`http://localhost:5000/teams/${editTeamId}`, payload);
        alert("✅ Team updated successfully!");
      } else {
        await axios.post('http://localhost:5000/teams', payload);
        alert("✅ Team created successfully!");
      }
      closeModal(); fetchTeams();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "❌ Something went wrong");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("⚠️ Are you sure you want to delete this team?")) return;
    try {
      await axios.delete(`http://localhost:5000/teams/${id}`);
      alert("🗑️ Team deleted successfully!");
      fetchTeams();
      // reset page if current page becomes empty
      const newTotal = teams.length - 1;
      const maxPage  = Math.ceil(newTotal / ITEMS_PER_PAGE) || 1;
      if (currentPage > maxPage) setCurrentPage(maxPage);
    } catch (err) { console.error(err); alert("❌ Delete failed"); }
  };

  const handleEdit = (team) => {
    setEditTeamId(team.id);
    setTeamName(team.name);
    setTeamLeader(team.leader_empId);
    setSelectedMembers(team.members.map(m => m.empId));
    setIsModalOpen(true);
  };

  const handleView = (team) => { setViewTeam(team); setIsViewOpen(true); };

  const closeModal = () => {
    setTeamName(''); setTeamLeader('');
    setSelectedMembers([]); setEditTeamId(null);
    setIsModalOpen(false);
  };

  const closeView = () => { setIsViewOpen(false); setViewTeam(null); };

  // ── filtered + paginated ───────────────────────────────────
  const filteredTeams = teams.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    (t.leaderName || '').toLowerCase().includes(search.toLowerCase())
  );
  const totalPages  = Math.max(1, Math.ceil(filteredTeams.length / ITEMS_PER_PAGE));
  const safePage    = Math.min(currentPage, totalPages);
  const pagedTeams  = filteredTeams.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const handleSearch = (val) => { setSearch(val); setCurrentPage(1); };

  // ── avatar colours ─────────────────────────────────────────
  const avatarColors = [
    'bg-blue-500','bg-violet-500','bg-emerald-500',
    'bg-amber-500','bg-rose-500','bg-cyan-500',
  ];

  // ── page range helper ──────────────────────────────────────
  const getPageNums = () => {
    const pages = [];
    const delta = 1;
    const left  = safePage - delta;
    const right = safePage + delta;
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= left && i <= right)) pages.push(i);
      else if (i === left - 1 || i === right + 1) pages.push('...');
    }
    return pages;
  };

  return (
    <div className="min-h-screen bg-[#f0f2f5] p-4 md:p-6 lg:p-8">

      {/* ── PAGE HEADER ─────────────────────────────────── */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1a2035] tracking-tight">Team Management</h1>
            <p className="text-sm text-slate-500 mt-0.5">Manage your organization's teams and members</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 bg-[#4f8ef7] hover:bg-blue-600 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-blue-500/25 transition-all text-sm font-semibold active:scale-[0.98]"
          >
            <UserPlus size={16} /> New Team
          </button>
        </div>
      </div>

      {/* ── STAT CARDS ──────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
        {[
  {
    label: 'Total Teams',
    value: teams.length,
    color: 'from-[#4f8ef7] to-[#6366f1]',
    icon: <LayoutGrid size={24} />,
  },
  {
    label: 'Total Team Leaders',
    value: membersList.filter(m => m.role === 'TL').length,
    color: 'from-[#a78bfa] to-[#7c3aed]',
    icon: <Crown size={24} />,
  },
  {
    label: 'Total Members',
    value: membersList.filter(m => m.role === 'EMPLOYEE').length,
    color: 'from-[#34d399] to-[#059669]',
    icon: <Users size={24} />,
  },
].map(card => (
          <div key={card.label} className={`bg-gradient-to-br ${card.color} rounded-2xl p-4 text-white shadow-lg`}>
            <div className="text-2xl mb-1">{card.icon}</div>
            <div className="text-2xl font-bold leading-none">{card.value}</div>
            <div className="text-xs text-white/75 font-medium mt-1">{card.label}</div>
          </div>
        ))}
      </div>

      {/* ── MAIN TABLE CARD ─────────────────────────────── */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">

        {/* Table toolbar */}
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <Users size={16} className="text-[#4f8ef7]" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#1a2035]">All Teams</h2>
              <p className="text-[10px] text-slate-400 font-medium">{filteredTeams.length} teams</p>
            </div>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Search teams..."
              className="pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/10 outline-none w-48 transition-all font-medium text-slate-700 placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* ── Desktop Table ── */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80">
                {['#','Team','Leader','Members','Size','Actions'].map(h => (
                  <th key={h} className={`px-6 py-3.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest ${h==='Actions'?'text-right':''}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {pagedTeams.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center">
                        <Users size={20} className="text-slate-400" />
                      </div>
                      <p className="text-sm font-semibold text-slate-400">No teams found</p>
                      <p className="text-xs text-slate-300">Create your first team to get started</p>
                    </div>
                  </td>
                </tr>
              ) : pagedTeams.map((team, idx) => (
                <tr key={team.id} className="hover:bg-blue-50/30 transition-colors group">
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold text-slate-300">#{String((safePage-1)*ITEMS_PER_PAGE+idx+1).padStart(2,'0')}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-200">
                        <LayoutGrid size={15} className="text-white" />
                      </div>
                      <span className="font-bold text-[#1a2035] text-sm">{team.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-violet-100 rounded-full flex items-center justify-center">
                        <ShieldCheck size={12} className="text-violet-600" />
                      </div>
                      <span className="text-sm font-semibold text-slate-700">{team.leaderName || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      {team.members?.slice(0,4).map((m,i) => (
                        <div key={i} title={m.name}
                          className={`w-7 h-7 ${avatarColors[i%avatarColors.length]} rounded-full flex items-center justify-center text-white text-[10px] font-bold border-2 border-white -ml-1 first:ml-0 shadow-sm`}>
                          {m.name?.charAt(0).toUpperCase()}
                        </div>
                      ))}
                      {team.members?.length > 4 && (
                        <div className="w-7 h-7 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 text-[9px] font-bold border-2 border-white -ml-1">
                          +{team.members.length-4}
                        </div>
                      )}
                      {(!team.members||!team.members.length) &&
                        <span className="text-xs text-slate-300 font-medium">No members</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 bg-blue-50 text-[#4f8ef7] text-[10px] font-bold px-2.5 py-1 rounded-full">
                      <Users size={10} /> {team.members?.length||0}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => handleView(team)}
                        className="p-2 rounded-lg hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 transition-colors" title="View">
                        <Eye size={14} />
                      </button>
                      <button onClick={() => handleEdit(team)}
                        className="p-2 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-[#4f8ef7] transition-colors" title="Edit">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => handleDelete(team.id)}
                        className="p-2 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-colors" title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ── Mobile Cards ── */}
        <div className="md:hidden divide-y divide-slate-50">
          {pagedTeams.map(team => (
            <div key={team.id} className="p-5">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-200">
                    <LayoutGrid size={16} className="text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#1a2035] text-sm">{team.name}</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <ShieldCheck size={11} className="text-violet-500" />
                      <span className="text-xs font-semibold text-slate-500">{team.leaderName||'No Leader'}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => handleView(team)} className="p-2 rounded-lg hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 transition-colors"><Eye size={14}/></button>
                  <button onClick={() => handleEdit(team)} className="p-2 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-[#4f8ef7] transition-colors"><Pencil size={14}/></button>
                  <button onClick={() => handleDelete(team.id)} className="p-2 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-colors"><Trash2 size={14}/></button>
                </div>
              </div>
              <div className="flex items-center gap-1 flex-wrap">
                {team.members?.slice(0,5).map((m,i) => (
                  <div key={i} className={`w-7 h-7 ${avatarColors[i%avatarColors.length]} rounded-full flex items-center justify-center text-white text-[10px] font-bold border-2 border-white shadow-sm`} title={m.name}>
                    {m.name?.charAt(0).toUpperCase()}
                  </div>
                ))}
                {team.members?.length > 5 &&
                  <span className="text-[10px] font-bold text-slate-400 ml-1">+{team.members.length-5} more</span>}
              </div>
            </div>
          ))}
        </div>

        {/* ── PAGINATION ─────────────────────────────────── */}
        {filteredTeams.length > 0 && (
          <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Info */}
            <p className="text-xs text-slate-400 font-medium">
              Showing <span className="font-bold text-slate-600">{(safePage-1)*ITEMS_PER_PAGE+1}</span>–
              <span className="font-bold text-slate-600">{Math.min(safePage*ITEMS_PER_PAGE, filteredTeams.length)}</span> of{' '}
              <span className="font-bold text-slate-600">{filteredTeams.length}</span> teams
            </p>

            {/* Controls */}
            <div className="flex items-center gap-1">
              {/* Prev */}
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p-1))}
                disabled={safePage === 1}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft size={14} /> Prev
              </button>

              {/* Page numbers */}
              <div className="flex items-center gap-1 mx-1">
                {getPageNums().map((p, i) =>
                  p === '...'
                    ? <span key={`dots-${i}`} className="w-8 text-center text-xs text-slate-400 font-bold">…</span>
                    : <button
                        key={p}
                        onClick={() => setCurrentPage(p)}
                        className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                          safePage === p
                            ? 'bg-[#4f8ef7] text-white shadow-md shadow-blue-500/25'
                            : 'text-slate-500 hover:bg-slate-100'
                        }`}
                      >{p}</button>
                )}
              </div>

              {/* Next */}
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p+1))}
                disabled={safePage === totalPages}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════
          VIEW MODAL
      ══════════════════════════════════════════ */}
      <AnimatePresence>
        {isViewOpen && viewTeam && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#1a2035]/70 backdrop-blur-sm"
              onClick={closeView}
            />
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="bg-white w-full max-w-lg rounded-2xl relative z-10 shadow-2xl overflow-hidden"
            >
              {/* View Header */}
              <div className="relative bg-gradient-to-r from-[#4f8ef7] to-[#6366f1] px-6 pt-8 pb-14">
                <button onClick={closeView}
                  className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors">
                  <X size={16} />
                </button>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/15 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shadow-xl">
                    <LayoutGrid size={24} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-white tracking-tight">{viewTeam.name}</h2>
                    <p className="text-blue-100 text-xs font-medium mt-0.5">
                      {viewTeam.members?.length + 1 || 0} members · Team #{viewTeam.id}
                    </p>
                  </div>
                </div>
              </div>

              {/* Floating stat pills */}
              {/* <div className="flex gap-3 px-6 -mt-6 mb-6">
                {[
  {
    label: 'Total Members',
    value: (viewTeam.members?.length || 0) + 1,
    color: 'bg-blue-500'
  },
  {
    label: 'Leader',
    value: '1',
    color: 'bg-violet-500'
  },
].map(s => (
                  <div key={s.label} className="flex-1 bg-white rounded-xl shadow-lg shadow-slate-200/60 border border-slate-100 px-3 py-2.5 text-center">
                    <div className="flex items-center justify-center gap-1 mb-0.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${s.color}`} />
                      <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">{s.label}</span>
                    </div>
                    <p className="text-sm font-black text-[#1a2035]">{s.value}</p>
                  </div>
                ))}
              </div> */}

              <div className="px-10 pb-6 space-y-5 max-h-[55vh] overflow-y-auto">

                {/* Team Leader */}
                <div className="pt-4">
                  <p className="text-[9px] font-black top-5 uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-1.5">
                    <Crown size={10} /> Team Leader
                  </p>
                  <div className="flex items-center gap-3 bg-violet-50 border border-violet-100 rounded-xl px-4 py-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center text-white font-black text-sm shadow-md shadow-violet-200">
                      {viewTeam.leaderName?.charAt(0).toUpperCase() || 'L'}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[#1a2035]">{viewTeam.leaderName || 'N/A'}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <ShieldCheck size={11} className="text-violet-500" />
                        <span className="text-[10px] font-semibold text-violet-600">Team Leader</span>
                      </div>
                    </div>
                    <div className="ml-auto">
                      <span className="bg-violet-100 text-violet-700 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">TL</span>
                    </div>
                  </div>
                </div>

                {/* Members list */}
                <div>
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-1.5">
                    <Users size={10} /> Team Members ({viewTeam.members?.length || 0})
                  </p>
                  <div className="space-y-2">
                    {viewTeam.members?.length ? viewTeam.members.map((m, i) => (
                      <div key={m.empId || i}
                        className="flex items-center gap-3 bg-slate-50 hover:bg-blue-50/50 border border-slate-100 rounded-xl px-4 py-2.5 transition-colors">
                        <div className={`w-8 h-8 ${avatarColors[i % avatarColors.length]} rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm`}>
                          {m.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-xs text-[#1a2035] truncate">{m.name}</p>
                          {m.email && (
                            <div className="flex items-center gap-1 mt-0.5">
                              <Mail size={9} className="text-slate-400" />
                              <span className="text-[10px] text-slate-400 truncate">{m.email}</span>
                            </div>
                          )}
                        </div>
                        {m.empId && (
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <Hash size={9} className="text-slate-400" />
                            <span className="text-[10px] font-bold text-slate-400">{m.empId}</span>
                          </div>
                        )}
                        <span className="bg-blue-50 text-[#4f8ef7] text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0">EMP</span>
                      </div>
                    )) : (
                      <div className="text-center py-8 text-slate-400">
                        <Users size={28} className="mx-auto mb-2 opacity-30" />
                        <p className="text-xs font-semibold">No members in this team</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* View Footer */}
              <div className="px-6 pb-6 flex gap-3 border-t border-slate-100 pt-4">
                <button onClick={closeView}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-sm font-semibold transition-all">
                  Close
                </button>
                <button
                  onClick={() => { closeView(); handleEdit(viewTeam); }}
                  className="flex-1 py-2.5 bg-[#4f8ef7] hover:bg-blue-600 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2">
                  <Pencil size={14} /> Edit Team
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════
          CREATE / EDIT MODAL
      ══════════════════════════════════════════ */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#1a2035]/70 backdrop-blur-sm"
              onClick={closeModal}
            />
            <motion.div
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="bg-white w-full sm:max-w-md rounded-2xl relative z-10 shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex justify-between items-center px-6 py-5 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-[#1a2035]">
                    {editTeamId ? 'Edit Team' : 'Create New Team'}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {editTeamId ? 'Update team details below' : 'Fill in the details to create a team'}
                  </p>
                </div>
                <button onClick={closeModal} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors">
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5 block">Team Name</label>
                  <input
                    value={teamName}
                    onChange={e => setTeamName(e.target.value)}
                    placeholder="e.g. Alpha Squad"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#4f8ef7] focus:ring-4 focus:ring-blue-500/5 outline-none text-sm font-medium text-slate-800 placeholder:text-slate-400 transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5 block">Team Leader</label>
                  <select
                    value={teamLeader}
                    onChange={e => setTeamLeader(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#4f8ef7] focus:ring-4 focus:ring-blue-500/5 outline-none text-sm font-medium text-slate-800 transition-all appearance-none cursor-pointer"
                  >
                    <option value="">Select Leader</option>
                    {membersList.filter(m => m.role === 'TL').map(tl => (
                      <option key={tl.empId} value={tl.empId}>{tl.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5 block">
                    Team Members ({selectedMembers.length} selected)
                  </label>
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <div className="max-h-[180px] overflow-y-auto divide-y divide-slate-50">
                      {membersList.filter(m => m.role === 'EMPLOYEE').map(member => {
                        const isSel = selectedMembers.includes(member.empId);
                        return (
                          <div
                            key={member.empId}
                            onClick={() => toggleMember(member.empId)}
                            className={`flex justify-between items-center px-4 py-3 cursor-pointer text-sm font-medium transition-colors ${
                              isSel ? 'bg-blue-50 text-[#4f8ef7]' : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                                isSel ? 'bg-[#4f8ef7] text-white' : 'bg-slate-200 text-slate-500'
                              }`}>
                                {member.name?.charAt(0).toUpperCase()}
                              </div>
                              {member.name}
                            </div>
                            {isSel && <CheckCircle2 size={16} className="text-[#4f8ef7]" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 pb-6 flex gap-3">
                <button onClick={closeModal}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-sm font-semibold transition-all">
                  Cancel
                </button>
                <button onClick={handleCreateOrUpdate}
                  className="flex-1 py-3 bg-[#4f8ef7] hover:bg-blue-600 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-500/20">
                  {editTeamId ? 'Save Changes' : 'Create Team'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default HRTeams;