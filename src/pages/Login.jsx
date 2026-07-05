import React, { useState, useEffect } from "react";
import {
  Briefcase,
  Users,
  User,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Mail,
  Lock,
} from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import man from "../assets/loginpage.png";

const TaskFlowLogin = () => {
  const [role, setRole] = useState("HR Admin");
  const [activeTab, setActiveTab] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const roles = [
    { id: "HR Admin", icon: <Briefcase size={18} />, email: "hr@test.com" },
    { id: "Team Leader", icon: <Users size={18} />, email: "tl@test.com" },
    { id: "Employee", icon: <User size={18} />, email: "emp1@test.com" },
  ];

  const roleRoutes = {
    "HR Admin": "/hr-dashboard",
    "Team Leader": "/tl-dashboard",
    "Employee": "/employee-dashboard",
  };

  const roleMap = {
    "HR Admin": "HR",
    "Team Leader": "TL",
    "Employee": "EMPLOYEE",
  };

  const reverseRoleMap = {
    "HR": "HR Admin",
    "TL": "Team Leader",
    "EMPLOYEE": "Employee",
  };

  useEffect(() => {
    const selected = roles.find((r) => r.id === role);
    if (selected) {
      setEmail(selected.email);
      setPassword("");
    }
    if (role !== "HR Admin") {
      setActiveTab("login");
    }
  }, [role]);

  // ================= LOGIN =================
  const handleLogin = async () => {
    try {
      setLoading(true);
      setError("");
      if (!email || !password) {
        setError("Email and password required");
        return;
      }
      const response = await axios.post("https://backend-taskallocation.onrender.com/auth/login", {
        email,
        password,
      });
      const backendUser = response.data.user;
      if (backendUser.role !== roleMap[role]) {
        setError("Unauthorized role access ❌");
        return;
      }
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(backendUser));
      localStorage.setItem("empId", backendUser.empId);
      localStorage.setItem("role", backendUser.role);
      localStorage.setItem("name", backendUser.name);
      navigate(roleRoutes[reverseRoleMap[backendUser.role]]);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed ❌");
    } finally {
      setLoading(false);
    }
  };

  // ================= REGISTER =================
 const handleRegister = async () => {
  try {
    setLoading(true);
    setError("");

    if (!name || !email) {
      setError("Name and email are required");
      return;
    }

    // EMAIL FORMAT VALIDATION
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setError("Enter valid email address ❌");
      return;
    }

    await axios.post("https://backend-taskallocation.onrender.com/auth/register", {
      name,
      email,
      role: "HR",
    });

    alert("HR Registered Successfully ✅");

    setName("");
    setEmail("");

    setActiveTab("login");
  } catch (err) {
    setError(err.response?.data?.message || "Register failed ❌");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-[#edf2f7] flex items-center justify-center overflow-hidden font-sans">
      <div className="w-full h-screen flex bg-[#edf2f7] relative">

        {/* ═══════════════════════════════
            LEFT SIDE — Dark Navy Blue Panel
        ═══════════════════════════════ */}
        <div className="hidden lg:flex lg:w-[48%] xl:w-[45%] relative overflow-hidden bg-gradient-to-b from-[#071739] via-[#0b1f4d] to-[#102a63] flex-col justify-center">
          {/* Diagonal Cutout Backdrop Layer */}
          <div className="absolute -right-40 top-0 h-full w-[420px] bg-[#edf2f7] rotate-[12deg] z-0" />

          {/* Left Text Content Group */}
          <div className="relative z-10 flex flex-col justify-center px-12 xl:px-16 max-w-lg">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* LOGO */}
              <div className="mb-6 inline-flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#45a6e5]/20 backdrop-blur-md border border-[#7dd3fc]/20 flex items-center justify-center shadow-lg">
                  <span className="text-[#7dd3fc] text-xl font-black">T</span>
                </div>
                <div>
                  <h2 className="text-white text-xl font-bold tracking-wide">TaskFlow</h2>
                  <p className="text-[#93c5fd] text-xs">Smart Workforce Platform</p>
                </div>
              </div>

              {/* TITLE */}
              <h1 className="text-white text-4xl xl:text-5xl font-extrabold leading-tight tracking-tight mb-5">
                Manage Teams <br />
                Track Tasks <br />
                Build Success
              </h1>

              {/* DESCRIPTION */}
              <p className="text-[#cbd5e1] text-[15px] leading-7 max-w-sm">
                Modern workflow platform designed for HR teams,
                leaders, and employees to collaborate efficiently
                and achieve faster project delivery.
              </p>

              {/* FEATURES */}
              <div className="mt-8 xl:mt-10 space-y-4">
                {[
                  "Role Based Dashboard",
                  "Real-time Task Tracking",
                  "Advanced Team Analytics",
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.12 }}
                    className="flex items-center gap-3 text-white/90"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#45a6e5]/15 backdrop-blur-md border border-[#7dd3fc]/20 flex items-center justify-center">
                      <CheckCircle2 size={15} className="text-[#7dd3fc]" />
                    </div>
                    <span className="text-sm font-medium">{item}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Decorative Glow Elements */}
          <div className="absolute top-24 right-28 w-40 h-40 rounded-full bg-[#45a6e5]/20 blur-3xl" />
          <div className="absolute bottom-10 left-10 w-52 h-52 rounded-full bg-[#38bdf8]/10 blur-3xl" />
        </div>

        {/* ═══════════════════════════════
            RIGHT SIDE — Login/Auth Card Context Area
        ═══════════════════════════════ */}
        <div className="w-full lg:flex-1 flex items-center justify-center lg:justify-end xl:justify-center px-4 sm:px-12 md:px-20 lg:pr-16 xl:px-24 bg-[#edf2f7] relative overflow-hidden">
          
          {/* Ambient Lighting Background Components */}
          <div className="absolute top-20 right-20 w-72 h-72 bg-[#45a6e5]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-10 left-20 w-60 h-60 bg-[#0f172a]/10 rounded-full blur-3xl pointer-events-none" />

          {/* LOGIN CARD CONTAINER */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full max-w-md bg-white border border-[#dbe4ee] shadow-[0_10px_60px_rgba(15,23,42,0.08)] rounded-[32px] p-6 sm:p-8"
          >
            {/* TABS */}
            <div className="flex items-center gap-2 bg-[#f1f5f9] p-1.5 rounded-2xl mb-6 sm:mb-8 w-fit">
              <button
                onClick={() => setActiveTab("login")}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === "login"
                    ? "bg-[#45a6e5] text-white shadow-md"
                    : "text-slate-500"
                }`}
              >
                Login
              </button>
              {role === "HR Admin" && (
                <button
                  onClick={() => setActiveTab("register")}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === "register"
                      ? "bg-[#45a6e5] text-white shadow-md"
                      : "text-slate-500"
                  }`}
                >
                  Register
                </button>
              )}
            </div>

            {/* HEADER */}
            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] mb-2">Welcome 👋</h2>
              <p className="text-slate-500 text-sm leading-6">
                Login to access your TaskFlow workspace dashboard.
              </p>
            </div>

            {/* ROLE SELECT GRID */}
            {activeTab === "login" && (
              <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-6">
                {roles.map((r) => {
                  const isSelected = role === r.id;
                  return (
                    <button
                      key={r.id}
                      onClick={() => setRole(r.id)}
                      className={`rounded-2xl p-3 sm:p-4 transition-all border flex flex-col items-center gap-2 ${
                        isSelected
                          ? "bg-[#e0f2fe] border-[#45a6e5] text-[#0284c7] shadow-sm"
                          : "border-slate-200 bg-white text-slate-500 hover:border-[#45a6e5]/40"
                      }`}
                    >
                      <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center ${
                        isSelected ? "bg-[#45a6e5]/15" : "bg-slate-100"
                      }`}>
                        {r.icon}
                      </div>
                      <span className="text-[10px] sm:text-[11px] font-bold tracking-tight whitespace-nowrap">{r.id}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* INTERACTIVE TEXT FIELDS */}
            <div className="space-y-4">
              <AnimatePresence mode="wait">
                {activeTab === "register" && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="relative"
                  >
                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full h-14 rounded-2xl border border-[#dbe4ee] bg-[#f8fafc] pl-12 pr-4 text-sm outline-none focus:border-[#45a6e5] focus:bg-white transition-all"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full h-14 rounded-2xl border border-[#dbe4ee] bg-[#f8fafc] pl-12 pr-4 text-sm outline-none focus:border-[#45a6e5] focus:bg-white transition-all"
                />
              </div>

              {activeTab === "login" && (
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full h-14 rounded-2xl border border-[#dbe4ee] bg-[#f8fafc] pl-12 pr-4 text-sm outline-none focus:border-[#45a6e5] focus:bg-white transition-all"
                  />
                </div>
              )}

              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-red-50 border border-red-100 text-red-500 text-sm px-4 py-3 rounded-2xl"
                >
                  {error}
                </motion.div>
              )}

              <button
                onClick={activeTab === "login" ? handleLogin : handleRegister}
                disabled={loading}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-[#45a6e5] to-[#38bdf8] hover:scale-[1.01] active:scale-[0.99] transition-all text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#45a6e5]/20 mt-2"
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <>
                    {activeTab === "login" ? "Login" : "Create Account"}
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>

        {/* ═══════════════════════════════════════════════════
            CHARACTER GRAPHIC CONTAINER — Completely Responsive Overlay
        ═══════════════════════════════════════════════════ */}
        {/* <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="hidden lg:block absolute z-20 bottom-0 pointer-events-none"
          style={{
            left: "28%",
            transform: "translateX(-25%)",
            filter: "drop-shadow(0 25px 50px rgba(7,23,57,0.25))",
          }}
        >
          <motion.img
            animate={{ y: [0, -12, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            src={man}
            alt="Business Character"
            className="w-[380px] xl:w-[450px]  object-contain"
          />
        </motion.div> */}

      </div>
    </div>
  );
};

export default TaskFlowLogin;