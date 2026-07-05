import TLSidebar from "./TLSidebar";

const Tlayout = ({ children }) => {
  return (
    <div className="bg-slate-50 min-h-screen flex">

      {/* Sidebar — handles its own mobile/desktop rendering */}
      <TLSidebar />

      {/* Main content area */}
      {/* On mobile: no left margin (sidebar is a drawer overlay)
          On desktop: margin-left matches sidebar width (w-64 = 16rem) */}
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        <main className="pt-16 lg:pt-6 px-4 sm:px-6 lg:px-8 pb-8">
          {children}
        </main>
      </div>

    </div>
  );
};

export default Tlayout;