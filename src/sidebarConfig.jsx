import {
  LayoutDashboard,
  Users,
  UserCircle,
  ClipboardList,
  PlusSquare,
  FileText,
  BarChart3
} from "lucide-react";

// 🔥 ROLE-BASED MENU CONFIG
export const sidebarConfig = {
  HR: [
    { name: "Dashboard", path: "/hr-dashboard", icon: LayoutDashboard },
    { name: "Users", path: "/hr-users", icon: Users },
    { name: "Teams", path: "/hr-teams", icon: UserCircle },
    { name: "Tasks", path: "/hr-tasks", icon: ClipboardList },
    { name: "Create Task", path: "/hr-create-task", icon: PlusSquare },
    { name: "Reports", path: "/hr-reports", icon: FileText },
    { name: "Performance", path: "/hr-performance", icon: BarChart3 }
  ],

  TL: [
    { name: "Dashboard", path: "/tl-dashboard", icon: LayoutDashboard },
    { name: "My Tasks", path: "/tl-tasks", icon: ClipboardList },
    { name: "Create Task", path: "/tl-create-task", icon: PlusSquare },
    { name: "Team", path: "/tl-team", icon: UserCircle }
  ],

  EMP: [
    { name: "Dashboard", path: "/employee-dashboard", icon: LayoutDashboard },
    { name: "My Tasks", path: "/employee-tasks", icon: ClipboardList },
    { name: "Reports", path: "/employee-reports", icon: FileText }
  ]
};