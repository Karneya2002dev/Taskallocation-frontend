import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  UserCircle, 
  ClipboardList, 
  PlusSquare, 
  FileText, 
  BarChart3, 
  LogOut 
} from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, active: true },
    { name: 'Users', icon: <Users size={20} /> },
    { name: 'Teams', icon: <UserCircle size={20} /> },
    { name: 'Tasks', icon: <ClipboardList size={20} /> },
    { name: 'Create Task', icon: <PlusSquare size={20} /> },
    { name: 'Reports', icon: <FileText size={20} /> },
    { name: 'Performance', icon: <BarChart3 size={20} /> },
  ];

  return (
    <aside className="w-64 h-screen bg-white border-r border-slate-100 flex flex-col p-4">
      {/* Brand Logo */}
      <div className="flex items-center gap-3 px-2 mb-8">
        <div className="w-10 h-10 bg-indigo-500 rounded-2xl flex items-center justify-center text-white font-bold text-xl">
          T
        </div>
        <span className="text-slate-900 font-bold text-xl tracking-tight">TaskFlow</span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.name}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
              item.active 
                ? 'bg-indigo-50 text-indigo-700 font-semibold' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <span className={item.active ? 'text-indigo-600' : 'text-slate-400'}>
              {item.icon}
            </span>
            <span className="text-sm">{item.name}</span>
          </button>
        ))}
      </nav>

      {/* User Section */}
      <div className="pt-4 border-t border-slate-100 mt-auto">
        <div className="flex items-center gap-3 px-2 mb-4">
          <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white font-semibold">
            S
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 leading-none">Sarah Chen</p>
            <p className="text-[11px] text-slate-400 mt-1 uppercase font-semibold">HR Admin</p>
          </div>
        </div>
        
        <button className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl border border-slate-200 transition-colors text-sm font-bold">
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;