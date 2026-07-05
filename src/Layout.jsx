// components/Layout.jsx
import Sidebar from "./component/SideBar";

export default function Layout({ role, children }) {
  return (
    <div className="flex">
      <Sidebar role={role} />
      <div className="flex-1 bg-gray-100 min-h-screen p-5">
        {children}
      </div>
    </div>
  );
}