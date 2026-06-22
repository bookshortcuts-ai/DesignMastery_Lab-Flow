import React, { useState } from "react";
import { useAppState } from "../stateContext";
import { UserRole, User, Badge } from "../types";
import { 
  Users, Search, Award, Shield, Mail, ArrowRight, X, 
  Sparkles, CheckCircle2, Sliders, Play, Trash2, ShieldCheck, Heart, Flame, Zap
} from "lucide-react";

export const MembersTab: React.FC = () => {
  const { 
    currentUser, 
    users, 
    badges, 
    createBadge, 
    assignBadgeToUser, 
    removeBadgeFromUser, 
    brandColors,
    setSelectedProfileUserId
  } = useAppState();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Badge Creator Panel States
  const [showCreator, setShowCreator] = useState(false);
  const [badgeName, setBadgeName] = useState("");
  const [badgeLabel, setBadgeLabel] = useState("");
  const [badgeDesign, setBadgeDesign] = useState<"crown" | "shield" | "custom_svg">("custom_svg");
  const [badgeAccent, setBadgeAccent] = useState("#E75480");
  const [badgeDesc, setBadgeDesc] = useState("");
  const [selectedVectorIcon, setSelectedVectorIcon] = useState("zap");

  const isManagement = currentUser?.role === UserRole.SUPER_ADMIN || currentUser?.role === UserRole.ADMIN;

  const handleBuildBadge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!badgeName.trim() || !badgeLabel.trim()) return;

    // Resolve SVG string based on design
    const iconSvgs: Record<string, string> = {
      zap: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4"><path d="M12.96 1.096a.75.75 0 0 0-1.134-.141L3.923 8.358a.75.75 0 0 0 .524 1.292h5.803L7.14 22.904a.75.75 0 0 0 1.134.141l7.903-7.403a.75.75 0 0 0-.524-1.292h-5.803L12.96 1.096Z" /></svg>`,
      sparkle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4"><path fill-rule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887.76-.415-1.452.748-2.305l5.404-.434 2.082-5.005Z" clip-rule="evenodd" /></svg>`,
      flame: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4"><path fill-rule="evenodd" d="M12.969 2.138A12.014 12.014 0 0 1 18 10.875c0 4.108-2.336 7.677-5.75 9.431A12.015 12.015 0 0 1 7 11.437c0-3.344 1.546-6.326 3.969-8.3A.75.75 0 0 1 12.25 3.5c-.007.828.463 1.536 1.133 1.83a2.25 2.25 0 0 0 2.955-1.353.75.75 0 0 1 .631-.839ZM12 15h.008v.008H12V15Z" clip-rule="evenodd" /></svg>`,
      heart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4"><path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z"/></svg>`
    };

    createBadge({
      name: badgeName.trim(),
      designType: badgeDesign,
      accentColor: badgeAccent,
      glowColor: badgeAccent + "40",
      iconSvg: badgeDesign === "custom_svg" ? iconSvgs[selectedVectorIcon] : undefined,
      labelText: badgeLabel.trim().toUpperCase(),
      description: badgeDesc.trim() || `Custom designed workspace honor.`
    });

    // Close and Reset
    setShowCreator(false);
    setBadgeName("");
    setBadgeLabel("");
    setBadgeDesc("");
    setBadgeAccent("#E75480");
  };

  const handleToggleBadgeMapping = (userId: string, badgeId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    if (user.badgesEarned.includes(badgeId)) {
      removeBadgeFromUser(userId, badgeId);
    } else {
      assignBadgeToUser(userId, badgeId);
    }

    // Refresh active profile focus if open
    setSelectedUser(prev => prev && prev.id === userId 
      ? { ...prev, badgesEarned: prev.badgesEarned.includes(badgeId) 
          ? prev.badgesEarned.filter(id => id !== badgeId) 
          : [...prev.badgesEarned, badgeId] } 
      : prev
    );
  };

  const filteredUsers = users.filter(usr => {
    return usr.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           usr.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
           usr.skills.some(sk => sk.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  return (
    <div className="space-y-6">
      
      {/* Directory Title bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-extrabold text-[#222222]">
            DesignMastery_Lab Workspace Directory
          </h2>
          <p className="text-xs text-gray-400">Search profiles, trace earned certifications, and review performance scores.</p>
        </div>

        {isManagement && (
          <button 
            onClick={() => setShowCreator(true)}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-brand-premium text-white hover:bg-brand-premium/90 shadow transition-all font-semibold text-xs cursor-pointer"
          >
            <Sparkles className="w-4 h-4 animate-spin-slow" />
            <span>Design Custom Badge</span>
          </button>
        )}
      </div>

      {/* Directory Search inputs */}
      <div className="relative bg-white p-3 rounded-xl border border-pink-100 shadow-sm col-span-3">
        <input
          type="text"
          placeholder="Filter members by name, ID codes (e.g. DML001) or specific designer skill..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full text-xs pl-9 pr-4 py-2 bg-[#FAF9FA] rounded-md border border-pink-50 focus:outline-[#E75480] focus:outline-none"
        />
        <Search className="w-4 h-4 text-gray-400 absolute left-6 top-5.5" />
      </div>

      {/* Grid List of Creators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.length > 0 ? (
          filteredUsers.map((usr) => (
            <div 
              key={usr.id} 
              onClick={() => setSelectedProfileUserId(usr.id)}
              className="bg-white rounded-2xl border border-pink-100/30 shadow-sm p-5 relative cursor-pointer hover:shadow-md transition-all duration-200 group flex flex-col justify-between"
              style={{ contentVisibility: "auto" }}
            >
              
              <div>
                {/* Meta ID header */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-brand-premium/15 text-brand-premium">
                    {usr.id}
                  </span>
                  
                  <div className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] text-gray-400 font-mono font-medium">ONLINE</span>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <img 
                    referrerPolicy="no-referrer"
                    src={usr.avatar} 
                    alt={usr.name} 
                    className="w-14 h-14 rounded-xl object-cover border border-pink-100 group-hover:scale-105 duration-200 transition-transform"
                  />
                  <div>
                    <h3 className="text-xs font-bold text-gray-800 leading-tight group-hover:text-brand-premium duration-150 flex items-center space-x-1">
                      <span>{usr.name}</span>
                    </h3>
                    <p className="text-[9.5px] font-semibold text-brand-premium font-mono tracking-wider">
                      {usr.role.replace("_", " ")}
                    </p>
                    <p className="text-[10px] text-gray-400 line-clamp-1 mt-1 leading-snug">
                      {usr.email}
                    </p>
                  </div>
                </div>

                {/* Render assigned badges */}
                <div className="flex flex-wrap gap-1 mt-4">
                  {badges.filter(b => usr.badgesEarned && usr.badgesEarned.includes(b.id)).map(b => (
                    <span 
                      key={b.id} 
                      className="text-[8px] font-bold px-1.5 py-0.5 rounded flex items-center space-x-0.5 border"
                      style={{ 
                        backgroundColor: `${b.accentColor}10`, 
                        color: b.accentColor, 
                        borderColor: `${b.accentColor}30`,
                        boxShadow: `0 0 4px ${b.glowColor}`
                      }}
                    >
                      <span>{b.labelText}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Skills directory footer */}
              <div className="pt-4 mt-4 border-t border-gray-50 flex items-center justify-between">
                <div className="flex flex-wrap gap-1 max-w-[170px]">
                  {usr.skills && usr.skills.slice(0, 2).map((sk, i) => (
                    <span key={i} className="text-[9px] text-gray-500 bg-gray-50 px-2 py-0.5 rounded">
                      {sk}
                    </span>
                  ))}
                  {usr.skills.length > 2 && (
                    <span className="text-[9px] text-gray-400 font-mono">+{usr.skills.length - 2}</span>
                  )}
                </div>

                <button className="text-[10px] font-bold text-brand-premium inline-flex items-center space-x-0.5 hover:underline">
                  <span>Inquire</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>

            </div>
          ))
        ) : (
          <div className="col-span-3 text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-gray-500 font-display">Zero Users Matched</p>
            <p className="text-xs text-gray-400">Search values turned empty. Refine filters and retry.</p>
          </div>
        )}
      </div>

      {/* PORTFOLIO MODAL POPUP FOR INDIVIDUALS */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-pink-100 max-w-md w-full overflow-hidden relative">
            
            {/* Header info */}
            <div className="relative h-24 bg-gradient-to-r from-brand-premium/10 via-brand-light/35 to-pink-50 border-b border-pink-50">
              {selectedUser.banner ? (
                <img referrerPolicy="no-referrer" src={selectedUser.banner} className="w-full h-full object-cover" alt="banner" />
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-brand-light via-brand-premium/20" />
              )}
              <button 
                onClick={() => setSelectedUser(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-white/85 hover:bg-white text-gray-500 shadow-sm border border-pink-50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Detail Content */}
            <div className="p-6 pt-0 space-y-5 relative">
              
              {/* Floating avatar */}
              <div className="flex justify-between items-end -mt-10 mb-2">
                <img 
                  referrerPolicy="no-referrer"
                  src={selectedUser.avatar} 
                  alt={selectedUser.name} 
                  className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-md relative z-10"
                />
                
                <div className="text-right">
                  <span className="text-[9px] text-gray-400 font-mono tracking-widest uppercase">Rep Score</span>
                  <p className="text-base font-extrabold text-brand-premium leading-none">
                    {selectedUser.performanceScore}%
                  </p>
                </div>
              </div>

              {/* Title names */}
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h3 className="font-display font-extrabold text-lg text-gray-800 leading-none">
                    {selectedUser.name}
                  </h3>
                  <span className="text-[10px] font-mono bg-pink-100/60 text-brand-premium px-1.5 py-0.5 rounded font-bold uppercase">
                    {selectedUser.id}
                  </span>
                </div>
                <p className="text-xs font-semibold text-brand-premium font-mono">
                  {selectedUser.role.replace("_", " ")}
                </p>
              </div>

              {/* Bio and metadata */}
              <p className="text-xs text-gray-500 leading-relaxed font-sans mt-2">
                {selectedUser.bio || "This registered designer has not composed an introductory personal description folder."}
              </p>

              {/* Skill capsules */}
              <div className="space-y-1.5">
                <p className="text-[9px] text-gray-400 font-mono uppercase tracking-widest leading-none">Proficient Technologies</p>
                <div className="flex flex-wrap gap-1">
                  {selectedUser.skills && selectedUser.skills.map((sk, i) => (
                    <span key={i} className="text-xs text-gray-600 bg-[#FAF9FA] px-2 py-1 rounded-md border border-pink-100/20 font-medium">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Assign/Remove badges mapping overlay (Only visible to Admins) */}
              {isManagement && (
                <div className="border-t border-gray-100 pt-4 space-y-2">
                  <p className="text-[9px] text-gray-400 font-mono uppercase tracking-widest flex items-center space-x-1">
                    <Sliders className="w-3.5 h-3.5 text-brand-premium" />
                    <span>MANAGE REPUTATION MEDALS</span>
                  </p>
                  
                  <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto p-1.5 bg-[#FAF9FA] rounded-xl border border-pink-50">
                    {badges.map((b) => {
                      const hasBadge = selectedUser.badgesEarned && selectedUser.badgesEarned.includes(b.id);
                      return (
                        <button
                          key={b.id}
                          onClick={() => handleToggleBadgeMapping(selectedUser.id, b.id)}
                          className={`text-[9px] font-bold px-2 py-1 rounded-lg border flex items-center space-x-1 cursor-pointer transition-all ${
                            hasBadge 
                              ? "bg-brand-premium text-[#FFFFFF] border-brand-premium shadow-sm" 
                              : "bg-white text-gray-500 border-gray-100 hover:bg-gray-50"
                          }`}
                        >
                          <span>{hasBadge ? "✓" : "+"}</span>
                          <span>{b.labelText}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* CUSTOM BADGE CREATOR PANEL OUTSIDE MODAL (SLIDE OVERLAY) */}
      {showCreator && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 space-y-4 border border-pink-100">
            
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-display font-extrabold text-[#222222] text-sm flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-brand-premium animate-pulse" />
                <span>Custom Badge Studio Panel</span>
              </h3>
              <button onClick={() => setShowCreator(false)} className="text-gray-400 text-xs">X</button>
            </div>

            <form onSubmit={handleBuildBadge} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="font-bold text-gray-700">BADGE SYSTEM NAME *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 3D Renderer Expert"
                  value={badgeName}
                  onChange={(e) => setBadgeName(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">SHORT LABEL DISPLAY *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 3D SPECIALIST"
                  value={badgeLabel}
                  onChange={(e) => setBadgeLabel(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs font-mono uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">DESIGN BASE *</label>
                  <select
                    value={badgeDesign}
                    onChange={(e) => setBadgeDesign(e.target.value as any)}
                    className="w-full p-2 bg-[#FAF9FA] border border-pink-100 rounded-md text-xs"
                  >
                    <option value="custom_svg">Vector Custom SVG</option>
                    <option value="crown">Gold Crown</option>
                    <option value="shield">Blue Shield</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700">ACCENT HEX *</label>
                  <div className="flex space-x-2 items-center">
                    <input
                      type="color"
                      value={badgeAccent}
                      onChange={(e) => setBadgeAccent(e.target.value)}
                      className="w-8 h-8 rounded border-0 bg-transparent cursor-pointer"
                    />
                    <input
                      type="text"
                      required
                      placeholder="#E75480"
                      value={badgeAccent}
                      onChange={(e) => setBadgeAccent(e.target.value)}
                      className="flex-1 p-1 bg-[#FAF9FA] border border-pink-100 rounded text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              {badgeDesign === "custom_svg" && (
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">VECTOR ICON SPEC</label>
                  <div className="grid grid-cols-4 gap-2 border border-pink-50 p-2 rounded-lg bg-[#FAF9FA]">
                    {[
                      { id: "zap", icon: Zap, label: "Zap" },
                      { id: "sparkle", icon: Sparkles, label: "Star" },
                      { id: "flame", icon: Flame, label: "Flame" },
                      { id: "heart", icon: Heart, label: "Heart" }
                    ].map(item => {
                      const IconC = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedVectorIcon(item.id)}
                          className={`p-2 rounded border flex flex-col items-center justify-center cursor-pointer transition-all ${
                            selectedVectorIcon === item.id 
                              ? "bg-brand-premium/15 border-brand-premium font-bold text-brand-premium" 
                              : "bg-white border-gray-150 hover:bg-gray-50 text-gray-400"
                          }`}
                        >
                          <IconC className="w-4 h-4 mb-1" />
                          <span className="text-[9px] scale-90">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="font-bold text-gray-700">BRIEF DESCRIPTION</label>
                <textarea
                  rows={2}
                  placeholder="Describe standard requirement to unlock..."
                  value={badgeDesc}
                  onChange={(e) => setBadgeDesc(e.target.value)}
                  className="w-full p-2 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs"
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowCreator(false)}
                  className="px-4 py-2 bg-gray-50 rounded-lg font-semibold text-gray-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-brand-premium text-white font-semibold font-display shadow-md hover:bg-brand-premium/90"
                >
                  Build Badge
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
