import React, { useState } from "react";
import { StateProvider, useAppState } from "./stateContext";
import { UserRole } from "./types";
import { Sidebar } from "./components/Sidebar";
import { HomeDashboard } from "./components/HomeDashboard";
import { ProjectsTab } from "./components/ProjectsTab";
import { ResourcesTab } from "./components/ResourcesTab";
import { AnnouncementsTab } from "./components/AnnouncementsTab";
import { NotificationsTab } from "./components/NotificationsTab";
import { MembersTab } from "./components/MembersTab";
import { ProfileTab } from "./components/ProfileTab";
import { TeamChatTab } from "./components/TeamChatTab";
import { SettingsTab } from "./components/SettingsTab";
import { AdminDashboard } from "./components/AdminDashboard";
import { AIHelpdeskTab } from "./components/AIHelpdeskTab";
import { UserProfileModal } from "./components/UserProfileModal";
import { DMLogo } from "./components/DMLogo";
import { ProfileDropdown } from "./components/ProfileDropdown";
import { 
  Lock, ArrowRight, Eye, EyeOff, Layout, Globe, Star, Award, 
  Menu, X, Sparkles, AlertCircle, RefreshCw, Key
} from "lucide-react";

const AppContent: React.FC = () => {
  const { 
    currentUser, 
    login, 
    logout, 
    changePassword, 
    users, 
    brandColors, 
    globalSearch, 
    setGlobalSearch 
  } = useAppState();

  // Route states: "landing" | "login" | "forced_reset" | "workspace"
  const [route, setRoute] = useState<"landing" | "login" | "forced_reset" | "workspace">(() => {
    // If user cached on reload, jump straight to workspace
    const cachedUser = localStorage.getItem("dm_flow_current_user");
    if (cachedUser) {
      const parsed = JSON.parse(cachedUser);
      return parsed.forcedPasswordReset ? "forced_reset" : "workspace";
    }
    return "landing";
  });

  // Current active workspace tab
  const [activeTab, setActiveTab] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Inactivity Auto-logout protocol (15 minutes)
  React.useEffect(() => {
    if (route !== "workspace" || !currentUser) return;

    let inactivityTimer: any;
    const INACTIVITY_LIMIT = 15 * 60 * 1000; // 15 mins in milliseconds

    const handleInactivityLogout = () => {
      logout();
      setRoute("landing");
      alert("Operational Security Notice: Your workspace session has expired due to 15 minutes of inactivity.");
    };

    const resetInactivityTimer = () => {
      clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(handleInactivityLogout, INACTIVITY_LIMIT);
    };

    const monitoredEvents = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"];
    monitoredEvents.forEach(evt => window.addEventListener(evt, resetInactivityTimer));

    resetInactivityTimer();

    return () => {
      clearTimeout(inactivityTimer);
      monitoredEvents.forEach(evt => window.removeEventListener(evt, resetInactivityTimer));
    };
  }, [route, currentUser, logout]);

  // Authentication states
  const [inputMemberId, setInputMemberId] = useState("");
  const [inputPassword, setInputPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Forced password states
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdError, setPwdError] = useState<string | null>(null);

  // Inter-tab trigger links from dashboard quick actions
  const [quickActionTrigger, setQuickActionTrigger] = useState<string>("");
  const [sharedSelectedProject, setSharedSelectedProject] = useState<any>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!inputMemberId.trim() || !inputPassword.trim()) {
      setAuthError("Member ID and password fields must be filled.");
      return;
    }

    const { success, error } = login(inputMemberId, inputPassword);
    if (success) {
      // Find matching user records dynamically from state
      const searchKey = inputMemberId.trim().toLowerCase();
      const matched = users.find(u => 
        u.id.toLowerCase() === searchKey || 
        u.name.toLowerCase() === searchKey ||
        (searchKey === "superadmin" && u.role === UserRole.SUPER_ADMIN) ||
        (searchKey === "admin" && u.role === UserRole.ADMIN)
      );
      
      if (matched && matched.forcedPasswordReset) {
        setRoute("forced_reset");
      } else {
        setRoute("workspace");
        setActiveTab("home");
      }
      
      // Reset credentials fields
      setInputMemberId("");
      setInputPassword("");
    } else {
      setAuthError(error || "Invalid authentication credentials.");
    }
  };

  const handleForcedPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError(null);
    if (!newPassword.trim()) {
      setPwdError("Please enter your new password.");
      return;
    }
    if (newPassword.trim().length < 5) {
      setPwdError("Security policy mandates password length must be at least 5 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError("Passwords mismatch. Please confirm your typed security sequence.");
      return;
    }

    changePassword(newPassword.trim());
    setRoute("workspace");
    setActiveTab("home");
    setNewPassword("");
    setConfirmPassword("");
  };

  const triggerLogout = () => {
    logout();
    setRoute("landing");
  };

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-brand-premium selection:text-white bg-[#FAF9FA]">
      
      {/* 1. HOMEPAGE PORTAL (LANDING SCENE) */}
      {route === "landing" && (
        <div className="flex-1 flex flex-col justify-between">
          {/* Header Branding Row on Landing */}
          <header className="max-w-7xl w-full mx-auto px-6 py-5 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <DMLogo size={40} glow={true} className="shadow-lg transition-transform hover:scale-105 duration-300" />
              <div>
                <h1 className="font-display font-extrabold text-[#222222] tracking-wider text-base leading-none">
                  DesignMastery_Lab
                </h1>
                <span className="text-[10px] text-gray-400 font-mono tracking-widest font-semibold leading-none">
                  DM FLOW
                </span>
              </div>
            </div>

            <button 
              onClick={() => setRoute("login")}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#222222] text-[#FFFFFF] hover:bg-[#E75480] transition-colors shadow-md cursor-pointer"
            >
              Sign In to Workspace
            </button>
          </header>

          {/* Hero segment */}
          <main className="max-w-7xl w-full mx-auto px-6 py-12 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-6 md:space-y-8 z-10 text-left">
              <span className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-brand-light/35 text-brand-premium text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 animate-spin-slow" />
                <span>DM FLOW TEAM MANAGEMENT PLATFORM</span>
              </span>

              <h2 className="text-4xl md:text-5xl font-display font-extrabold text-[#222222] tracking-tight leading-[1.1] max-w-lg">
                Convert your design ideas directly <span className="text-brand-premium drop-shadow-sm">Into Aesthetic Reality</span>.
              </h2>

              <p className="text-sm text-gray-500 leading-relaxed max-w-md">
                The official DesignMastery_Lab workspace where projects, resources, notifications and team management comes together in one professional full-contrast platform.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <button 
                  onClick={() => setRoute("login")}
                  className="px-6 py-3.5 rounded-xl text-xs font-extrabold bg-[#222222] text-[#FFFFFF] hover:bg-brand-premium transition-all duration-150 inline-flex items-center space-x-2 shadow-lg hover:scale-[1.02] cursor-pointer"
                >
                  <span>Open Active Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                
                <a 
                  href="https://designmasterylab.wixsite.com/portfolio" 
                  target="_blank" 
                  rel="noreferrer"
                  className="px-6 py-3.5 rounded-xl text-xs font-extrabold bg-white text-gray-700 hover:text-brand-premium hover:bg-pink-50 border border-gray-100 shadow-sm transition-all duration-150 inline-flex items-center space-x-1.5 cursor-pointer"
                >
                  <Globe className="w-4 h-4 text-brand-premium" />
                  <span>View Official Wix Portfolio</span>
                </a>
              </div>
            </div>

            {/* Visual design representation on Hero */}
            <div className="relative flex justify-center items-center">
              <div className="absolute w-80 h-80 bg-brand-light/30 rounded-full blur-3xl -z-10 animate-pulse" />
              
              <div className="p-8 rounded-3xl bg-white border border-[#F8D7E8]/40 shadow-2xl relative w-full max-w-sm overflow-hidden text-left">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
                  </div>
                  <span className="text-[9px] font-mono font-bold text-brand-premium">CREATIVE NODE GATEWAY</span>
                </div>

                <div className="space-y-4">
                  {/* Glowing graphic element */}
                  <div 
                    className="h-32 rounded-2xl flex flex-col justify-end p-4 text-[#FFFFFF] relative overflow-hidden"
                    style={{ 
                      background: `linear-gradient(135deg, ${brandColors.primary} 0%, #222222 100%)`,
                      boxShadow: `0 8px 24px rgba(231, 84, 128, 0.3)`
                    }}
                  >
                    <p className="text-[10px] font-mono text-pink-200">MASTER BRAND DIRECTIVE</p>
                    <h3 className="font-display font-extrabold text-sm leading-tight">DesignMastery_Lab</h3>
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-2 w-14 bg-brand-light/75 rounded" />
                    <div className="h-3 w-full bg-gray-50 rounded border border-gray-100" />
                    <div className="h-3 w-5/6 bg-gray-50 rounded border border-gray-100" />
                  </div>
                </div>

                {/* Micro badge indicator */}
                <div className="pt-4 mt-4 border-t border-gray-50 flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    <Award className="w-3.5 h-3.5 text-brand-premium" />
                    <span className="text-[9px] font-mono font-semibold text-gray-400">JATIN YOGI • FOUNDER</span>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                </div>
              </div>
            </div>

          </main>

          {/* Footer Guidelines */}
          <footer className="w-full bg-white border-t border-pink-50 py-8 leading-none px-6">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-center sm:text-left">
              <div>
                <p className="text-xs font-bold text-[#222222]">DesignMastery_Lab</p>
                <p className="text-[10px] text-gray-400 mt-1">Convert Idea Into Design</p>
              </div>
              <div className="text-xs space-y-1 sm:text-right">
                <p className="text-gray-400">
                  Portfolio:{" "}
                  <a 
                    href="https://designmasterylab.wixsite.com/portfolio" 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-brand-premium font-semibold hover:underline"
                  >
                    designmasterylab.wixsite.com/portfolio
                  </a>
                </p>
                <p className="text-[10px] text-gray-400">© DesignMastery_Lab. All Rights Reserved.</p>
              </div>
            </div>
          </footer>
        </div>
      )}

      {/* 2. AUTHENTICATION SYSTEM (LOGIN PORTAL) */}
      {route === "login" && (
        <div className="flex-1 flex flex-col justify-between min-h-screen bg-gradient-to-tr from-white via-[#FFF0F4] to-[#FFF5F7]">
          <header className="max-w-7xl w-full mx-auto px-6 py-5">
            <button 
              onClick={() => setRoute("landing")}
              className="text-xs font-bold text-gray-500 hover:text-brand-premium transition-colors cursor-pointer flex items-center space-x-1"
            >
              <span>← Back to landing page</span>
            </button>
          </header>

          <main className="max-w-md w-full mx-auto px-6 py-12 flex flex-col items-center">
            
            <div className="w-full p-8 rounded-3xl bg-white/90 backdrop-blur-md border border-pink-100 shadow-2xl space-y-6 text-left relative overflow-hidden">
              <div className="absolute right-0 top-0 w-32 h-32 bg-pink-200/20 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute left-0 bottom-0 w-32 h-32 bg-purple-200/20 rounded-full blur-2xl pointer-events-none" />
              
              <div className="text-center space-y-1 relative z-10">
                <DMLogo size={56} glow={true} className="mx-auto mb-3 shadow-md" />
                <h3 className="font-display font-black text-[#1c191a] text-lg tracking-tight uppercase">
                  DM FLOW
                </h3>
                <p className="text-[10px] text-brand-premium font-mono font-extrabold tracking-widest uppercase">
                  Convert Idea Into Design
                </p>
                <p className="text-xs text-gray-400 mt-2 font-medium">DesignMastery_Lab Gateway Node</p>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 flex items-start space-x-2 text-xs relative z-10 animate-shake">
                  <AlertCircle className="w-4.5 h-4.5 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs relative z-10">
                
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-700 block tracking-wide uppercase text-[10px]">USERNAME / MEMBER ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter Username or Member ID (e.g. superadmin)"
                    value={inputMemberId}
                    onChange={(e) => setInputMemberId(e.target.value)}
                    className="w-full p-3.5 bg-white/90 border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-premium/20 focus:border-brand-premium text-xs font-semibold font-mono shadow-sm transition-all text-[#1c191a]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="font-bold text-gray-700 block tracking-wide uppercase text-[10px]">SECURITY PASSWORD *</label>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Enter security password sequence..."
                      value={inputPassword}
                      onChange={(e) => setInputPassword(e.target.value)}
                      className="w-full p-3.5 bg-white/90 border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-premium/20 focus:border-brand-premium text-xs font-semibold text-[#1c191a] shadow-sm transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => !prev)}
                      className="absolute right-3.5 top-3.5 text-gray-400 hover:text-brand-premium cursor-pointer transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 rounded-xl bg-[#222222] hover:bg-brand-premium text-white transition-all duration-300 font-bold tracking-wide shadow-md hover:shadow-pink-500/10 active:scale-[0.98] cursor-pointer font-display text-xs mt-3 flex items-center justify-center space-x-2"
                >
                  <Lock className="w-4.5 h-4.5" />
                  <span>AUTHENTICATE & LOG IN</span>
                </button>

              </form>

            </div>

          </main>

          <footer className="py-6 text-center text-[10px] text-gray-400 font-mono">
            <span>© DesignMastery_Lab operational gateway checks active.</span>
          </footer>
        </div>
      )}

      {/* 3. FIRST LOGIN EXPERIENCE (FORCE PASSWORD RESET MANDATE) */}
      {route === "forced_reset" && (
        <div className="flex-1 flex flex-col justify-center max-w-md w-full mx-auto px-6 py-12">
          
          <div className="p-8 rounded-3xl bg-white border-2 border-brand-premium shadow-2xl space-y-5 text-left relative overflow-hidden">
            <div className="absolute right-0 top-0 w-24 h-24 bg-brand-light/40 rounded-full blur-2xl pointer-events-none" />
            
            <div className="text-center space-y-1">
              <div className="p-3 bg-brand-premium/15 text-brand-premium rounded-xl w-11 h-11 flex items-center justify-center mx-auto mb-3">
                <Key className="w-5 h-5 animate-bounce" />
              </div>
              <h3 className="font-display font-extrabold text-[#222222] text-[#222222] text-sm">
                First Login Action Mandated
              </h3>
              <p className="text-xs text-gray-400">Welcome to DM Flow. Please configure personal password.</p>
            </div>

            {pwdError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 font-medium text-xs">
                {pwdError}
              </div>
            )}

            <form onSubmit={handleForcedPasswordSubmit} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="font-bold text-gray-700">NEW SECURE PASSWORD *</label>
                <input
                  type="password"
                  required
                  placeholder="Draft personal secret sequence..."
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs"
                />
                <span className="text-[9px] text-gray-400 font-mono">Min 5 values recommended for operations.</span>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">CONFIRM PASSWORD *</label>
                <input
                  type="password"
                  required
                  placeholder="Repeat personal secret sequence..."
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-brand-premium text-white hover:bg-brand-premium/90 rounded-xl font-bold font-display shadow-md transition-all cursor-pointer"
              >
                Configure Secure Credentials
              </button>

            </form>

          </div>

        </div>
      )}

      {/* 4. WORKSPACE CONTROLLER LAYOUT */}
      {route === "workspace" && (
        <div className="flex-1 flex flex-col lg:flex-row min-h-screen">
          
          {/* Responsive Header Row for Mobile devices */}
          <header className="lg:hidden bg-white border-b border-pink-50 p-3.5 flex items-center justify-between sticky top-0 z-40 shadow-sm">
            <div className="flex items-center space-x-2">
              <DMLogo size={32} glow={false} />
              <span className="font-display font-extrabold text-sm text-[#222222]">DM Flow</span>
            </div>

            <div className="flex items-center space-x-2">
              <ProfileDropdown onLogout={triggerLogout} setActiveTab={setActiveTab} />
              <div className="w-[1px] h-6 bg-pink-100" />
              <button 
                onClick={() => setMobileMenuOpen(prev => !prev)}
                className="p-1.5 rounded-lg hover:bg-gray-50 text-gray-500 cursor-pointer text-xs"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </header>

          {/* Persistent Modular Sidebar on Desk / Drawer on Mobile */}
          <Sidebar 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            onLogout={triggerLogout}
            mobileOpen={mobileMenuOpen}
            setMobileOpen={setMobileMenuOpen}
          />

          {/* Active rendering view space right side */}
          <div className="flex-1 pt-4 pb-12 px-4 lg:p-10 lg:pl-[19rem] max-w-7xl mx-auto w-full space-y-6">
            
            {/* Desktop Topbar Header Row */}
            <div className="hidden lg:flex justify-between items-center pb-4 border-b border-pink-100/60">
              <div>
                <h2 className="font-display font-bold text-gray-800 text-base uppercase tracking-wide">
                  {activeTab === "home" && "Console Dashboard"}
                  {activeTab === "projects" && "Digital Project Board"}
                  {activeTab === "resources" && "DM Asset Vault"}
                  {activeTab === "announcements" && "Workspace Broadcasts"}
                  {activeTab === "chat" && "Secure Team Chatroom"}
                  {activeTab === "notifications" && "Signal Alerts & Notifications"}
                  {activeTab === "members" && "DML Member Index"}
                  {activeTab === "profile" && "Personal Secure Profile"}
                  {activeTab === "ai-helpdesk" && "DML Flow AI Copilot"}
                  {activeTab === "admin-dashboard" && "Workspace Administration Console"}
                  {activeTab === "settings" && "Master Console Configuration"}
                </h2>
                <p className="text-[10px] text-gray-400 font-mono tracking-wider">
                  SYSTEM SECURITY STATUS: <span className="text-[#E75480] font-bold">MUTUAL SSL ENCRYPTED</span>
                </p>
              </div>

              <div className="flex items-center space-x-4">
                <ProfileDropdown onLogout={triggerLogout} setActiveTab={setActiveTab} />
              </div>
            </div>
            
            {/* Tab view routing mappings */}
            {activeTab === "home" && (
              <HomeDashboard 
                setActiveTab={setActiveTab} 
                onQuickAction={(actionStr) => {
                  setQuickActionTrigger(actionStr);
                  if (actionStr === "CREATE_PROJECT") {
                    setActiveTab("projects");
                  } else if (actionStr === "SEND_BROADCAST") {
                    setActiveTab("announcements");
                  } else if (actionStr === "CREATE_BADGE") {
                    setActiveTab("members");
                  }
                }}
                selectedProjectRef={(p) => {
                  setSharedSelectedProject(p);
                }}
              />
            )}

            {activeTab === "projects" && (
              <ProjectsTab 
                quickActionTrigger={quickActionTrigger}
                clearQuickAction={() => setQuickActionTrigger("")}
                selectedProject={sharedSelectedProject}
                clearSelectedProject={() => setSharedSelectedProject(null)}
              />
            )}

            {activeTab === "resources" && (
              <ResourcesTab />
            )}

            {activeTab === "announcements" && (
              <AnnouncementsTab />
            )}

            {activeTab === "chat" && (
              <TeamChatTab />
            )}

            {activeTab === "notifications" && (
              <NotificationsTab />
            )}

            {activeTab === "members" && (
              <MembersTab />
            )}

            {activeTab === "profile" && (
              <ProfileTab />
            )}

            {activeTab === "ai-helpdesk" && (
              <AIHelpdeskTab />
            )}

            {activeTab === "admin-dashboard" && (
              <AdminDashboard />
            )}

            {activeTab === "settings" && (
              <SettingsTab />
            )}

          </div>

        </div>
      )}

      {/* Global User Profile Modal component */}
      <UserProfileModal />

    </div>
  );
};

export default function App() {
  return (
    <React.StrictMode>
      <StateProvider>
        <AppContent />
      </StateProvider>
    </React.StrictMode>
  );
}
