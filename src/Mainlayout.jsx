import React from "react";
import AppSidebar from "./AppSidebar";


const MainLayout = ({ children }) => {
  return (
    <div className="flex">
      {/* SIDEBAR (ALWAYS FIXED) */}
      <AppSidebar />

      {/* CONTENT */}
      <div className="ml-64 w-full min-h-screen bg-gray-50">
        {children}
      </div>
    </div>
  );
};

export default MainLayout;