import React, { useState } from "react";
import { useAppState } from "../stateContext";
import { UserRole, ProjectStatus, NotificationType } from "../types";
import { 
  Plus, Upload, Shield, Users, Briefcase, Download, 
  Megaphone, Bell, ArrowRight, Award, Zap, ChevronRight, CheckSquare, Clock
} from "lucide-react";

interface HomeDashboardProps {
  setActiveTab: (tab: string) => void;
  onQuickAction: (actionStr: string) => void;
  selectedProjectRef: (proj: any) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({ 
  setActiveTab, 
  onQuickAction,
  selectedProjectRef
}) => {
  const { 
    currentUser, 
    projects, 
    resources, 
    announcements, 
    notifications, 
    users, 
    badges, 
    markNotificationAsRead, 
    createNotification,
    brandColors,
    setSelectedProfileUserId 
  } = useAppState();

  const [currentTime] = useState(() => {
    const hours = new Date().getHours();
    if (hours < 12) return "Good morning";
    if (hours < 18) return "Good afternoon";
    return "Good evening";
  });

  // Calculate metrics
  const totalMembers = users.length;
  const totalProjects = projects.length;
  const completedProjects = projects.filter(p => p.status === ProjectStatus.COMPLETED).length;
  const inProgressProjects = projects.filter(p => p.status === ProjectStatus.IN_PROGRESS).length;
  const totalResources = resources.length;
  const totalDownloads = resources.reduce((acc, r) => acc + r.downloadCount, 0);

  // Filter project task assigned to the current user
  const myProjects = projects.filter(p => 
    currentUser?.role === UserRole.SUPER_ADMIN || 
    currentUser?.role === UserRole.ADMIN || 
    p.assignedMembers.includes(currentUser?.id || "")
  );

  const pendingMyProjects = myProjects.filter(p => p.status !== ProjectStatus.COMPLETED && p.status !== ProjectStatus.CANCELLED);

  // Get badges earned by current logged in user
  const myBadges = badges.filter(b => currentUser?.badgesEarned?.includes(b.id));

  // Recent announcements pinned first, limited to 2
  const sortedAnnouncements = [...announcements]
    .sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0))
    .slice(0, 2);

  // Recent notifications (unread first)
  const unreadNotifications = notifications.filter(n => !n.isRead).slice(0, 3);

  const handleProjectClick = (p: any) => {
    selectedProjectRef(p);
    setActiveTab("projects");
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Welcome Heading Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between p-6 rounded-2xl glass-panel shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 w-48 h-48 bg-brand-light/30 rounded-full blur-3xl pointer-events-none" />
        <div className="z-10 space-y-1">
          <div className="flex items-center space-x-2">
            <span className="text-2xl font-display font-bold leading-none text-brand-dark">
              {currentTime}, {currentUser?.name}!
            </span>
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" title="System Online" />
          </div>
          <p className="text-xs text-gray-500">
            Welcome back to <span className="font-semibold text-brand-premium font-display">DM Flow</span>, the design mastery environment. Convert your ideas into pixel designs today.
          </p>
        </div>
        
        {/* Date and mini status check */}
        <div className="mt-4 md:mt-0 flex items-center space-x-3 bg-pink-50/50 py-2.5 px-4 rounded-xl border border-brand-premium/10">
          <Clock className="w-4 h-4 text-brand-premium" />
          <div className="text-right">
            <p className="text-[11px] text-gray-400 font-mono leading-none">VIRTUAL SERVER</p>
            <p className="text-xs font-semibold text-gray-700">DML-NODE-LIVE</p>
          </div>
        </div>
      </div>

      {/* Grid: Profile Summary & Statistics Dashboard Key Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Column 1: Core Profile Card */}
        <div className="lg:col-span-1 rounded-2xl glass-panel shadow-md overflow-hidden flex flex-col justify-between">
          <div className="relative h-20 bg-radial-gradient from-brand-premium/30 to-white/40 border-b border-pink-100">
            {currentUser?.banner ? (
              <img 
                referrerPolicy="no-referrer"
                src={currentUser.banner} 
                className="w-full h-full object-cover" 
                alt="banner"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-brand-light via-brand-premium/20 to-brand-light" />
            )}
            
            {/* Crown or Shield badge overlay if Super Admin / Admin */}
            {currentUser && (
              <div className="absolute top-2 right-2 flex items-center space-x-1.5 px-2 py-0.5 rounded bg-white/90 backdrop-blur-md shadow-sm border border-brand-premium/20">
                <Shield className={`w-3 h-3 ${currentUser.role === UserRole.SUPER_ADMIN ? "text-amber-500" : "text-blue-500"}`} />
                <span className="text-[9px] font-mono font-bold text-gray-700">
                  {currentUser.role === UserRole.SUPER_ADMIN ? "SUPER" : currentUser.role}
                </span>
              </div>
            )}
          </div>

          <div className="p-5 pt-0 relative flex-1">
            {/* Avatar container floating */}
            <div className="flex justify-between items-end -mt-8 mb-3">
              <img 
                referrerPolicy="no-referrer"
                src={currentUser?.avatar} 
                alt={currentUser?.name} 
                onClick={() => currentUser && setSelectedProfileUserId(currentUser.id)}
                className="w-16 h-16 rounded-2xl object-cover border-4 border-white shadow-md cursor-pointer hover:opacity-90 duration-150"
              />
              <div className="text-right pb-1">
                <span className="text-[10px] text-gray-400 font-mono">Perf Score</span>
                <p className="text-base font-bold text-brand-premium leading-none">
                  {currentUser?.performanceScore}%
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-display font-bold text-lg text-gray-800 leading-tight flex items-center space-x-1">
                <span>{currentUser?.name}</span>
              </h3>
              <p className="text-xs text-gray-500 font-medium mb-2">{currentUser?.email}</p>
              <p className="text-xs text-gray-400 line-clamp-2 leading-snug mb-3">
                {currentUser?.bio || "No profile bio written yet. Customize this inside the Profile tab."}
              </p>
            </div>

            {/* Badges list */}
            <div className="border-t border-gray-100 pt-3">
              <p className="text-[10px] text-gray-400 font-mono uppercase tracking-wide mb-1.5 flex items-center space-x-1">
                <Award className="w-3 h-3 text-brand-premium" />
                <span>Earned Ribbons & Badges</span>
              </p>
              {myBadges.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {myBadges.map((b) => (
                    <span 
                      key={b.id} 
                      className="text-[9px] font-bold px-2 py-1 rounded-md flex items-center space-x-1"
                      style={{ 
                        backgroundColor: `${b.accentColor}12`, 
                        color: b.accentColor,
                        border: `1px solid ${b.accentColor}30`,
                        boxShadow: `0 0 5px ${b.glowColor}`
                      }}
                      title={b.description}
                    >
                      {b.designType === "crown" && "👑"}
                      {b.designType === "shield" && "🛡️"}
                      {b.designType === "custom_svg" && "⚡"}
                      <span>{b.labelText}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">No credentials assigned yet. Consult Sarah J.</p>
              )}
            </div>
          </div>
        </div>

        {/* Column 2 & 3: Numerical indicators & Quick navigation widgets */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Bento-style metrics counters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            
            <div className="p-4 rounded-xl glass-panel shadow-sm hover:shadow-md transition-all duration-250 flex items-center space-x-3.5">
              <div className="p-2.5 rounded-lg bg-pink-50 text-brand-premium">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-gray-400 font-mono leading-none">PROJECTS</p>
                <p className="text-lg font-bold text-gray-800 mt-1">{totalProjects}</p>
                <span className="text-[9px] text-gray-400 font-medium">{inProgressProjects} active</span>
              </div>
            </div>

            <div className="p-4 rounded-xl glass-panel shadow-sm hover:shadow-md transition-all duration-250 flex items-center space-x-3.5">
              <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600">
                <CheckSquare className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-gray-400 font-mono leading-none">VELOCITY</p>
                <p className="text-lg font-bold text-gray-800 mt-1">
                  {totalProjects ? Math.round((completedProjects / totalProjects) * 100) : 0}%
                </p>
                <span className="text-[9px] text-emerald-600 font-medium">{completedProjects} completed</span>
              </div>
            </div>

            <div className="p-4 rounded-xl glass-panel shadow-sm hover:shadow-md transition-all duration-250 flex items-center space-x-3.5">
              <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600">
                <Download className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-gray-400 font-mono leading-none">LIBRARY</p>
                <p className="text-lg font-bold text-gray-800 mt-1">{totalResources}</p>
                <span className="text-[9px] text-blue-600 font-medium">{totalDownloads} downl.</span>
              </div>
            </div>

            <div className="p-4 rounded-xl glass-panel shadow-sm hover:shadow-md transition-all duration-250 flex items-center space-x-3.5">
              <div className="p-2.5 rounded-lg bg-purple-50 text-purple-600">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-gray-400 font-mono leading-none">CREATIVES</p>
                <p className="text-lg font-bold text-gray-800 mt-1">{totalMembers}</p>
                <span className="text-[9px] text-purple-600 font-medium">Synced active</span>
              </div>
            </div>

          </div>

          {/* Quick Actions Panel */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-brand-dark to-[#343434] text-white space-y-3.5">
            <div>
              <p className="text-[9px] font-mono text-pink-300 uppercase tracking-widest">RAPID ACCESS MECHANISMS</p>
              <h4 className="font-display font-extrabold text-base tracking-wide">Quick Operations Hub</h4>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              
              {currentUser && (currentUser.role === UserRole.SUPER_ADMIN || currentUser.role === UserRole.ADMIN) ? (
                <>
                  <button 
                    onClick={() => onQuickAction("CREATE_PROJECT")}
                    className="p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-left transition-all group hover:scale-[1.02] cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-pink-300 group-hover:rotate-90 transition-transform mb-2" />
                    <p className="text-xs font-semibold leading-none text-white">Create Project</p>
                    <p className="text-[9px] text-gray-400 mt-1">Assign roles & deadline</p>
                  </button>

                  <button 
                    onClick={() => onQuickAction("SEND_BROADCAST")}
                    className="p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-left transition-all group hover:scale-[1.02] cursor-pointer"
                  >
                    <Megaphone className="w-4 h-4 text-emerald-300 mb-2" />
                    <p className="text-xs font-semibold leading-none text-white">General Notice</p>
                    <p className="text-[9px] text-gray-400 mt-1">Broadcast to channel</p>
                  </button>

                  <button 
                    onClick={() => onQuickAction("CREATE_BADGE")}
                    className="p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-left transition-all group hover:scale-[1.02] cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-amber-300 mb-2" />
                    <p className="text-xs font-semibold leading-none text-white">Custom Badge</p>
                    <p className="text-[9px] text-gray-400 mt-1">Design vectors & titles</p>
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={() => setActiveTab("resources")}
                    className="p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-left transition-all group hover:scale-[1.02] cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-pink-300 mb-2" />
                    <p className="text-xs font-semibold leading-none text-white">Download PSD Kit</p>
                    <p className="text-[9px] text-gray-400 mt-1">Grab fresh mockup resource</p>
                  </button>

                  <button 
                    onClick={() => setActiveTab("chat")}
                    className="p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-left transition-all group hover:scale-[1.02] cursor-pointer"
                  >
                    <Zap className="w-4 h-4 text-emerald-300 mb-2" />
                    <p className="text-xs font-semibold leading-none text-white">Chat with Jatin</p>
                    <p className="text-[9px] text-gray-400 mt-1">Clarify requirements directly</p>
                  </button>

                  <button 
                    onClick={() => setActiveTab("profile")}
                    className="p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-left transition-all group hover:scale-[1.02] cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-amber-300 mb-2" />
                    <p className="text-xs font-semibold leading-none text-white font-display">Configure Portfolio</p>
                    <p className="text-[9px] text-gray-400 mt-1">Update links, email, avatar</p>
                  </button>
                </>
              )}

            </div>
          </div>

        </div>

      </div>

      {/* Grid: Lower sections - Active Projects list & Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left segment (8cols): Project Sprints */}
        <div className="lg:col-span-8 rounded-2xl glass-panel shadow-md p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-display font-extrabold text-[#222222]">
                Active Operational Sprints
              </h2>
              <p className="text-xs text-gray-400">Total assigned to you currently</p>
            </div>
            <button 
              onClick={() => setActiveTab("projects")}
              className="text-xs text-brand-premium font-semibold flex items-center space-x-1 hover:underline cursor-pointer"
            >
              <span>View All Projects</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3.5">
            {pendingMyProjects.length > 0 ? (
              pendingMyProjects.map((proj) => (
                <div 
                  key={proj.id} 
                  onClick={() => handleProjectClick(proj)}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-pink-50/15 hover:bg-pink-50/40 border border-pink-100/50 cursor-pointer transition-all duration-150 group"
                >
                  <div className="space-y-1.5 max-w-sm">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-brand-premium/10 text-brand-premium font-mono">
                        {proj.id}
                      </span>
                      <h4 className="text-xs font-bold text-gray-800 leading-none group-hover:text-brand-premium">
                        {proj.name}
                      </h4>
                    </div>
                    <p className="text-[11px] text-gray-400 line-clamp-1 leading-snug">
                      {proj.description}
                    </p>
                  </div>

                  <div className="flex items-center space-x-4 mt-3 sm:mt-0">
                    <div className="text-left sm:text-right">
                      <p className="text-[10px] text-gray-400 font-mono">DEADLINE</p>
                      <p className="text-xs font-medium text-gray-700">{proj.deadline}</p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-[10px] text-gray-400 font-mono">PRIORITY</p>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        proj.priority === "Urgent" ? "bg-red-50 text-red-600" :
                        proj.priority === "High" ? "bg-amber-50 text-amber-600" :
                        "bg-blue-50 text-blue-600"
                      }`}>
                        {proj.priority}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-brand-premium duration-150 transition-colors hidden sm:block" />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 bg-pink-50/10 rounded-xl border border-dashed border-pink-100">
                <Briefcase className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-xs text-gray-500 font-semibold">Workspace feels pristine!</p>
                <p className="text-[10px] text-gray-400">No pending projects assigned to you.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right segment (4cols): Announcements Bulletin & notifications overview */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Announcements Card */}
          <div className="rounded-2xl glass-panel shadow-md p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-extrabold text-[#222222]">
                Bulletins
              </h2>
              <button 
                onClick={() => setActiveTab("announcements")}
                className="text-xs text-brand-premium font-semibold hover:underline flex items-center space-x-1 cursor-pointer"
              >
                <span>Read Board</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {sortedAnnouncements.map((ann) => (
                <div 
                  key={ann.id} 
                  className="p-3.5 rounded-xl bg-pink-50/20 border border-pink-100 relative overflow-hidden cursor-pointer hover:bg-pink-50/35 transition-colors"
                  onClick={() => setActiveTab("announcements")}
                >
                  {ann.isPinned && (
                    <div className="absolute top-0 right-0 py-0.5 px-1.5 rounded-bl bg-brand-premium text-[#FFFFFF] text-[8px] font-mono tracking-widest font-bold">
                      PINNED
                    </div>
                  )}
                  <h4 className="text-xs font-bold text-gray-800 line-clamp-1 mb-1">
                    {ann.title}
                  </h4>
                  <p className="text-[11px] text-gray-500 leading-snug line-clamp-2 mb-2">
                    {ann.content}
                  </p>
                  <div className="flex items-center justify-between text-[9px] text-gray-400 font-mono">
                    <span>By {ann.createdBy}</span>
                    <span>{new Date(ann.date).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Real-time WebSocket Live Alert Stream Widget */}
          <div className="rounded-2xl glass-panel shadow-md p-5 space-y-4 font-sans border-2 border-brand-premium/10">
            <div className="flex flex-col space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-[10px] font-mono font-bold text-emerald-600 tracking-wider">
                    WS COMMS: ACTIVE
                  </span>
                </div>
                
                {/* Real-time dynamic latency calculation simulation */}
                <span className="text-[9px] font-mono bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-bold">
                  Ping: {Math.floor(Math.random() * 8) + 12}ms
                </span>
              </div>
              
              <div className="flex items-center justify-between pt-1">
                <h2 className="text-sm font-display font-extrabold text-[#222222] flex items-center space-x-2">
                  <span>Sovereign Event Stream</span>
                  {unreadNotifications.length > 0 && (
                    <span className="text-[9px] bg-brand-premium text-white px-2 py-0.5 rounded-md font-mono font-bold animate-pulse">
                      {unreadNotifications.length} NEW
                    </span>
                  )}
                </h2>
                
                <button 
                  onClick={() => {
                    // Force an instant notifications read acknowledge across the dashboard
                    unreadNotifications.forEach(n => markNotificationAsRead(n.id));
                  }}
                  className="text-[10px] font-mono text-brand-premium font-semibold hover:underline cursor-pointer"
                >
                  Ack All
                </button>
              </div>
            </div>

            {/* Tiny live diagnostic system monitor */}
            <div className="bg-[#222222] p-2.5 rounded-xl border border-[#343434] text-[#FFFFFF] font-mono text-[9px] space-y-0.5 shadow-inner">
              <p className="text-gray-400"># dml_ws_listener -v connected</p>
              <p className="text-pink-300">socket_id: {Math.random().toString(36).substr(2, 6).toUpperCase()}</p>
              <p className="text-emerald-400">stream: sub_notifications_feed</p>
            </div>

            {/* Live-stream list wrapper */}
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {unreadNotifications.length > 0 ? (
                unreadNotifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className="p-3 rounded-xl bg-pink-50/15 border border-pink-100 hover:bg-pink-50/35 transition-colors relative group"
                  >
                    <div className="flex items-start space-x-2.5">
                      <div className="p-1 rounded bg-brand-premium/10 text-brand-premium mt-0.5 group-hover:scale-110 duration-150 transition-transform">
                        <Zap className="w-3 h-3" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-extrabold text-[#222222] truncate pr-2">{notif.title}</p>
                          <span className="text-[8px] text-gray-400 font-mono">
                            {new Date(notif.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-500 line-clamp-2 leading-snug mt-1">{notif.message}</p>
                        
                        <div className="flex items-center justify-between mt-2 pt-1 border-t border-dashed border-pink-100/40">
                          <span className="text-[8.5px] text-brand-premium font-mono font-medium">
                            By {notif.senderName || "Manager"}
                          </span>
                          
                          <button 
                            onClick={() => markNotificationAsRead(notif.id)}
                            className="text-[9px] text-brand-premium hover:text-white border border-brand-premium/15 hover:bg-brand-premium rounded px-2 py-0.5 bg-white transition-all cursor-pointer font-bold font-mono"
                          >
                            DISMISS
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 bg-pink-50/10 rounded-xl border border-dashed border-pink-100">
                  <Bell className="w-6 h-6 text-gray-300 mx-auto mb-1 animate-pulse" />
                  <p className="text-[10px] text-gray-400 font-medium">All socket packets acknowledged</p>
                  <p className="text-[9px] text-gray-300">Stream idle state active.</p>
                </div>
              )}
            </div>

            {/* Test trigger simulation controller to broadcast fresh socket notifications */}
            <div className="pt-2">
              <button 
                onClick={() => {
                  const events = [
                    { title: "Sovereign Asset Upload", message: "Jatin Yogi uploaded custom vector components pack to resources channel.", type: NotificationType.GENERAL },
                    { title: "Operational Sprint Assign", message: "Review needed for PRJ-201 Glassmorphic Layout components task.", type: NotificationType.PROJECT_UPDATE },
                    { title: "Server Compliance Guard", message: "Security protocol automated checkup: Active token caches reset.", type: NotificationType.SYSTEM },
                    { title: "Team Accolade Broadcasted", message: "Sarah Jenkins earned Employee of the Month Ribbon award!", type: NotificationType.URGENT }
                  ];
                  const randomEvent = events[Math.floor(Math.random() * events.length)];
                  
                  createNotification({
                    title: randomEvent.title,
                    message: randomEvent.message,
                    type: randomEvent.type,
                    senderId: currentUser?.id || "SYSTEM",
                    senderName: currentUser?.name || "WS System Monitor"
                  });
                }}
                id="websocket-simulate-btn"
                className="w-full py-2 rounded-xl bg-[#222222] hover:bg-brand-premium text-white font-mono text-[9px] font-extrabold tracking-wider uppercase transition-all duration-200 shadow-md hover:shadow-lg active:scale-95 cursor-pointer flex items-center justify-center space-x-1.5"
                style={{
                  background: `linear-gradient(135deg, ${brandColors.primary} 0%, #222222 100%)`
                }}
              >
                <Zap className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" />
                <span>Trigger WebSocket Broadcast</span>
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
