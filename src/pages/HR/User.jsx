import React, { useState, useEffect } from 'react';
import {
  Plus, ChevronDown, Eye, Pencil, Trash2, Mail, User as UserIcon,
  X, Search, Shield, Users, AlertCircle, CheckCircle2, Crown,
  ChevronLeft, ChevronRight, Menu
} from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const ITEMS_PER_PAGE_OPTIONS = [5, 10, 20];

const HRUsers = () => {
  const [isModalOpen, setIsModalOpen]           = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [selectedRole, setSelectedRole]         = useState('Employee');
  const [users, setUsers]                       = useState([]);
  const [filterRole, setFilterRole]             = useState('ALL');
  const [form, setForm]                         = useState({ name: '', email: '', designation: '', id: null });
  const [mode, setMode]                         = useState('create');
  const [credentials, setCredentials]           = useState([]);
  const [copiedId, setCopiedId]                 = useState(null);
  const [search, setSearch]                     = useState('');
  const [loading, setLoading]                   = useState(false);
  const [searchOpen, setSearchOpen]             = useState(false);

  const [currentPage, setCurrentPage]   = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const [errors, setErrors]           = useState({});
  const [emailStatus, setEmailStatus] = useState(null);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/users');
      setUsers(
        res.data
          .filter(u => u.role !== 'HR')
          .sort((a, b) => {
            const getNumber = id => parseInt(id.replace(/[A-Z]/g, ''));
            return getNumber(b.empId) - getNumber(a.empId);
          })
      );
    } catch (err) { console.error('Fetch failed', err); }
  };

  useEffect(() => { fetchUsers(); }, []);
  useEffect(() => { setCurrentPage(1); }, [filterRole, search, itemsPerPage]);

  // ── Validation ─────────────────────────────────────────────────────────────
  const validateField = (name, value) => {
    if (name === 'name') {
      if (!value.trim())            return 'Full name is required.';
      if (value.trim().length < 2)  return 'Name must be at least 2 characters.';
    }
    if (name === 'email') {
      if (!value.trim())                                              return 'Email is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))          return 'Enter a valid email address.';
    }
    if (name === 'designation' && !value.trim())                      return 'Designation is required.';
    return '';
  };

  const checkEmailDuplicate = (email, currentEmpId = null) => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) { setEmailStatus(null); return; }
    setEmailStatus('checking');
    setTimeout(() => {
      const dup = users.find(u => u.email?.toLowerCase() === trimmed && u.empId !== currentEmpId);
      setEmailStatus(dup ? 'taken' : 'available');
    }, 300);
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
    if (name === 'email') checkEmailDuplicate(value, form.id);
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    const nameErr  = validateField('name', form.name);
    const emailErr = validateField('email', form.email);
    const deskErr  = validateField('designation', form.designation);
    setErrors({ name: nameErr, email: emailErr, designation: deskErr });
    if (nameErr || emailErr || deskErr)      return;
    if (emailStatus === 'taken')             { setErrors(p => ({ ...p, email: 'This email is already registered.' })); return; }
    if (emailStatus === 'checking')          return;

    try {
      setLoading(true);
      if (mode === 'edit') {
        if (!window.confirm('Update this user?')) { setLoading(false); return; }
        await axios.put(`http://localhost:5000/users/${form.id}`, {
          name: form.name.trim(), email: form.email.trim(), designation: form.designation.trim(),
          role: selectedRole === 'Team Leader' ? 'TL' : 'EMPLOYEE',
        });
        alert('✅ User updated successfully');
      } else {
        const res = await axios.post('http://localhost:5000/users', {
          name: form.name.trim(), email: form.email.trim(), designation: form.designation.trim(),
          role: selectedRole === 'Team Leader' ? 'TL' : 'EMPLOYEE',
        });
        setCredentials(p => [...p, { empId: res.data.empId, email: form.email, password: res.data.generatedPassword, role: selectedRole === 'Team Leader' ? 'TEAM LEADER' : 'EMPLOYEE' }]);
        alert('✅ User created successfully');
      }
      await fetchUsers();
      closeModal();
    } catch (err) {
      const msg = err.response?.data?.message || '';
      if (msg.toLowerCase().includes('email')) {
        setErrors(p => ({ ...p, email: 'This email is already registered.' }));
        setEmailStatus('taken');
      } else { alert(msg || 'Action failed ❌'); }
    } finally { setLoading(false); }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async id => {
    if (!window.confirm('Delete this user?')) return;
    try { await axios.delete(`http://localhost:5000/users/${id}`); fetchUsers(); }
    catch { alert('Delete failed ❌'); }
  };

  // ── Modal helpers ──────────────────────────────────────────────────────────
  const openModal = (type, user = null) => {
    setMode(type); setIsModalOpen(true); setErrors({}); setEmailStatus(null);
    if (user) {
      setForm({ name: user.name, email: user.email, designation: user.designation || '', id: user.empId });
      setSelectedRole(user.role === 'TL' ? 'Team Leader' : 'Employee');
    } else {
      setForm({ name: '', email: '', designation: '', id: null });
      setSelectedRole('Employee');
    }
  };

  const closeModal = () => { setIsModalOpen(false); setRoleDropdownOpen(false); setErrors({}); setEmailStatus(null); };

  // ── Filter & paginate ──────────────────────────────────────────────────────
  const filteredUsers = users
    .filter(u => filterRole === 'ALL' ? true : filterRole === 'TL' ? u.role === 'TL' : u.role === 'EMPLOYEE')
    .filter(u =>
      !search ||
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.empId?.toLowerCase().includes(search.toLowerCase())
    );

  const totalPages     = Math.max(1, Math.ceil(filteredUsers.length / itemsPerPage));
  const safePage       = Math.min(currentPage, totalPages);
  const startIndex     = (safePage - 1) * itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage);
  const goToPage       = page => setCurrentPage(Math.max(1, Math.min(page, totalPages)));

  const getPageNumbers = () => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages = [];
    if (safePage <= 3)               pages.push(1, 2, 3, '...', totalPages);
    else if (safePage >= totalPages - 2) pages.push(1, '...', totalPages - 2, totalPages - 1, totalPages);
    else                             pages.push(1, '...', safePage - 1, safePage, safePage + 1, '...', totalPages);
    return pages;
  };

  const avatarColors = ['bg-blue-500', 'bg-violet-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-cyan-500'];

  const EmailStatusIcon = () => {
    if (emailStatus === 'checking')  return <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />;
    if (emailStatus === 'taken')     return <AlertCircle size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-rose-500" />;
    if (emailStatus === 'available') return <CheckCircle2 size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-500" />;
    return null;
  };

  const emailBorderClass =
    emailStatus === 'taken'     ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-500/5' :
    emailStatus === 'available' ? 'border-emerald-400 focus:border-emerald-400 focus:ring-emerald-500/5' :
    errors.email                ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-500/5' :
    'border-slate-200 focus:border-[#4f8ef7] focus:ring-blue-500/5';

  return (
    <div className="min-h-screen bg-[#f0f2f5] p-3 sm:p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">

        {/* ── PAGE HEADER ─────────────────────────────────────────────────── */}
        <div className="mb-5 sm:mb-8">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1a2035] tracking-tight truncate">
                User Management
              </h1>
              <p className="text-sm sm:text-base text-slate-600 font-medium mt-0.5">
                {users.length} total members
              </p>
            </div>
            <button
              onClick={() => openModal('create')}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-[#4f8ef7] hover:bg-blue-600 text-white px-3.5 sm:px-6 py-2.5 sm:py-3 rounded-xl shadow-lg shadow-blue-500/25 transition-all text-sm sm:text-base font-semibold active:scale-[0.98] flex-shrink-0"
            >
              <Plus size={16} className="sm:w-[18px] sm:h-[18px]" />
              <span className="hidden xs:inline">Add New</span>
              <span className="xs:hidden">New</span>
              <span className="hidden sm:inline"> User</span>
            </button>
          </div>
        </div>

        {/* ── STAT CARDS ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 mb-5 sm:mb-8">
          {[
            { label: 'Total Members',  shortLabel: 'Total',    value: users.length,                                    gradient: 'from-[#4f8ef7] to-[#6366f1]', icon: <Users size={20} className="sm:w-7 sm:h-7" /> },
            { label: 'Team Leaders',   shortLabel: 'Leaders',  value: users.filter(u => u.role === 'TL').length,       gradient: 'from-[#a78bfa] to-[#7c3aed]', icon: <Crown size={20} className="sm:w-7 sm:h-7" /> },
            { label: 'Employees',      shortLabel: 'Staff',    value: users.filter(u => u.role === 'EMPLOYEE').length, gradient: 'from-[#34d399] to-[#059669]', icon: <UserIcon size={20} className="sm:w-7 sm:h-7" /> },
          ].map(card => (
            <div key={card.label} className={`bg-gradient-to-br ${card.gradient} rounded-xl sm:rounded-2xl p-3 sm:p-5 lg:p-6 text-white shadow-lg flex items-center gap-2.5 sm:gap-4 lg:gap-5`}>
              <div className="hidden xs:flex text-2xl bg-white/20 p-2 sm:p-3 rounded-lg sm:rounded-xl flex-shrink-0">
                {card.icon}
              </div>
              <div className="min-w-0">
                <div className="text-2xl sm:text-3xl lg:text-4xl font-black leading-none">{card.value}</div>
                <div className="text-[10px] sm:text-xs text-white/90 font-semibold mt-1 leading-tight">
                  <span className="sm:hidden">{card.shortLabel}</span>
                  <span className="hidden sm:inline">{card.label}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── MAIN TABLE CARD ─────────────────────────────────────────────── */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-slate-100 overflow-hidden">

          {/* Top bar */}
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 sm:gap-3">
              <h2 className="text-sm sm:text-base font-bold text-[#1a2035]">All Users</h2>
              <span className="bg-slate-100 text-slate-600 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-xs font-bold">{filteredUsers.length}</span>
            </div>

            {/* Items per page */}
            <div className="flex items-center gap-2">
              <span className="hidden sm:block text-xs font-bold text-slate-500 uppercase tracking-widest">Rows</span>
              <div className="flex bg-slate-100 rounded-lg p-0.5 gap-0.5">
                {ITEMS_PER_PAGE_OPTIONS.map(n => (
                  <button
                    key={n}
                    onClick={() => setItemsPerPage(n)}
                    className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md text-xs font-bold transition-all ${
                      itemsPerPage === n ? 'bg-white text-[#1a2035] shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Filter & search bar */}
          <div className="px-4 sm:px-6 py-2.5 sm:py-3 border-b border-slate-50">
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">

              {/* Role filter tabs */}
              <div className="flex bg-slate-100 rounded-lg p-1 gap-0.5 flex-shrink-0">
                {[
                  { label: 'All',     value: 'ALL' },
                  { label: 'Leaders', value: 'TL' },
                  { label: 'Staff',   value: 'EMPLOYEE' },
                ].map(btn => (
                  <button
                    key={btn.value}
                    onClick={() => setFilterRole(btn.value)}
                    className={`px-2.5 sm:px-4 py-1.5 rounded-md text-xs font-bold transition-all whitespace-nowrap ${
                      filterRole === btn.value ? 'bg-white text-[#1a2035] shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>

              {/* Search — expands on mobile, static on desktop */}
              <div className="flex items-center gap-2 ml-auto sm:ml-0 flex-shrink-0 sm:flex-shrink">
                {/* Mobile: tap icon to expand search */}
                <div className="sm:hidden flex items-center">
                  <AnimatePresence>
                    {searchOpen ? (
                      <motion.div
                        initial={{ width: 0, opacity: 0 }} animate={{ width: 160, opacity: 1 }} exit={{ width: 0, opacity: 0 }}
                        className="relative overflow-hidden"
                      >
                        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                        <input
                          autoFocus
                          value={search}
                          onChange={e => setSearch(e.target.value)}
                          placeholder="Search…"
                          className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-400 outline-none font-medium text-slate-800 placeholder:text-slate-400"
                        />
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                  <button
                    onClick={() => { setSearchOpen(v => !v); if (searchOpen) setSearch(''); }}
                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors ml-1"
                  >
                    {searchOpen ? <X size={15} /> : <Search size={15} />}
                  </button>
                </div>

                {/* Desktop: always visible search */}
                <div className="hidden sm:block relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search users…"
                    className="pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/10 outline-none w-44 transition-all font-medium text-slate-800 placeholder:text-slate-400"
                  />
                </div>
              </div>

              {filteredUsers.length > 0 && (
                <span className="hidden lg:block ml-auto text-xs text-slate-500 font-semibold whitespace-nowrap">
                  {startIndex + 1}–{Math.min(startIndex + itemsPerPage, filteredUsers.length)} of {filteredUsers.length}
                </span>
              )}
            </div>
          </div>

          {/* ── DESKTOP TABLE ──────────────────────────────────────────────── */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80">
                  {['#', 'User Info', 'Contact', 'Designation', 'Role', 'Password', 'Actions'].map(h => (
                    <th key={h} className={`px-6 py-4 text-xs font-bold text-slate-600 uppercase tracking-widest ${h === 'Actions' ? 'text-right' : ''}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center">
                          <Users size={24} className="text-slate-400" />
                        </div>
                        <p className="text-base font-semibold text-slate-500">No users found</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedUsers.map((user, idx) => {
                  const gi = startIndex + idx;
                  return (
                    <tr key={user.id} className="hover:bg-blue-50/20 transition-colors group">
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-slate-400">#{String(gi + 1).padStart(2, '0')}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 ${avatarColors[gi % avatarColors.length]} rounded-xl flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow-md`}>
                            {user.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-[#1a2035] text-base">{user.name}</div>
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">{user.empId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-slate-700 font-medium">{user.email}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-slate-600 font-medium">{user.designation || '—'}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
                          user.role === 'TL' ? 'bg-violet-50 text-violet-700 border border-violet-100' : 'bg-blue-50 text-[#4f8ef7] border border-blue-100'
                        }`}>
                          {user.role === 'TL' ? <Shield size={11} /> : <UserIcon size={11} />}
                          {user.role === 'TL' ? 'Team Leader' : 'Employee'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-semibold text-slate-800">{user.password || '—'}</span>
                          {user.password && (
                            <button onClick={() => handleCopy(user.password, user.empId)} className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 transition-all">
                              {copiedId === user.empId ? '✓' : 'Copy'}
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => openModal('view', user)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors" title="View"><Eye size={15} /></button>
                          <button onClick={() => openModal('edit', user)} className="p-2 rounded-lg hover:bg-blue-50 text-slate-500 hover:text-[#4f8ef7] transition-colors" title="Edit"><Pencil size={15} /></button>
                          <button onClick={() => handleDelete(user.id)} className="p-2 rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-500 transition-colors" title="Delete"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ── TABLET TABLE (md–lg) ───────────────────────────────────────── */}
          <div className="hidden md:block lg:hidden overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80">
                  {['User', 'Designation', 'Role', 'Actions'].map(h => (
                    <th key={h} className={`px-4 py-3 text-xs font-bold text-slate-600 uppercase tracking-widest ${h === 'Actions' ? 'text-right' : ''}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                          <Users size={20} className="text-slate-400" />
                        </div>
                        <p className="text-sm font-semibold text-slate-500">No users found</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedUsers.map((user, idx) => {
                  const gi = startIndex + idx;
                  return (
                    <tr key={user.id} className="hover:bg-blue-50/20 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 ${avatarColors[gi % avatarColors.length]} rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow`}>
                            {user.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-[#1a2035] text-sm">{user.name}</div>
                            <div className="text-xs text-slate-500 mt-0.5">{user.email}</div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mt-0.5">{user.empId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-sm text-slate-600 font-medium">{user.designation || '—'}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                          user.role === 'TL' ? 'bg-violet-50 text-violet-700 border border-violet-100' : 'bg-blue-50 text-[#4f8ef7] border border-blue-100'
                        }`}>
                          {user.role === 'TL' ? <Shield size={10} /> : <UserIcon size={10} />}
                          {user.role === 'TL' ? 'TL' : 'Employee'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => openModal('view', user)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"><Eye size={14} /></button>
                          <button onClick={() => openModal('edit', user)} className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-500 hover:text-[#4f8ef7] transition-colors"><Pencil size={14} /></button>
                          <button onClick={() => handleDelete(user.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-500 transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ── MOBILE CARDS ──────────────────────────────────────────────── */}
          <div className="md:hidden divide-y divide-slate-50">
            {paginatedUsers.length === 0 ? (
              <div className="py-12 text-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                    <Users size={20} className="text-slate-400" />
                  </div>
                  <p className="text-sm font-semibold text-slate-500">No users found</p>
                </div>
              </div>
            ) : paginatedUsers.map((user, idx) => {
              const gi = startIndex + idx;
              return (
                <div key={user.id} className="p-4 active:bg-slate-50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 ${avatarColors[gi % avatarColors.length]} rounded-xl flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow-md`}>
                      {user.name?.charAt(0).toUpperCase()}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-bold text-[#1a2035] text-sm truncate">{user.name}</p>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mt-0.5">{user.empId}</p>
                        </div>
                        {/* Action buttons — compact on mobile */}
                        <div className="flex gap-1 flex-shrink-0">
                          <button onClick={() => openModal('view', user)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"><Eye size={14} /></button>
                          <button onClick={() => openModal('edit', user)} className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-[#4f8ef7] transition-colors"><Pencil size={14} /></button>
                          <button onClick={() => handleDelete(user.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 mt-1 truncate">{user.email}</p>

                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                          user.role === 'TL' ? 'bg-violet-50 text-violet-700' : 'bg-blue-50 text-[#4f8ef7]'
                        }`}>
                          {user.role === 'TL' ? <Shield size={9} /> : <UserIcon size={9} />}
                          {user.role === 'TL' ? 'Team Leader' : 'Employee'}
                        </span>
                        {user.designation && (
                          <span className="text-xs text-slate-400 font-medium truncate">{user.designation}</span>
                        )}
                      </div>

                      {user.password && (
                        <div className="flex items-center gap-2 mt-2">
                          <span className="font-mono text-xs text-slate-600 truncate max-w-[120px]">{user.password}</span>
                          <button
                            onClick={() => handleCopy(user.password, user.empId)}
                            className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-500 transition-all flex-shrink-0"
                          >
                            {copiedId === user.empId ? '✓' : 'Copy'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── PAGINATION ────────────────────────────────────────────────── */}
          {totalPages > 1 && (
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3">
              <p className="text-xs sm:text-sm text-slate-500 font-medium order-2 sm:order-1">
                Page <span className="text-slate-700 font-bold">{safePage}</span> of <span className="text-slate-700 font-bold">{totalPages}</span>
              </p>

              <div className="flex items-center gap-1 order-1 sm:order-2">
                <button
                  onClick={() => goToPage(safePage - 1)}
                  disabled={safePage === 1}
                  className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft size={14} />
                </button>

                {getPageNumbers().map((page, i) =>
                  page === '...' ? (
                    <span key={`e-${i}`} className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-xs sm:text-sm text-slate-400 font-bold">···</span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => goToPage(page)}
                      className={`w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg text-xs sm:text-sm font-bold transition-all ${
                        page === safePage
                          ? 'bg-[#4f8ef7] text-white shadow-md shadow-blue-500/25'
                          : 'border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  onClick={() => goToPage(safePage + 1)}
                  disabled={safePage === totalPages}
                  className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight size={14} />
                </button>
              </div>

              <div className="hidden sm:block w-24 order-3" />
            </div>
          )}
        </div>
      </div>

      {/* ── MODAL ─────────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4">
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
              className="bg-white w-full sm:max-w-md sm:rounded-2xl relative z-10 shadow-2xl overflow-hidden rounded-t-2xl max-h-[92dvh] flex flex-col"
            >
              {/* Drag handle (mobile only) */}
              <div className="sm:hidden flex justify-center pt-2.5 pb-1 flex-shrink-0">
                <div className="w-10 h-1 bg-slate-200 rounded-full" />
              </div>

              {/* Modal Header */}
              <div className="flex items-center justify-between px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 flex-shrink-0">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#1a2035]">
                    {mode === 'create' ? 'Add New User' : mode === 'edit' ? 'Edit User' : 'View User'}
                  </h2>
                  {mode === 'create' && (
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1">
                      <Mail size={10} /> Credentials will be emailed
                    </p>
                  )}
                </div>
                <button onClick={closeModal} className="p-1.5 sm:p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors">
                  <X size={18} className="sm:w-5 sm:h-5" />
                </button>
              </div>

              {/* Modal Body — scrollable */}
              <div className="p-5 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto flex-1">

                {/* Full Name */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-600 mb-1.5 block">Full Name</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
                    <input
                      name="name" value={form.name} onChange={handleChange} disabled={mode === 'view'}
                      placeholder="Enter full name"
                      className={`w-full pl-10 pr-4 py-2.5 sm:py-3 border rounded-xl bg-slate-50 focus:bg-white focus:ring-4 outline-none text-sm font-medium text-slate-900 placeholder:text-slate-400 disabled:opacity-60 transition-all ${
                        errors.name ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-500/5' : 'border-slate-200 focus:border-[#4f8ef7] focus:ring-blue-500/5'
                      }`}
                    />
                  </div>
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-rose-600 font-semibold flex items-center gap-1">
                      <AlertCircle size={10} /> {errors.name}
                    </p>
                  )}
                </div>

                {/* Work Email */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-600 mb-1.5 block">Work Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
                    <input
                      name="email" value={form.email} onChange={handleChange} disabled={mode === 'view'}
                      placeholder="name@company.com"
                      className={`w-full pl-10 pr-10 py-2.5 sm:py-3 border rounded-xl bg-slate-50 focus:bg-white focus:ring-4 outline-none text-sm font-medium text-slate-900 placeholder:text-slate-400 disabled:opacity-60 transition-all ${emailBorderClass}`}
                    />
                    <EmailStatusIcon />
                  </div>
                  {emailStatus === 'taken' && !errors.email && (
                    <p className="mt-1.5 text-xs text-rose-600 font-semibold flex items-center gap-1"><AlertCircle size={10} /> Email already registered.</p>
                  )}
                  {emailStatus === 'available' && !errors.email && (
                    <p className="mt-1.5 text-xs text-emerald-600 font-semibold flex items-center gap-1"><CheckCircle2 size={10} /> Email is available.</p>
                  )}
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-600 font-semibold flex items-center gap-1"><AlertCircle size={10} /> {errors.email}</p>
                  )}
                </div>

                {/* Designation */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-600 mb-1.5 block">Designation</label>
                  <input
                    name="designation" value={form.designation} onChange={handleChange} disabled={mode === 'view'}
                    placeholder="e.g. Frontend Developer"
                    className={`w-full px-4 py-2.5 sm:py-3 border rounded-xl bg-slate-50 focus:bg-white focus:ring-4 outline-none text-sm font-medium text-slate-900 placeholder:text-slate-400 disabled:opacity-60 transition-all ${
                      errors.designation ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-500/5' : 'border-slate-200 focus:border-[#4f8ef7] focus:ring-blue-500/5'
                    }`}
                  />
                  {errors.designation && (
                    <p className="mt-1.5 text-xs text-rose-600 font-semibold flex items-center gap-1"><AlertCircle size={10} /> {errors.designation}</p>
                  )}
                </div>

                {/* Role */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-600 mb-1.5 block">Role</label>
                  <div className="relative">
                    <button
                      disabled={mode === 'view'}
                      onClick={() => setRoleDropdownOpen(v => !v)}
                      className="w-full px-4 py-2.5 sm:py-3 border border-slate-200 rounded-xl bg-slate-50 flex justify-between items-center text-sm font-medium text-slate-900 disabled:opacity-60 hover:border-slate-300 transition-all"
                    >
                      <span>{selectedRole}</span>
                      <ChevronDown size={15} className={`text-slate-500 transition-transform ${roleDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence>
                      {roleDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                          className="absolute top-full mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-10 overflow-hidden"
                        >
                          {['Team Leader', 'Employee'].map(r => (
                            <div
                              key={r}
                              onClick={() => { setSelectedRole(r); setRoleDropdownOpen(false); }}
                              className={`px-4 py-3 text-sm font-medium cursor-pointer transition-colors hover:bg-slate-50 ${selectedRole === r ? 'text-[#4f8ef7] bg-blue-50/50' : 'text-slate-800'}`}
                            >
                              {r}
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2 flex gap-3 flex-shrink-0 border-t border-slate-50">
                <button
                  onClick={closeModal}
                  className="flex-1 py-2.5 sm:py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition-all"
                >
                  Cancel
                </button>
                {mode !== 'view' && (
                  <button
                    onClick={handleSubmit}
                    disabled={loading || emailStatus === 'taken' || emailStatus === 'checking'}
                    className="flex-1 py-2.5 sm:py-3 bg-[#4f8ef7] hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-500/20"
                  >
                    {loading ? 'Saving…' : emailStatus === 'checking' ? 'Checking…' : mode === 'edit' ? 'Save Changes' : 'Create User'}
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HRUsers;