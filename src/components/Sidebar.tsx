import React from "react";
import { useAppState } from "../stateContext";
import { UserRole } from "../types";
import { DMLogo } from "./DMLogo";
import { Home, Briefcase, Download, Megaphone, Bell, Users, User, Settings, LogOut, MessageSquare, Award, Shield, Sparkles } from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onLogout,
  mobileOpen,
  setMobileOpen
}) => {
  const { currentUser, brandColors } = useAppState();

  const menuItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "projects", label: "Projects", icon: Briefcase },
    { id: "resources", label: "Resources", icon: Download },
    { id: "announcements", label: "Announcements", icon: Megaphone },
    { id: "chat", label: "Team Chat", icon: MessageSquare },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "members", label: "Members", icon: Users },
    { id: "profile", label: "Profile", icon: User },
    { id: "ai-helpdesk", label: "AI Copilot", icon: Sparkles },
  ];

  // Admin / Super Admin console and settings links
  if (currentUser && (currentUser.role === UserRole.SUPER_ADMIN || currentUser.role === UserRole.ADMIN)) {
    menuItems.push({ id: "admin-dashboard", label: "Admin Console", icon: Shield });
    menuItems.push({ id: "settings", label: "Settings", icon: Settings });
  }

  const handleNav = (tabId: string) => {
    setActiveTab(tabId);
    setMobileOpen(false);
  };

  const navContent = (
    <div className="flex flex-col h-full justify-between p-6 text-white">
      {/* Brand Profile Logo */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => handleNav("home")}>
          <DMLogo size={40} glow={true} className="shadow-lg transition-transform hover:scale-105 duration-300" />
          <div>
            <h1 className="font-display font-extrabold text-white tracking-wider text-base leading-none">
              DesignMastery_Lab
            </h1>
            <span className="text-[10px] text-[#F8D7E8]/70 font-mono tracking-tight font-medium uppercase">
              DM FLOW WORKSPACE
            </span>
          </div>
        </div>

        {/* Dynamic User Summary Card */}
        {currentUser && (
          <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center space-x-3">
            <img 
              referrerPolicy="no-referrer"
              src={currentUser.avatar} 
              alt={currentUser.name} 
              className="w-9 h-9 rounded-full object-cover border border-[#E75480] shadow-sm p-0.5"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate leading-none mb-1">
                {currentUser.name}
              </p>
              <div className="flex items-center space-x-1">
                <span className="text-[9px] font-mono font-medium px-1.5 py-0.5 rounded bg-[#E75480]/25 text-[#F8D7E8] leading-none uppercase">
                  {currentUser.role.replace("_", " ")}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation links */}
        <nav className="space-y-1.5 pt-4">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "text-[#FFFFFF]"
                    : "text-white/60 hover:text-[#F8D7E8] hover:bg-white/5"
                }`}
                style={isActive ? {
                  background: `linear-gradient(135deg, ${brandColors.primary} 0%, #E23E6E 100%)`,
                  boxShadow: `0 4px 12px rgba(231, 84, 128, 0.25)`
                } : {}}
              >
                <IconComponent className={`w-4 h-4 ${isActive ? "text-white" : "text-white/50 group-hover:text-brand-premium"}`} />
                <span className="tracking-wide">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Logout button */}
      <div className="space-y-4">
        <div className="text-[10px] text-white/40 font-mono text-center">
          <p>Converting Idea Into Design</p>
          <a 
            href="https://designmasterylab.wixsite.com/portfolio" 
            target="_blank" 
            rel="noreferrer"
            className="text-[#E75480] hover:underline font-semibold"
          >
            DM_Lab Portfolio
          </a>
        </div>
        <button
          onClick={() => {
            setMobileOpen(false);
            onLogout();
          }}
          className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-xl text-sm font-semibold text-white/60 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150 border border-white/10 hover:border-red-500/30 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Exit Workspace</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 h-screen fixed left-0 top-0 bg-[#222222] border-r border-[#222222]/40 shadow-xl z-30">
        {navContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer Menu */}
      <div 
        className={`lg:hidden fixed left-0 top-0 bottom-0 w-72 bg-[#222222] z-50 shadow-2xl transition-transform duration-300 transform ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {navContent}
      </div>
    </>
  );
};
