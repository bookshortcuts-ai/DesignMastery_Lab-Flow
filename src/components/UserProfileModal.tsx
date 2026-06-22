import React, { useState } from "react";
import { useAppState } from "../stateContext";
import { UserRole } from "../types";
import { X, Award, Shield, Link2, ExternalLink, Activity, Sparkles, Check, Trash2, Key } from "lucide-react";

export const UserProfileModal: React.FC = () => {
  const { 
    selectedProfileUserId, 
    setSelectedProfileUserId, 
    users, 
    currentUser, 
    badges,
    assignBadgeToUser,
    removeBadgeFromUser,
    resetPassword,
    brandColors
  } = useAppState();

  const [activeTab, setActiveTab] = useState<"about" | "badges" | "activity">("about");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!selectedProfileUserId) return null;

  const user = users.find(u => u.id === selectedProfileUserId);
  if (!user) return null;

  const isAdminOrSuper = currentUser?.role === UserRole.SUPER_ADMIN || currentUser?.role === UserRole.ADMIN;
  const isSelf = currentUser?.id === user.id;

  // Badges lists
  const earnedBadges = badges.filter(b => user.badgesEarned && user.badgesEarned.includes(b.id));
  const unearnedBadges = badges.filter(b => !user.badgesEarned || !user.badgesEarned.includes(b.id));

  const showTemporaryFeedback = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg(null);
    }, 3000);
  };

  const handleAssignBadge = (badgeId: string) => {
    assignBadgeToUser(user.id, badgeId);
    showTemporaryFeedback(`Successfully assigned badge: ${badgeId}`);
  };

  const handleRemoveBadge = (badgeId: string) => {
    removeBadgeFromUser(user.id, badgeId);
    showTemporaryFeedback(`Revoked badge access: ${badgeId}`);
  };

  const handleQuickReset = () => {
    resetPassword(user.id);
    const tempPass = `DML@${user.name.replace(/\s+/g, "")}2026#`;
    showTemporaryFeedback(`Password reset! Temporary key assigned: ${tempPass}`);
  };

  return (
    <div className="fixed inset-0 bg-[#222222]/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl border border-pink-100/50 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col relative animate-in fade-in zoom-in-95 duration-150">
        
        {/* Banner header graphic element */}
        <div className="relative h-32 bg-[#222222]">
          {user.banner ? (
            <img 
              referrerPolicy="no-referrer"
              src={user.banner} 
              alt="banner" 
              className="w-full h-full object-cover opacity-85"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-brand-light via-brand-premium/30 to-brand-light" />
          )}

          {/* Close trigger button */}
          <button 
            id="close-profile-modal-btn"
            onClick={() => setSelectedProfileUserId(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-[#222222]/60 hover:bg-[#222222]/85 text-white/90 backdrop-blur-sm shadow transition-colors cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* User main info card segments */}
        <div className="px-6 pb-6 relative flex-1 overflow-y-auto max-h-[75vh]">
          
          {/* Floating avatar circle */}
          <div className="flex justify-between items-end -mt-10 mb-4">
            <div className="relative">
              <img 
                referrerPolicy="no-referrer"
                src={user.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"} 
                alt={user.name} 
                className={`w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-lg ${
                  user.role === UserRole.SUPER_ADMIN ? "ring-4 ring-amber-400 ring-offset-2 animate-pulse" : ""
                }`}
              />
              {user.role === UserRole.SUPER_ADMIN && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-[8px] px-1.5 py-0.5 rounded-full font-mono font-bold uppercase shadow-md flex items-center space-x-0.5">
                  <Sparkles className="w-2.5 h-2.5 animate-spin-slow" />
                  <span>KING</span>
                </span>
              )}
            </div>

            <div className="text-right pb-1">
              <span className="text-[10px] text-gray-400 font-mono">Performance Check</span>
              <p className="text-lg font-extrabold text-brand-premium leading-none">
                {user.performanceScore || 85}%
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <h3 className="font-display font-extrabold text-[#222222] text-xl leading-none">
                {user.name}
              </h3>
              {user.role === UserRole.SUPER_ADMIN && (
                <span className="text-amber-500 text-xs" title="Super Admin Account">👑</span>
              )}
            </div>
            
            <p className="text-xs text-gray-500 flex items-center space-x-2">
              <span className="font-mono font-bold bg-pink-50 text-brand-premium px-2 py-0.5 rounded">
                {user.id}
              </span>
              <span>•</span>
              <span className="font-semibold text-gray-600">{user.email}</span>
            </p>
          </div>

          {/* Feedback messages */}
          {successMsg && (
            <div className="mt-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-mono font-semibold flex items-center space-x-1.5 animate-bounce">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Tab Selector buttons */}
          <div className="flex border-b border-gray-100 my-4 text-xs font-semibold text-gray-400">
            <button 
              onClick={() => setActiveTab("about")}
              className={`pb-2.5 px-2 cursor-pointer border-b-2 transition-all ${
                activeTab === "about" ? "border-brand-premium text-[#222222] font-bold" : "border-transparent hover:text-gray-700"
              }`}
            >
              Credentials & Portfolio
            </button>
            <button 
              onClick={() => setActiveTab("badges")}
              className={`pb-2.5 px-2 cursor-pointer border-b-2 transition-all flex items-center space-x-1.5 ${
                activeTab === "badges" ? "border-brand-premium text-[#222222] font-bold" : "border-transparent hover:text-gray-700"
              }`}
            >
              <span>Sovereign Badges</span>
              <span className="px-1.5 py-0.5 rounded bg-gray-100 text-[10px] text-gray-600">
                {earnedBadges.length}
              </span>
            </button>
            <button 
              onClick={() => setActiveTab("activity")}
              className={`pb-2.5 px-2 cursor-pointer border-b-2 transition-all ${
                activeTab === "activity" ? "border-brand-premium text-[#222222] font-bold" : "border-transparent hover:text-gray-700"
              }`}
            >
              Activity Stats
            </button>
          </div>

          {/* Tab Contents: About */}
          {activeTab === "about" && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-400 font-mono uppercase tracking-wider block">Biography</label>
                <p className="text-xs text-gray-600 leading-relaxed bg-pink-50/10 p-3 rounded-xl border border-pink-50">
                  {user.bio || "This creative designer has not specified their master system biography."}
                </p>
              </div>

              {/* Skills list */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-400 font-mono uppercase tracking-wider block">Verified Skill Matrix</label>
                <div className="flex flex-wrap gap-1.5">
                  {user.skills && user.skills.length > 0 ? (
                    user.skills.map((s, idx) => (
                      <span key={idx} className="text-[10px] font-semibold bg-gray-100 text-gray-700 px-2.5 py-1 rounded-lg border border-gray-200/55">
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-gray-400 italic">No verified skills entered.</span>
                  )}
                </div>
              </div>

              {/* Portfolio Segment links */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-400 font-mono uppercase tracking-wider block">Creative Links</label>
                <div className="space-y-1.5">
                  {user.portfolioLinks && user.portfolioLinks.length > 0 ? (
                    user.portfolioLinks.map((link, idx) => (
                      <a 
                        key={idx} 
                        href={link.url.startsWith("http") ? link.url : `https://${link.url}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs font-semibold text-brand-premium hover:underline flex items-center space-x-1"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>{link.label || "External Portfolio URL"}</span>
                        <ExternalLink className="w-3 h-3 text-gray-300" />
                      </a>
                    ))
                  ) : (
                    <p className="text-xs text-gray-400 italic">No external portfolio links saved yet.</p>
                  )}
                </div>
              </div>

              {/* Administrative Control Board OVERRIDE (Only Super Admin and Admin see this) */}
              {isAdminOrSuper && !isSelf && (
                <div className="bg-red-50/30 border border-red-100 rounded-2xl p-4 space-y-3 pt-3.5 mt-2">
                  <div className="flex items-center space-x-1.5 text-red-700">
                    <Shield className="w-4 h-4 text-red-600" />
                    <p className="text-xs font-extrabold uppercase font-sans tracking-wide">Administrator Controls</p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button 
                      onClick={handleQuickReset}
                      className="px-3.5 py-2 bg-[#222222] hover:bg-[#222222]/90 text-white font-mono text-[9px] font-bold rounded-lg flex items-center space-x-1 border border-[#222222] cursor-pointer"
                    >
                      <Key className="w-3 h-3 text-pink-300" />
                      <span>Reset Password to Default</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab Contents: Badges control panels */}
          {activeTab === "badges" && (
            <div className="space-y-4 font-sans">
              
              {/* Earned ribbon sets */}
              <div className="space-y-2">
                <p className="text-[10px] text-gray-400 font-mono uppercase font-bold tracking-wide">Active Badges</p>
                {earnedBadges.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {earnedBadges.map((b) => (
                      <div 
                        key={b.id}
                        className="p-3 rounded-xl border flex items-center justify-between"
                        style={{ 
                          borderColor: `${b.accentColor}40`,
                          backgroundColor: `${b.accentColor}06`,
                          boxShadow: `0 0 10px ${b.glowColor}`
                        }}
                      >
                        <div className="flex items-center space-x-2">
                          <span className="text-sm">
                            {b.designType === "crown" && "👑"}
                            {b.designType === "shield" && "🛡️"}
                            {b.designType === "custom_svg" && "⚡"}
                          </span>
                          <div>
                            <p className="text-xs font-extrabold" style={{ color: b.accentColor }}>{b.name}</p>
                            <p className="text-[9px] text-gray-400 leading-tight">{b.description}</p>
                          </div>
                        </div>

                        {/* Revoke button if admin */}
                        {isAdminOrSuper && !isSelf && (
                          <button 
                            onClick={() => handleRemoveBadge(b.id)}
                            className="p-1 rounded hover:bg-red-50 text-red-500 hover:text-red-700 cursor-pointer"
                            title="Revoke Badge Assigment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic bg-gray-50 p-3 rounded-xl">No active ribbons assigned to this user directory yet.</p>
                )}
              </div>

              {/* Assign new badge panel if admin/super */}
              {isAdminOrSuper && !isSelf && (
                <div className="border-t border-dashed border-gray-100 pt-3.5 space-y-2">
                  <p className="text-[10px] text-brand-premium font-mono uppercase font-bold tracking-wide">Assign Available Ribbons</p>
                  {unearnedBadges.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {unearnedBadges.map((b) => (
                        <button 
                          key={b.id}
                          onClick={() => handleAssignBadge(b.id)}
                          className="px-2.5 py-1.5 rounded-lg border text-[10px] font-bold hover:scale-[1.02] flex items-center space-x-1.5 transition-all text-left bg-white cursor-pointer"
                          style={{ 
                            borderColor: `${b.accentColor}30`,
                            color: b.accentColor
                          }}
                        >
                          <span>{b.labelText}</span>
                          <span className="text-[9px] text-gray-400">+ Add</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[10px] text-gray-400 italic">No further badges remain in database registry.</p>
                  )}
                </div>
              )}

            </div>
          )}

          {/* Tab Contents: Activity statistics */}
          {activeTab === "activity" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/50">
                  <div className="flex items-center space-x-2 text-gray-400 mb-1">
                    <Activity className="w-4 h-4 text-emerald-500" />
                    <span className="text-[10px] font-mono uppercase tracking-wider block">Platform Activity</span>
                  </div>
                  <p className="text-xl font-extrabold text-gray-800">{user.activityLevel || 80}%</p>
                  <p className="text-[10px] text-gray-400 font-mono mt-1">Based on actions log</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/50">
                  <div className="flex items-center space-x-2 text-gray-400 mb-1">
                    <Award className="w-4 h-4 text-pink-500" />
                    <span className="text-[10px] font-mono uppercase tracking-wider block">Badges Registry</span>
                  </div>
                  <p className="text-xl font-extrabold text-gray-800">{(user.badgesEarned && user.badgesEarned.length) || 0}</p>
                  <p className="text-[10px] text-gray-400 font-mono mt-1">Sovereign decorations</p>
                </div>
              </div>

              <div className="p-4 bg-pink-50/10 rounded-2xl border border-pink-50 text-xs">
                <h4 className="font-bold text-gray-800 mb-2">Member Operational Sync Summary</h4>
                <ul className="space-y-1.5 list-disc pl-4 text-gray-500">
                  <li>Active role status: <b className="text-brand-premium font-semibold">{user.role}</b></li>
                  <li>Account synchronisation: <span className="text-emerald-600 font-bold">Online</span></li>
                  <li>Direct Email query channel: {user.email}</li>
                </ul>
              </div>
            </div>
          )}

        </div>

        {/* Footer controls */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
          <button 
            id="close-profile-modal-btn-footer"
            onClick={() => setSelectedProfileUserId(null)}
            className="px-4 py-2 bg-[#222222] hover:bg-[#a1a1a1]/10 hover:text-[#222222] text-[#FFFFFF] rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            Dismiss Profile Preview
          </button>
        </div>

      </div>
    </div>
  );
};
