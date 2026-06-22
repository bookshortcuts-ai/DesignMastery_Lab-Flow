import React, { useState } from "react";
import { useAppState } from "../stateContext";
import { UserRole, User } from "../types";
import { 
  Settings2, Sliders, Palette, Users, ShieldAlert, Plus, 
  Trash2, RotateCcw, Activity, FileText, CheckCircle, ChevronRight, X 
} from "lucide-react";

export const SettingsTab: React.FC = () => {
  const { 
    currentUser, 
    users, 
    brandColors, 
    auditLogs, 
    updateBranding, 
    createUser, 
    updateUser, 
    deleteUser, 
    resetPassword 
  } = useAppState();

  const [activeSegment, setActiveSegment] = useState<"branding" | "users" | "audit">("branding");

  // User form states
  const [showUserForm, setShowUserForm] = useState(false);
  const [newUserId, setNewUserId] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<UserRole>(UserRole.MEMBER);
  const [newUserAvatar, setNewUserAvatar] = useState("");
  const [newSkills, setNewSkills] = useState("");

  const isSuperAdmin = currentUser?.role === UserRole.SUPER_ADMIN;

  // Automated ID Generator Utility for DML-prefixed user accounts
  const getNextAvailableIdSuffix = () => {
    let maxId = 0;
    users.forEach(u => {
      const match = u.id.match(/^DML(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxId) {
          maxId = num;
        }
      }
    });
    const nextNum = maxId === 0 ? 1 : maxId + 1;
    return nextNum.toString().padStart(3, "0");
  };

  const handleOpenUserForm = () => {
    setNewUserId(getNextAvailableIdSuffix());
    setShowUserForm(true);
  };

  const handleBrandingPreset = (primary: string, bg: string) => {
    updateBranding(primary, bg);
    alert(`System customized preset accent set to "${primary}". Refreshing style bindings...`);
  };

  const handleRegisterUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserId.trim() || !newUserName.trim() || !newUserEmail.trim()) return;

    const formattedId = "DML" + newUserId.replace(/\D/g, "").padStart(3, "0");
    
    // Check duplication
    if (users.some(u => u.id === formattedId)) {
      alert(`Account with Member ID "${formattedId}" already exists under active directory registry!`);
      return;
    }

    const defaultAvatar = newUserAvatar.trim() || `https://images.unsplash.com/photo-${Math.floor(Math.random() * 1000 + 1500000)}?auto=format&fit=crop&w=150&q=80`;
    const skillsArray = newSkills.split(",").map(s => s.trim()).filter(s => s.length > 0);

    const userNameClean = newUserName.trim().replace(/\s+/g, "");
    const defaultRawPassword = `DML@${userNameClean}2026#`;

    const newUser: User = {
      id: formattedId,
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      role: newUserRole,
      passwordHash: "dml123", // placeholder; stateContext handles the secure hashing
      forcedPasswordReset: true, // force password reset upon first entry!
      avatar: defaultAvatar,
      isActive: true,
      skills: skillsArray.length > 0 ? skillsArray : ["Graphic Designer", "Asset Layout"],
      badgesEarned: [],
      performanceScore: 85,
      activityLevel: 75
    };

    createUser(newUser);
    setShowUserForm(false);
    
    // Reset Form
    setNewUserId("");
    setNewUserName("");
    setNewUserEmail("");
    setNewUserRole(UserRole.MEMBER);
    setNewUserAvatar("");
    setNewSkills("");
    alert(`Creative designer account [${formattedId}] registered successfully!\n\nDefault Password Format Enforced: "${defaultRawPassword}"\n\nFirst login security mandate has been enabled.`);
  };

  const handleToggleActive = (usr: User) => {
    if (usr.id === currentUser?.id) {
      alert("Self negation block. You cannot disable your own active super credentials.");
      return;
    }
    updateUser({ ...usr, isActive: !usr.isActive });
  };

  const handleResetPassword = (uId: string, uName: string) => {
    const rawPass = `DML@${uName.replace(/\s+/g, "")}2026#`;
    if (confirm(`Are you sure you want to restore ${uName}'s security sequence back to the default format "${rawPass}"?\n\nThis will re-arm the First Login password reset security protocol.`)) {
      resetPassword(uId);
      alert(`Triggered credentials reset successfully for ${uName}.\n\nNext session entry will enforce replacing "${rawPass}" with a high-entropy password.`);
    }
  };

  const handleDeleteUser = (uId: string, uName: string) => {
    if (uId === currentUser?.id) {
      alert("Access block. Self deletion aborted.");
      return;
    }
    if (confirm(`Permanently terminate Jatin Yogi's credential ledger for ${uName}? Directory mapping indices will clear.`)) {
      deleteUser(uId);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* LEFT NAVIGATION COLUMN (3cols) */}
      <div className="lg:col-span-3 bg-white p-4 border border-pink-100/30 rounded-2xl shadow-sm space-y-1.5">
        <p className="text-[9px] font-mono text-gray-400 uppercase tracking-widest pl-3.5 mb-2 leading-none">Settings Sections</p>
        
        <button
          onClick={() => setActiveSegment("branding")}
          className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold leading-none cursor-pointer flex items-center space-x-2 transition-colors ${
            activeSegment === "branding" 
              ? "bg-[#222222] text-[#FFFFFF]" 
              : "text-gray-500 hover:bg-gray-50 hover:text-[#222222]"
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>Branding Themes</span>
        </button>

        <button
          onClick={() => setActiveSegment("users")}
          className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold leading-none cursor-pointer flex items-center space-x-2 transition-colors ${
            activeSegment === "users" 
              ? "bg-[#222222] text-[#FFFFFF]" 
              : "text-gray-500 hover:bg-gray-50 hover:text-[#222222]"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Teammate Accounts</span>
        </button>

        <button
          onClick={() => setActiveSegment("audit")}
          className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold leading-none cursor-pointer flex items-center space-x-2 transition-colors ${
            activeSegment === "audit" 
              ? "bg-[#222222] text-[#FFFFFF]" 
              : "text-gray-500 hover:bg-gray-50 hover:text-[#222222]"
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Cryptographic Audits</span>
        </button>
      </div>

      {/* RIGHT WORKSPACE CONFIG CONSOLE (9cols) */}
      <div className="lg:col-span-9 bg-white border border-[#F8D7E8]/40 shadow-sm rounded-3xl p-6 h-[510px] overflow-y-auto">
        
        {/* SEGMENT 1: BRANDING & THEMES */}
        {activeSegment === "branding" && (
          <div className="space-y-6">
            <div>
              <h3 className="font-display font-extrabold text-[#222222] text-sm">
                DesignMastery_Lab Corporate Branding Presets
              </h3>
              <p className="text-xs text-gray-400">Tweak theme accents and active glow indicators across all devices.</p>
            </div>

            {/* Current Palette Indicators */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3.5 border border-gray-150 rounded-2xl text-center space-y-2 bg-[#FAF9FA]">
                <div className="w-full h-10 rounded-xl border border-gray-100 bg-[#FFFFFF]" />
                <p className="text-xs font-bold text-gray-700 leading-none">Canvas White</p>
                <span className="text-[10px] text-gray-400 font-mono">#FFFFFF</span>
              </div>

              <div className="p-3.5 border border-gray-150 rounded-2xl text-center space-y-2 bg-[#FAF9FA]">
                <div 
                  className="w-full h-10 rounded-xl" 
                  style={{ backgroundColor: brandColors.bgLight }}
                />
                <p className="text-xs font-bold text-gray-700 leading-none">Ambient Light Pink</p>
                <span className="text-[10px] text-gray-400 font-mono">{brandColors.bgLight}</span>
              </div>

              <div className="p-3.5 border border-gray-150 rounded-2xl text-center space-y-2 bg-[#FAF9FA]">
                <div 
                  className="w-full h-10 rounded-xl" 
                  style={{ backgroundColor: brandColors.primary }}
                />
                <p className="text-xs font-bold text-gray-700 leading-none">Premium Pink Accent</p>
                <span className="text-[10px] text-gray-400 font-mono">{brandColors.primary}</span>
              </div>

              <div className="p-3.5 border border-gray-150 rounded-2xl text-center space-y-2 bg-[#FAF9FA]">
                <div className="w-full h-10 rounded-xl bg-[#222222]" />
                <p className="text-xs font-bold text-gray-700 leading-none">Premium Deep Charcoal</p>
                <span className="text-[10px] text-gray-400 font-mono">#222222</span>
              </div>
            </div>

            {/* Preset selectors list */}
            <div className="border-t border-gray-100 pt-5 space-y-4">
              <h4 className="text-xs font-bold text-[#222222] uppercase tracking-widest flex items-center space-x-1">
                <Palette className="w-4 h-4 text-brand-premium" />
                <span>Trigger Dynamic Layout Color Schemes</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  { name: "Original Pink (DesignMastery Palette)", desc: "Soft ambient pink lines with #E75480 and #F8D7E8", primary: "#E75480", bg: "#F8D7E8" },
                  { name: "Acid Lime (High Intensity Dark)", desc: "Glow cyber themes with deep fluorescent green", primary: "#10B981", bg: "#D1FAE5" },
                  { name: "Digital Cyan (SaaS Enterprise)", desc: "Corporate tech grids featuring deep steel blue", primary: "#3B82F6", bg: "#DBEAFE" },
                  { name: "Vibrant Violet (Lux Edition)", desc: "Luxury royal gradients matching 3D Splines design", primary: "#8B5CF6", bg: "#EDE9FE" }
                ].map((p, idx) => (
                  <div 
                    key={idx}
                    onClick={() => handleBrandingPreset(p.primary, p.bg)}
                    className="p-4 rounded-xl border border-pink-100/10 bg-gray-50/40 hover:bg-[#FAF9FA] hover:border-brand-premium/20 cursor-pointer flex items-center justify-between text-left transition-all"
                  >
                    <div>
                      <h5 className="font-bold text-xs text-gray-800 leading-tight">{p.name}</h5>
                      <p className="text-[10px] text-gray-400 mt-1">{p.desc}</p>
                    </div>
                    <div className="flex space-x-1.5 pl-3">
                      <span className="w-4 h-4 rounded-full" style={{ backgroundColor: p.primary }} />
                      <span className="w-4 h-4 rounded-full" style={{ backgroundColor: p.bg }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* SEGMENT 2: TEAMMATE REGISTRY */}
        {activeSegment === "users" && (
          <div className="space-y-4">
            
            {/* Table title */}
            <div className="flex justify-between items-center pb-2">
              <div>
                <h3 className="font-display font-extrabold text-[#222222] text-sm">
                  Teammate Credentials & Account Registry
                </h3>
                <p className="text-xs text-gray-400">Total {users.length} active logs registered.</p>
              </div>

              <button 
                onClick={handleOpenUserForm}
                className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-brand-premium text-white font-semibold text-xs cursor-pointer shadow-sm hover:bg-brand-premium/95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Register Teammate</span>
              </button>
            </div>

            {/* List users container */}
            <div className="divide-y divide-gray-50 max-h-[350px] overflow-y-auto border border-pink-100/10 rounded-xl pr-1">
              {users.map((usr) => (
                <div key={usr.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {/* Left profile name details */}
                  <div className="flex items-center space-x-3.5">
                    <img referrerPolicy="no-referrer" src={usr.avatar} className="w-10 h-10 rounded-xl object-cover" alt="" />
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <p className="text-xs font-bold text-gray-800 leading-none">{usr.name}</p>
                        <span className="text-[8px] font-mono bg-pink-100/50 text-brand-premium px-1.5 py-0.2 rounded font-bold uppercase leading-none">
                          {usr.id}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 font-semibold font-mono tracking-tight pt-1 leading-none">
                        {usr.role.replace("_", " ")} • {usr.email}
                      </p>
                    </div>
                  </div>

                  {/* Actions segment */}
                  <div className="flex items-center space-x-2 text-xs self-end sm:self-center">
                    
                    {/* Reset Password */}
                    <button
                      onClick={() => handleResetPassword(usr.id, usr.name)}
                      className="p-1 px-2.5 rounded hover:bg-gray-50 text-gray-500 hover:text-brand-premium border border-gray-150 inline-flex items-center space-x-1 font-bold text-[10px] cursor-pointer"
                      title="Enforce dml123 credentials"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Access</span>
                    </button>

                    {/* Disable Toggle status */}
                    <button
                      onClick={() => handleToggleActive(usr)}
                      className={`p-1 px-2.5 rounded font-bold text-[10px] cursor-pointer ${
                        usr.isActive 
                          ? "bg-green-50 text-green-600 border border-green-200" 
                          : "bg-red-50 text-red-600 border border-red-200"
                      }`}
                    >
                      {usr.isActive ? "Credentials Active" : "Suspended"}
                    </button>

                    {/* Delete account */}
                    <button
                      onClick={() => handleDeleteUser(usr.id, usr.name)}
                      className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 cursor-pointer"
                      title="Deplane ledger record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* SEGMENT 3: CRYPTOGRAPHIC AUDIT LOGS */}
        {activeSegment === "audit" && (
          <div className="space-y-4">
            <div>
              <h3 className="font-display font-extrabold text-[#222222] text-sm flex items-center space-x-1.5">
                <Activity className="w-4 h-4 text-brand-premium animate-pulse" />
                <span>Secure Audit Activity ledger logs</span>
              </h3>
              <p className="text-xs text-gray-400">Trace transactional directives, uploads, resets, and status overrides inside DM Flow.</p>
            </div>

            {/* Logs table list */}
            <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-3 bg-gray-50/50 rounded-xl border border-pink-50 flex items-start justify-between text-[11px] gap-2">
                  <div className="space-y-1">
                    <p className="text-gray-700 font-semibold font-sans">{log.action}</p>
                    <div className="flex items-center space-x-1.5 text-[9px] text-gray-400 font-mono font-medium">
                      <span className="text-brand-premium font-semibold uppercase">{log.userName}</span>
                      <span>({log.userId})</span>
                    </div>
                  </div>
                  <span className="text-[9px] text-gray-400 font-mono text-right whitespace-nowrap pt-0.5">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>

          </div>
        )}

      </div>

      {/* USER CREATION POPUP DIALOG FORM (Only Super Admin/Admin) */}
      {showUserForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 space-y-4 border border-pink-100">
            
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-display font-extrabold text-[#222222] text-sm flex items-center space-x-2">
                <Users className="w-4.5 h-4.5 text-brand-premium" />
                <span>Register Workspace Talent</span>
              </h3>
              <button onClick={() => setShowUserForm(false)} className="text-gray-400 text-xs">X</button>
            </div>

            <form onSubmit={handleRegisterUser} className="space-y-4 text-xs">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700 block">MEMBER INDEX ID *</label>
                  <div className="flex items-center border border-pink-100 rounded-lg bg-[#FAF9FA] overflow-hidden pr-2">
                    <span className="p-2.5 bg-pink-100/40 text-brand-premium font-bold font-mono">DML</span>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 005"
                      maxLength={3}
                      value={newUserId}
                      onChange={(e) => setNewUserId(e.target.value)}
                      className="flex-1 p-2 bg-transparent focus:outline-none text-xs font-mono font-semibold"
                    />
                  </div>
                  <span className="text-[9px] text-[#E75480] font-mono block font-bold mt-1">
                    ✓ Auto-generated unique ID
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700">WORKSPACE ROLE *</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                    className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs font-semibold text-gray-700 focus:outline-none"
                  >
                    <option value={UserRole.MEMBER}>Member Designer</option>
                    <option value={UserRole.ADMIN}>Operational Admin</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">FULL CREATIVE NAME *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rohan Das"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">EMAIL ADDRESS *</label>
                <input
                  type="email"
                  required
                  placeholder="rohan@designmasterylab.com"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">Competencies & Skills</label>
                <input
                  type="text"
                  placeholder="Motion design, CSS backdrop, Figma, Vector layout"
                  value={newSkills}
                  onChange={(e) => setNewSkills(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">MEMBER AVATAR URL (OPTIONAL)</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={newUserAvatar}
                  onChange={(e) => setNewUserAvatar(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs font-mono"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-gray-150">
                <button
                  type="button"
                  onClick={() => setShowUserForm(false)}
                  className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg font-semibold text-gray-500"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-brand-premium text-white font-semibold font-display shadow-md hover:bg-brand-premium/90"
                >
                  Register credential
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
