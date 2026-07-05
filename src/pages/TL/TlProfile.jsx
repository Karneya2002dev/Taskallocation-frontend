import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Mail, Briefcase, Shield, Key, Eye, EyeOff,
  CheckCircle2, AlertCircle, Edit3, Save, X, Lock,
  Calendar, Hash, RefreshCw, ChevronRight, Star,
} from "lucide-react";

const API = "http://localhost:5000";

const TLProfile = () => {
  const empId = localStorage.getItem("empId");

  const [profile, setProfile]             = useState(null);
  const [loading, setLoading]             = useState(true);
  const [activeTab, setActiveTab]         = useState("profile");

  // Password form
  const [pwForm, setPwForm]               = useState({ current: "", newPw: "", confirm: "" });
  const [showPw, setShowPw]               = useState({ current: false, newPw: false, confirm: false });
  const [pwErrors, setPwErrors]           = useState({});
  const [pwLoading, setPwLoading]         = useState(false);
  const [pwSuccess, setPwSuccess]         = useState(false);

  // Edit mode
  const [editMode, setEditMode]           = useState(false);
  const [editForm, setEditForm]           = useState({});
  const [editLoading, setEditLoading]     = useState(false);
  const [editSuccess, setEditSuccess]     = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/users`);
      const me = res.data.find(u => u.empId === empId);
      if (me) {
        setProfile(me);
        setEditForm({ name: me.name, email: me.email, designation: me.designation || "" });
      }
    } catch (err) {
      console.error("Profile fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [empId]);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  // ── Password Validation ──
  const validatePw = () => {
    const errs = {};
    if (!pwForm.current.trim()) errs.current = "Current password is required.";
    if (!pwForm.newPw.trim()) errs.newPw = "New password is required.";
    else if (pwForm.newPw.length < 6) errs.newPw = "Minimum 6 characters.";
    if (!pwForm.confirm.trim()) errs.confirm = "Please confirm new password.";
    else if (pwForm.newPw !== pwForm.confirm) errs.confirm = "Passwords do not match.";
    if (pwForm.current === pwForm.newPw && pwForm.current) errs.newPw = "New password must differ from current.";
    return errs;
  };

  const handlePasswordUpdate = async () => {
    const errs = validatePw();
    setPwErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (profile?.password && pwForm.current !== profile.password) {
      setPwErrors({ current: "Current password is incorrect." });
      return;
    }

    setPwLoading(true);
    try {
      await axios.put(`${API}/users/${profile.id}`, {
        ...profile,
        password: pwForm.newPw,
      });
      setPwSuccess(true);
      setPwForm({ current: "", newPw: "", confirm: "" });
      fetchProfile();
      setTimeout(() => setPwSuccess(false), 3000);
    } catch {
      setPwErrors({ general: "Failed to update password. Try again." });
    } finally {
      setPwLoading(false);
    }
  };

  const handleEditSave = async () => {
    if (!editForm.name.trim() || !editForm.email.trim()) return;
    setEditLoading(true);
    try {
      await axios.put(`${API}/users/${profile.id}`, {
        ...profile,
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        designation: editForm.designation.trim(),
      });
      setEditSuccess(true);
      setEditMode(false);
      fetchProfile();
      setTimeout(() => setEditSuccess(false), 3000);
    } catch {
      alert("Update failed ❌");
    } finally {
      setEditLoading(false);
    }
  };

  const initials = profile?.name
    ? profile.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
    : "TL";

  const PwField = ({ field, label, placeholder }) => (
    <div>
      <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 6 }}>{label}</label>
      <div style={{ position: "relative" }}>
        <Lock size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
        <input
          type={showPw[field] ? "text" : "password"}
          value={pwForm[field]}
          onChange={e => { setPwForm(p => ({ ...p, [field]: e.target.value })); setPwErrors(p => ({ ...p, [field]: "" })); }}
          placeholder={placeholder}
          style={{
            width: "100%", padding: "11px 40px 11px 36px", borderRadius: 12,
            border: `1.5px solid ${pwErrors[field] ? "#f87171" : "#e2e8f0"}`,
            background: "#f8fafc", fontSize: 13, fontWeight: 500, color: "#1e293b",
            outline: "none", boxSizing: "border-box", fontFamily: "inherit",
            transition: "border-color 0.2s",
          }}
          onFocus={e => e.target.style.borderColor = pwErrors[field] ? "#f87171" : "#6366f1"}
          onBlur={e => e.target.style.borderColor = pwErrors[field] ? "#f87171" : "#e2e8f0"}
        />
        <button
          type="button"
          onClick={() => setShowPw(p => ({ ...p, [field]: !p[field] }))}
          style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: 0, display: "flex" }}
        >
          {showPw[field] ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
      </div>
      {pwErrors[field] && (
        <p style={{ fontSize: 10, color: "#ef4444", fontWeight: 600, marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>
          <AlertCircle size={10} /> {pwErrors[field]}
        </p>
      )}
    </div>
  );

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#f1f5f9", flexDirection: "column", gap: 12 }}>
      <div style={{ width: 36, height: 36, border: "3px solid #e2e8f0", borderTopColor: "#7c3aed", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!profile) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", color: "#94a3b8", fontFamily: "system-ui, sans-serif" }}>
      <p>Profile not found.</p>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f8f7ff 0%, #f0f4ff 50%, #f8f7ff 100%)", fontFamily: "system-ui, -apple-system, sans-serif", paddingBottom: 60 }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeSlide { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .profile-card { transition: box-shadow 0.25s; }
        .profile-card:hover { box-shadow: 0 8px 32px rgba(99,102,241,0.1) !important; }
        .tab-item { transition: all 0.2s; cursor: pointer; }
        .info-row { transition: background 0.15s; }
        .info-row:hover { background: #faf9ff !important; }
      `}</style>

      {/* ── Hero Banner ── */}
      <div style={{ background: "linear-gradient(135deg, #4c1d95 0%, #6d28d9 40%, #7c3aed 70%, #4f46e5 100%)", padding: "0 0 80px", position: "relative", overflow: "hidden" }}>
        {/* Decorative circles */}
        <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
        <div style={{ position: "absolute", bottom: -60, left: -60, width: 250, height: 250, borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />
        <div style={{ position: "absolute", top: 20, left: "40%", width: 100, height: 100, borderRadius: "50%", background: "rgba(255,255,255,0.03)" }} />

        <div style={{ maxWidth: 800, margin: "0 auto", padding: "40px 20px 0", position: "relative" }}>
          {/* Role badge */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 99, padding: "5px 14px", marginBottom: 24, backdropFilter: "blur(8px)" }}>
            <Shield size={11} style={{ color: "#c4b5fd" }} />
            <span style={{ fontSize: 10, fontWeight: 800, color: "#e9d5ff", textTransform: "uppercase", letterSpacing: "0.1em" }}>Team Leader</span>
          </div>

          <div style={{ display: "flex", alignItems: "flex-end", gap: 20, flexWrap: "wrap" }}>
            {/* Avatar */}
            <div style={{ position: "relative" }}>
              <div style={{ width: 90, height: 90, borderRadius: 24, background: "rgba(255,255,255,0.2)", border: "3px solid rgba(255,255,255,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 800, color: "white", backdropFilter: "blur(8px)", boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>
                {initials}
              </div>
              <div style={{ position: "absolute", bottom: -3, right: -3, width: 22, height: 22, background: "#10b981", borderRadius: "50%", border: "3px solid white", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 6, height: 6, background: "white", borderRadius: "50%" }} />
              </div>
            </div>

            <div style={{ paddingBottom: 4 }}>
              <h1 style={{ fontSize: "clamp(22px,4vw,30px)", fontWeight: 800, color: "white", margin: "0 0 4px", letterSpacing: "-0.5px" }}>{profile.name}</h1>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", margin: "0 0 8px", fontWeight: 500 }}>{profile.designation || "Team Leader"}</p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "rgba(255,255,255,0.65)", fontWeight: 600 }}>
                  <Hash size={10} /> {profile.empId}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "rgba(255,255,255,0.65)", fontWeight: 600 }}>
                  <Mail size={10} /> {profile.email}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Content (overlaps banner) ── */}
      <div style={{ maxWidth: 800, margin: "-48px auto 0", padding: "0 16px", position: "relative", zIndex: 1 }}>

        {/* Tab selector */}
        <div style={{ background: "white", borderRadius: 16, padding: 6, display: "flex", gap: 4, boxShadow: "0 4px 24px rgba(99,102,241,0.12)", marginBottom: 20, border: "1px solid rgba(99,102,241,0.08)" }}>
          {[
            { key: "profile", label: "Profile Info", icon: <User size={14} /> },
            { key: "password", label: "Change Password", icon: <Key size={14} /> },
          ].map(tab => (
            <button
              key={tab.key}
              className="tab-item"
              onClick={() => setActiveTab(tab.key)}
              style={{
                flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                padding: "11px 16px", borderRadius: 12, border: "none", cursor: "pointer",
                fontSize: 12, fontWeight: 700, fontFamily: "inherit",
                background: activeTab === tab.key ? "linear-gradient(135deg, #7c3aed, #6366f1)" : "transparent",
                color: activeTab === tab.key ? "white" : "#94a3b8",
                boxShadow: activeTab === tab.key ? "0 4px 14px rgba(124,58,237,0.35)" : "none",
              }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* ── PROFILE TAB ── */}
        <AnimatePresence mode="wait">
          {activeTab === "profile" && (
            <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="profile-card" style={{ background: "white", borderRadius: 20, border: "1px solid rgba(99,102,241,0.08)", boxShadow: "0 2px 16px rgba(99,102,241,0.07)", overflow: "hidden" }}>
                <div style={{ padding: "20px 24px 16px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <h2 style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", margin: 0 }}>Personal Information</h2>
                    <p style={{ fontSize: 11, color: "#94a3b8", margin: "2px 0 0" }}>Your account details</p>
                  </div>
                  {!editMode ? (
                    <button
                      onClick={() => setEditMode(true)}
                      style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", background: "#ede9fe", border: "1px solid #c4b5fd", borderRadius: 10, fontSize: 12, fontWeight: 700, color: "#7c3aed", cursor: "pointer", fontFamily: "inherit" }}
                    >
                      <Edit3 size={13} /> Edit
                    </button>
                  ) : (
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => setEditMode(false)} style={{ display: "flex", alignItems: "center", gap: 5, padding: "8px 12px", background: "#f1f5f9", border: "none", borderRadius: 10, fontSize: 12, fontWeight: 700, color: "#64748b", cursor: "pointer", fontFamily: "inherit" }}>
                        <X size={13} /> Cancel
                      </button>
                      <button
                        onClick={handleEditSave}
                        style={{ display: "flex", alignItems: "center", gap: 5, padding: "8px 14px", background: "linear-gradient(135deg,#7c3aed,#6366f1)", border: "none", borderRadius: 10, fontSize: 12, fontWeight: 700, color: "white", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 12px rgba(124,58,237,0.3)" }}
                      >
                        <Save size={13} /> {editLoading ? "Saving..." : "Save"}
                      </button>
                    </div>
                  )}
                </div>

                <div style={{ padding: "8px 0" }}>
                  {[
                    { icon: <Hash size={15} />, label: "Employee ID", key: "empId", editable: false },
                    { icon: <User size={15} />, label: "Full Name", key: "name", editable: true },
                    { icon: <Mail size={15} />, label: "Email Address", key: "email", editable: true },
                    { icon: <Briefcase size={15} />, label: "Designation", key: "designation", editable: true },
                    { icon: <Shield size={15} />, label: "Role", key: "role", editable: false },
                  ].map((field, i) => (
                    <div key={field.key} className="info-row" style={{ display: "flex", alignItems: "center", padding: "14px 24px", borderBottom: i < 4 ? "1px solid #f8fafc" : "none", gap: 14 }}>
                      <div style={{ width: 36, height: 36, background: "#f5f3ff", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", color: "#7c3aed", flexShrink: 0 }}>
                        {field.icon}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 3px" }}>{field.label}</p>
                        {editMode && field.editable ? (
                          <input
                            value={editForm[field.key] || ""}
                            onChange={e => setEditForm(p => ({ ...p, [field.key]: e.target.value }))}
                            style={{ width: "100%", padding: "6px 10px", borderRadius: 8, border: "1.5px solid #c4b5fd", fontSize: 13, fontWeight: 600, color: "#1e293b", background: "#faf9ff", outline: "none", fontFamily: "inherit", boxSizing: "border-box" }}
                          />
                        ) : (
                          <p style={{ fontSize: 13, fontWeight: 600, color: "#1e293b", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {field.key === "role"
                              ? (profile.role === "TL" ? "Team Leader" : "Employee")
                              : (profile[field.key] || "—")}
                          </p>
                        )}
                      </div>
                      {!field.editable && (
                        <span style={{ fontSize: 9, fontWeight: 800, color: "#94a3b8", background: "#f1f5f9", padding: "3px 8px", borderRadius: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Fixed</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* TL Stats card */}
              <div className="profile-card" style={{ background: "linear-gradient(135deg,#4c1d95,#6d28d9)", borderRadius: 20, padding: 24, marginTop: 16, boxShadow: "0 8px 32px rgba(109,40,217,0.25)", position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: -20, right: -20, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, position: "relative" }}>
                  <Star size={16} style={{ color: "#c4b5fd" }} />
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: "white", margin: 0 }}>Team Leader Privileges</h3>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))", gap: 12, position: "relative" }}>
                  {[
                    { label: "Assign Tasks", icon: "📋" },
                    { label: "View Team Tasks", icon: "👁" },
                    { label: "Review Extensions", icon: "⏱" },
                    { label: "Team Analytics", icon: "📊" },
                  ].map(p => (
                    <div key={p.label} style={{ background: "rgba(255,255,255,0.1)", borderRadius: 12, padding: "12px 14px", border: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 16 }}>{p.icon}</span>
                      <span style={{ fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>{p.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Success toast */}
              <AnimatePresence>
                {editSuccess && (
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
                    style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: "#1e293b", color: "white", padding: "12px 20px", borderRadius: 14, display: "flex", alignItems: "center", gap: 8, boxShadow: "0 8px 30px rgba(0,0,0,0.2)", zIndex: 999, fontSize: 13, fontWeight: 600 }}>
                    <CheckCircle2 size={16} style={{ color: "#10b981" }} /> Profile updated successfully!
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* ── PASSWORD TAB ── */}
          {activeTab === "password" && (
            <motion.div key="password" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="profile-card" style={{ background: "white", borderRadius: 20, border: "1px solid rgba(99,102,241,0.08)", boxShadow: "0 2px 16px rgba(99,102,241,0.07)", overflow: "hidden" }}>
                <div style={{ padding: "20px 24px 16px", borderBottom: "1px solid #f1f5f9" }}>
                  <h2 style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", margin: 0 }}>Change Password</h2>
                  <p style={{ fontSize: 11, color: "#94a3b8", margin: "2px 0 0" }}>Keep your account secure with a strong password</p>
                </div>

                <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
                  <PwField field="current" label="Current Password" placeholder="Enter your current password" />
                  <PwField field="newPw" label="New Password" placeholder="At least 6 characters" />
                  <PwField field="confirm" label="Confirm New Password" placeholder="Repeat new password" />

                  {pwErrors.general && (
                    <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 10, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#b91c1c", fontWeight: 600 }}>
                      <AlertCircle size={14} /> {pwErrors.general}
                    </div>
                  )}

                  {/* Password strength hint */}
                  {pwForm.newPw && (
                    <div style={{ background: "#f8f7ff", borderRadius: 10, padding: "10px 14px", border: "1px solid #e9d5ff" }}>
                      <p style={{ fontSize: 10, fontWeight: 700, color: "#7c3aed", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: "0.07em" }}>Strength</p>
                      <div style={{ display: "flex", gap: 4 }}>
                        {[
                          pwForm.newPw.length >= 6,
                          /[A-Z]/.test(pwForm.newPw),
                          /[0-9]/.test(pwForm.newPw),
                          /[^A-Za-z0-9]/.test(pwForm.newPw),
                        ].map((passed, i) => (
                          <div key={i} style={{ flex: 1, height: 4, borderRadius: 99, background: passed ? "#7c3aed" : "#e2e8f0", transition: "background 0.3s" }} />
                        ))}
                      </div>
                      <p style={{ fontSize: 10, color: "#94a3b8", margin: "5px 0 0", fontWeight: 500 }}>
                        Tip: Use uppercase, numbers & symbols for a stronger password.
                      </p>
                    </div>
                  )}

                  <button
                    onClick={handlePasswordUpdate}
                    disabled={pwLoading}
                    style={{ padding: "13px", background: "linear-gradient(135deg,#7c3aed,#6366f1)", border: "none", borderRadius: 14, fontSize: 13, fontWeight: 700, color: "white", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 16px rgba(124,58,237,0.35)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: pwLoading ? 0.7 : 1 }}
                  >
                    {pwLoading ? <><RefreshCw size={14} className="animate-spin" /> Updating...</> : <><Key size={14} /> Update Password</>}
                  </button>
                </div>
              </div>

              {/* Security tips */}
              <div className="profile-card" style={{ background: "white", borderRadius: 20, border: "1px solid rgba(99,102,241,0.08)", boxShadow: "0 2px 16px rgba(99,102,241,0.07)", marginTop: 16, padding: 20 }}>
                <h3 style={{ fontSize: 12, fontWeight: 700, color: "#64748b", margin: "0 0 14px", textTransform: "uppercase", letterSpacing: "0.07em" }}>Security Tips</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[
                    "Use at least 8 characters with a mix of letters, numbers, and symbols.",
                    "Don't reuse passwords from other accounts.",
                    "Change your password regularly for better security.",
                  ].map((tip, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                      <div style={{ width: 20, height: 20, background: "#f5f3ff", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                        <ChevronRight size={11} style={{ color: "#7c3aed" }} />
                      </div>
                      <p style={{ fontSize: 12, color: "#64748b", margin: 0, lineHeight: 1.5, fontWeight: 500 }}>{tip}</p>
                    </div>
                  ))}
                </div>
              </div>

              <AnimatePresence>
                {pwSuccess && (
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
                    style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: "#1e293b", color: "white", padding: "12px 20px", borderRadius: 14, display: "flex", alignItems: "center", gap: 8, boxShadow: "0 8px 30px rgba(0,0,0,0.2)", zIndex: 999, fontSize: 13, fontWeight: 600 }}>
                    <CheckCircle2 size={16} style={{ color: "#10b981" }} /> Password updated successfully!
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TLProfile;