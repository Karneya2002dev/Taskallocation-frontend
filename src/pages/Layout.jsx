import React, { useState } from "react";
import TopBar from "./TopBar";
import HRSideBar from "./HRSideBar";

const HRLayout = ({ children }) => {

  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex">

      {/* SIDEBAR */}
      <HRSideBar isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* MAIN */}
      <div className="flex-1">

        {/* TOPBAR */}
        <TopBar isOpen={isOpen} setIsOpen={setIsOpen} />

        {/* PAGE CONTENT */}
        <div className="pt-16 p-4">
          {children}
        </div>

      </div>
    </div>
  );
};

export default HRLayout;