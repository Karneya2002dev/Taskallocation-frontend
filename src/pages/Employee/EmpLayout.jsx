import { useState } from "react";
import EmpSidebar from "../Employee/EmpSidebar";

const EmpLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        .emp-layout-root { font-family: 'DM Sans', sans-serif; }
        .mobile-topbar {
          background: rgba(255,255,255,0.95);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(226,232,240,0.8);
          box-shadow: 0 1px 12px rgba(0,0,0,0.06);
        }
        .overlay-fade {
          animation: fadeIn 0.2s ease;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>

      <div className="emp-layout-root bg-slate-50 min-h-screen flex">

        {/* ── Mobile Overlay ── */}
        {sidebarOpen && (
          <div
            className="overlay-fade fixed inset-0 z-20 bg-slate-900/50 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* ── Sidebar ── */}
        <div
          className={`fixed top-0 left-0 h-full z-30 transition-transform duration-300 ease-in-out
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
        >
          <EmpSidebar onClose={() => setSidebarOpen(false)} />
        </div>

        {/* ── Main Area ── */}
        <div className="flex-1 lg:ml-64 flex flex-col min-w-0">

          {/* ── Mobile Top Bar ── */}
          <div className="mobile-topbar lg:hidden fixed top-0 left-0 right-0 z-20 h-14 flex items-center px-4 gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
              aria-label="Open menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <rect x="1" y="1" width="6" height="6" rx="1.5" fill="white" fillOpacity="0.9"/>
                  <rect x="9" y="1" width="6" height="6" rx="1.5" fill="white" fillOpacity="0.6"/>
                  <rect x="1" y="9" width="6" height="6" rx="1.5" fill="white" fillOpacity="0.6"/>
                  <rect x="9" y="9" width="6" height="6" rx="1.5" fill="white" fillOpacity="0.9"/>
                </svg>
              </div>
              <span className="text-sm font-bold text-slate-800">TaskFlow</span>
            </div>
          </div>

          {/* ── Content ── */}
          <main className="pt-14 lg:pt-0 px-4 md:px-6 lg:px-8 pb-8 min-w-0">
            {children}
          </main>
        </div>
      </div>
    </>
  );
};

export default EmpLayout;