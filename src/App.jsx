// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// import Login from "./pages/Login";
// import HRDashboard from "./pages/HR/HRDashboard";
// import Users from "./pages/HR/User";
// import Teams from "./pages/HR/Teams";
// import TlDashboard from "./pages/TL/TlDashboard";
// import CreateTask from "./pages/TL/CreateTask";
// import EmployeeDashboard from "./pages/Employee/Dashboard";
// import Reports from "./pages/Employee/Reports";
// import ProtectedRoute from "./ProtectedRoute";
// import Layout from "./Layout";

// // HR Pages
// // import HRDashboard from "./pages/HR/Dashboard";
// // import Users from "./pages/HR/Users";
// // import Teams from "./pages/HR/Teams";

// // TL Pages
// // import TLDashboard from "./pages/TL/Dashboard";
// // import CreateTask from "./pages/TL/CreateTask";

// // Employee Pages
// // import EmployeeDashboard from "./pages/Employee/Dashboard";
// // import Reports from "./pages/Employee/Reports";

// // import Layout from "./components/Layout";
// // import ProtectedRoute from "./components/ProtectedRoute";

// export default function App() {
//   const role = localStorage.getItem("role");

//   return (
//     <BrowserRouter>
//       <Routes>

//         {/* LOGIN */}
//         <Route path="/" element={<Login />} />

//         {/* ================= HR ROUTES ================= */}
//         <Route
//           path="/hr"
//           element={
//             <ProtectedRoute role="HR">
//               <Layout role="HR">
//                 <HRDashboard/>
//               </Layout>
//             </ProtectedRoute>
//           }
//         />

//         <Route
//           path="/hr/users"
//           element={
//             <ProtectedRoute role="HR">
//               <Layout role="HR">
//                 <Users />
//               </Layout>
//             </ProtectedRoute>
//           }
//         />

//         <Route
//           path="/hr/teams"
//           element={
//             <ProtectedRoute role="HR">
//               <Layout role="HR">
//                 <Teams />
//               </Layout>
//             </ProtectedRoute>
//           }
//         />

//         {/* ================= TL ROUTES ================= */}
//         <Route
//           path="/tl"
//           element={
//             <ProtectedRoute role="TL">
//               <Layout role="TL">
//                 <TlDashboard />
//               </Layout>
//             </ProtectedRoute>
//           }
//         />

//         <Route
//           path="/tl/create-task"
//           element={
//             <ProtectedRoute role="TL">
//               <Layout role="TL">
//                 <CreateTask />
//               </Layout>
//             </ProtectedRoute>
//           }
//         />

//         {/* ================= EMPLOYEE ROUTES ================= */}
//         <Route
//           path="/emp"
//           element={
//             <ProtectedRoute role="EMPLOYEE">
//               <Layout role="EMPLOYEE">
//                 <EmployeeDashboard />
//               </Layout>
//             </ProtectedRoute>
//           }
//         />

//         <Route
//           path="/emp/reports"
//           element={
//             <ProtectedRoute role="EMPLOYEE">
//               <Layout role="EMPLOYEE">
//                 <Reports />
//               </Layout>
//             </ProtectedRoute>
//           }
//         />

//         {/* DEFAULT REDIRECT */}
//         <Route
//           path="*"
//           element={
//             role === "HR" ? <Navigate to="/hr" /> :
//             role === "TL" ? <Navigate to="/tl" /> :
//             role === "EMPLOYEE" ? <Navigate to="/emp" /> :
//             <Navigate to="/" />
//           }
//         />

//       </Routes>
//     </BrowserRouter>
//   );
// }



import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import TaskFlowLogin from './pages/Login'
import HRDashboard from './pages/HR/HRDashboard'
import HrLayout from './pages/HR/HrLayout'
import HRUsers from './pages/HR/User'
import HRTeams from './pages/HR/HRTeams'
import HRTask from './pages/HR/HRTask'
import CreateTaskPage from './pages/HR/CreateTaskPage'

import HRPerformance from './pages/HR/HRPerformance'
import EmpDashboard from './pages/Employee/EmpDashboard'
import EmpLayout from './pages/Employee/EmpLayout'
import Emptask from './pages/Employee/Emptask'
import EmpReports from './pages/Employee/EmpReports'
import Tlayout from './pages/TL/Tlayout'
import TlDashboard from './pages/TL/TlDashboard'
import Tltask from './pages/TL/Tltask'
import TlCreateTask from './pages/TL/TlCreateTask'
import TlTeam from './pages/TL/TlTeam'
import HRReports from './pages/HR/HRReports'
import EmployeeReport from './pages/Employee/EmployeeReport'
import TLReportPage from './pages/TL/TLReports'
import { useEffect } from 'react'
import ProtectedRoute from './ProtectedRoute'


const App = () => {

  useEffect(() => {

  const handleBack = () => {

    const token = localStorage.getItem("token");

    if (!token) {

      navigate("/", { replace: true });
    }
  };

  window.addEventListener("popstate", handleBack);

  return () => {
    window.removeEventListener("popstate", handleBack);
  };

}, []);
  return (
    <>
   <BrowserRouter>
   <Routes>
    <Route path='/' element={<TaskFlowLogin />} />
  




{/* Employee Routes */}

<Route 
          path="/employee-dashboard" 
          element={
            <ProtectedRoute>
            <EmpLayout title="Employee Dashboard">
              <EmpDashboard />
            </EmpLayout>
            </ProtectedRoute>
          } 
        />
<Route 
          path="/employee-tasks" 
          element={
            <ProtectedRoute>
            <EmpLayout title="Employee Dashboard">
              <Emptask />
            </EmpLayout>
            </ProtectedRoute>
          } 
        />
<Route 
          path="/employee-reports" 
          element={
            <ProtectedRoute>
            <EmpLayout title="Employee Dashboard">
              <EmployeeReport/>
            </EmpLayout>
            </ProtectedRoute>
          } 
        />


        {/* TL Routes */}


<Route 
          path="/tl-dashboard" 
          element={
            <ProtectedRoute>
            <Tlayout title="Employee Dashboard">
              <TlDashboard />
            </Tlayout>
            </ProtectedRoute>
          } 
        />
<Route 
          path="/tl-tasks" 
          element={
            <ProtectedRoute>
            <Tlayout title="Employee Dashboard">
              <Tltask />
            </Tlayout>
            </ProtectedRoute>
          } 
        />
<Route 
          path="/tl-create-task" 
          element={
            <ProtectedRoute>
            <Tlayout title="Employee Dashboard">
              <TlCreateTask />
            </Tlayout>
            </ProtectedRoute>
          } 
        />


<Route 
          path="/tl-team" 
          element={
            <ProtectedRoute>
            <Tlayout title="Employee Dashboard">
              <TlTeam />
            </Tlayout>
            </ProtectedRoute>
          } 
        />
<Route 
          path="/tl-reports" 
          element={
            <ProtectedRoute>
              <Tlayout title="Employee Dashboard">
                <TLReportPage />
              </Tlayout>
            </ProtectedRoute>
          } 
        />




{/* HR Routes */}
    <Route 
          path="/hr-dashboard" 
          element={
            <ProtectedRoute>
              <HrLayout title="HR Dashboard">
                <HRDashboard />
              </HrLayout>
            </ProtectedRoute>
          } 
        />
    <Route 
         path='/hr-users'
          element={
             <ProtectedRoute >
            <HrLayout title="HR Users">
              <HRUsers />
            </HrLayout>
            </ProtectedRoute>
          } 
        />
    <Route 
         path='/hr-teams'
          element={
            <ProtectedRoute>
              <HrLayout title="HR Teams">
                <HRTeams />
              </HrLayout>
            </ProtectedRoute>
          } 
        />
    <Route 
         path='/hr-teams'
          element={
            <ProtectedRoute>
            <HrLayout title="HR Teams">
              <HRTeams />
            </HrLayout>
            </ProtectedRoute>
          } 
        />
    <Route 
         path='/hr-tasks'
          element={
            <ProtectedRoute >
            <HrLayout title="HR Tasks">
              <HRTask />
            </HrLayout>
            </ProtectedRoute>
          } 
        />
    <Route 
         path='/hr-tasks'
          element={
            <ProtectedRoute >
              <HrLayout title="HR Tasks">
                <HRTask />
              </HrLayout>
            </ProtectedRoute>
          } 
        />
    <Route 
         path='/hr-create-task'
          element={
            <ProtectedRoute>
              <HrLayout title="HR Create Task">
                <CreateTaskPage />
              </HrLayout>
            </ProtectedRoute>
          } 
        />
    <Route 
         path='/hr-reports'
          element={
            <ProtectedRoute>
              <HrLayout title="HR Reports">
                <HRReports />
              </HrLayout>
            </ProtectedRoute>
          } 
        />
    <Route 
         path='/hr-performance'
          element={
            <ProtectedRoute>
              <HrLayout title="HR Performance">
                <HRPerformance />
              </HrLayout>
            </ProtectedRoute>
          } 
        />
    </Routes>
   
   </BrowserRouter> 
    
    </>
  )
}

export default App