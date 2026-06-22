import React, { useState } from "react";
import { useAppState } from "../stateContext";
import { UserRole } from "../types";
import { 
  User, Mail, ArrowRight, Github, Globe, Award, CheckCircle, 
  Trash2, Plus, Sliders, Settings2, Instagram, Linkedin, Youtube, Link as LinkIcon 
} from "lucide-react";

export const ProfileTab: React.FC = () => {
  const { currentUser, updateUser, badges, brandColors, logAction, passwordChangeRequests, submitPasswordChangeRequest } = useAppState();

  const [activeTab, setActiveTab] = useState<"view" | "edit">("view");

  // Edit fields states
  const [name, setName] = useState(currentUser?.name || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [bio, setBio] = useState(currentUser?.bio || "");
  const [avatar, setAvatar] = useState(currentUser?.avatar || "");
  const [banner, setBanner] = useState(currentUser?.banner || "");
  const [skillsText, setSkillsText] = useState((currentUser?.skills || []).join(", "));
  
  // Socials
  const [instagram, setInstagram] = useState(currentUser?.socialLinks?.instagram || "");
  const [linkedin, setLinkedin] = useState(currentUser?.socialLinks?.linkedin || "");
  const [website, setWebsite] = useState(currentUser?.socialLinks?.website || "");
  const [dribbble, setDribbble] = useState(currentUser?.socialLinks?.dribbble || "");
  const [behance, setBehance] = useState(currentUser?.socialLinks?.behance || "");

  // Portfolio
  const [portfolioLabel, setPortfolioLabel] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [portfolioLinks, setPortfolioLinks] = useState<{ label: string; url: string }[]>(currentUser?.portfolioLinks || []);

  const isSuperAdmin = currentUser?.role === UserRole.SUPER_ADMIN;
  const isAdmin = currentUser?.role === UserRole.ADMIN;
  const isManagement = isSuperAdmin || isAdmin;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const skillsArray = skillsText.split(",").map(s => s.trim()).filter(s => s.length > 0);

    const updatedUser = {
      ...currentUser,
      name: name.trim() || currentUser.name,
      email: email.trim() || currentUser.email,
      bio: bio.trim(),
      avatar: avatar.trim() || currentUser.avatar,
      banner: banner.trim() || undefined,
      skills: skillsArray,
      portfolioLinks: portfolioLinks,
      socialLinks: {
        instagram: instagram.trim() || undefined,
        linkedin: linkedin.trim() || undefined,
        website: website.trim() || undefined,
        dribbble: dribbble.trim() || undefined,
        behance: behance.trim() || undefined
      }
    };

    updateUser(updatedUser);
    logAction(`Modified personal portfolio and details`);
    setActiveTab("view");
    alert("Portfolio and profile options persisted successfully in local session!");
  };

  const handleAddPortfolioLink = () => {
    if (!portfolioLabel.trim() || !portfolioUrl.trim()) return;
    setPortfolioLinks(prev => [...prev, { label: portfolioLabel.trim(), url: portfolioUrl.trim() }]);
    setPortfolioLabel("");
    setPortfolioUrl("");
  };

  const handleRemovePortfolioLink = (idx: number) => {
    setPortfolioLinks(prev => prev.filter((_, i) => i !== idx));
  };

  const myBadges = badges.filter(b => currentUser?.badgesEarned?.includes(b.id));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start max-w-5xl">
      
      {/* Visual profile view selectors */}
      <div className="lg:col-span-12 flex items-center space-x-2 border-b border-gray-100 pb-3">
        <button
          onClick={() => setActiveTab("view")}
          className={`px-4 py-2 rounded-xl text-xs font-bold leading-none cursor-pointer transition-all ${
            activeTab === "view" 
              ? "bg-[#222222] text-[#FFFFFF]" 
              : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          View Showcase
        </button>
        <button
          onClick={() => setActiveTab("edit")}
          className={`px-4 py-2 rounded-xl text-xs font-bold leading-none cursor-pointer transition-all ${
            activeTab === "edit" 
              ? "bg-[#222222] text-[#FFFFFF]" 
              : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          Modify Profile Options
        </button>
      </div>

      {activeTab === "view" ? (
        <>
          {/* Column Left (4cols): Large User Ribbon Card */}
          <div className="lg:col-span-4 bg-white border border-[#F8D7E8]/40 shadow-sm rounded-3xl overflow-hidden">
            <div className="relative h-28 bg-brand-light">
              {currentUser?.banner ? (
                <img referrerPolicy="no-referrer" src={currentUser.banner} className="w-full h-full object-cover" alt="banner" />
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-brand-light via-brand-premium/10" />
              )}
            </div>

            <div className="p-6 pt-0 relative -mt-10 space-y-4">
              <img 
                referrerPolicy="no-referrer"
                src={currentUser?.avatar} 
                alt={currentUser?.name} 
                className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-md relative z-10"
              />

              <div className="space-y-1">
                <h3 className="font-display font-extrabold text-lg text-gray-800 leading-none">
                  {currentUser?.name}
                </h3>
                <p className="text-[10px] font-semibold text-brand-premium uppercase font-mono tracking-wider">
                  {currentUser?.role.replace("_", " ")} – {currentUser?.id}
                </p>
              </div>

              {/* Bio summary */}
              <p className="text-xs text-gray-500 leading-relaxed italic">
                "{currentUser?.bio || "No profile bio written yet. Click modify options to write a bio!"}"
              </p>

              {/* Email direct copy */}
              <div className="flex items-center space-x-2 p-2.5 bg-gray-50 rounded-xl text-xs text-gray-600">
                <Mail className="w-4 h-4 text-brand-premium" />
                <span className="font-mono font-medium truncate">{currentUser?.email}</span>
              </div>

              {/* Metrics performance log */}
              <div className="grid grid-cols-2 gap-2 text-center pt-2 border-t border-gray-50">
                <div className="p-2.5 bg-pink-50/10 rounded-xl border border-pink-100/40">
                  <span className="text-[9px] text-gray-400 font-mono block">PERFORMANCE</span>
                  <p className="text-md font-extrabold text-brand-premium">{currentUser?.performanceScore}%</p>
                </div>
                <div className="p-2.5 bg-pink-50/10 rounded-xl border border-pink-100/40">
                  <span className="text-[9px] text-gray-400 font-mono block">ACTIVITY INDEX</span>
                  <p className="text-md font-extrabold text-gray-800">{currentUser?.activityLevel}%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Column Right (8cols): Dynamic details & portfolio folders */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Credential Security segment */}
            <div className="bg-white border border-[#F8D7E8]/40 shadow-sm rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-widest flex items-center space-x-2">
                  <span className="p-1 bg-pink-100 text-brand-premium rounded-md">🔑</span>
                  <span>Credential Security</span>
                </h4>
                <span className="text-[10px] font-mono font-bold text-gray-400">SESSION PROTECTED</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">
                Under DML Workspace policy, members cannot manually reset or alter their security passwords. If you require credentials update, please trigger an automated administrative request below.
              </p>

              {/* Status information */}
              {currentUser && (
                <div className="space-y-3">
                  {passwordChangeRequests.filter(r => r.userId === currentUser.id).map(req => (
                    <div key={req.id} className="p-3 bg-pink-50/20 border border-pink-100/40 rounded-xl flex items-center justify-between text-xs animate-fade-in">
                      <div>
                        <p className="font-bold text-gray-800">Password Change Request</p>
                        <p className="text-[10px] text-gray-400 font-mono mt-0.5">Submitted: {new Date(req.date).toLocaleDateString()}</p>
                        {req.assignedNewPassword && (
                          <div className="mt-2 p-1.5 bg-green-50 text-green-700 font-bold font-mono rounded border border-green-100">
                            Approved Password: "{req.assignedNewPassword}"
                          </div>
                        )}
                      </div>
                      <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full border ${
                        req.status === "Pending" 
                          ? "bg-amber-50 text-amber-700 border-amber-200 animate-pulse"
                          : req.status === "Approved"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-red-50 text-red-700 border-red-200"
                      }`}>
                        {req.status}
                      </span>
                    </div>
                  ))}

                  <button
                    onClick={() => {
                      submitPasswordChangeRequest();
                      alert("Password change request triggered with system administrators! You will receive an in-app notification upon their approval.");
                    }}
                    disabled={passwordChangeRequests.some(r => r.userId === currentUser.id && r.status === "Pending")}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                      passwordChangeRequests.some(r => r.userId === currentUser.id && r.status === "Pending")
                        ? "bg-gray-150 text-gray-400 cursor-not-allowed border border-gray-250"
                        : "bg-brand-premium text-white hover:bg-brand-premium/90 shadow-md shadow-brand-premium/15 active:scale-95 cursor-pointer"
                    }`}
                  >
                    {passwordChangeRequests.some(r => r.userId === currentUser.id && r.status === "Pending") ? (
                      <span>⏳ Request Pending approval with owner/admins</span>
                    ) : (
                      <span>🚀 Submit Password Change Request</span>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Medals segment */}
            <div className="bg-white border border-[#F8D7E8]/40 shadow-sm rounded-3xl p-6 space-y-4">
              <h4 className="text-xs font-bold text-gray-800 uppercase tracking-widest flex items-center space-x-2">
                <Award className="w-4.5 h-4.5 text-brand-premium animate-pulse" />
                <span>Earned Reputation Medals</span>
              </h4>

              {myBadges.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
                  {myBadges.map((b) => (
                    <div 
                      key={b.id} 
                      className="p-3 rounded-xl border flex items-center space-x-3 bg-gradient-to-r from-pink-50/5 to-white"
                      style={{ 
                        borderColor: `${b.accentColor}30`,
                        boxShadow: `0 0 5px ${b.glowColor}`
                      }}
                    >
                      <div className="text-lg bg-pink-50/50 p-1.5 rounded-lg">
                        {b.designType === "crown" && "👑"}
                        {b.designType === "shield" && "🛡️"}
                        {b.designType === "custom_svg" && "⚡"}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-800">{b.name}</p>
                        <span className="text-[9px] font-mono font-bold" style={{ color: b.accentColor }}>{b.labelText}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">No credentials loaded yet. Check assignments in your directory.</p>
              )}
            </div>

            {/* Showcase details */}
            <div className="bg-white border border-[#F8D7E8]/40 shadow-sm rounded-3xl p-6 space-y-5">
              
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-[#222222] uppercase tracking-widest">
                  Proficiencies & Skillsets
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {currentUser?.skills && currentUser.skills.length > 0 ? (
                    currentUser.skills.map((s, i) => (
                      <span key={i} className="px-3 py-1 bg-pink-50/15 border border-brand-premium/10 text-brand-premium rounded-xl text-xs font-semibold">
                        {s}
                      </span>
                    ))
                  ) : (
                    <p className="text-xs text-gray-400 italic">Add specialized competencies inside profile editor.</p>
                  )}
                </div>
              </div>

              {/* Portfolio dynamic folders */}
              <div className="space-y-3.5 border-t border-gray-100 pt-4">
                <h4 className="text-xs font-bold text-[#222222] uppercase tracking-widest">
                  Showcase Portfolio links
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {portfolioLinks.length > 0 ? (
                    portfolioLinks.map((lnk, idx) => (
                      <a
                        key={idx}
                        href={lnk.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-3.5 rounded-xl border border-gray-100 hover:border-brand-premium/20 flex items-center justify-between text-left group bg-[#FAF9FA]"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-gray-700 truncate">{lnk.label}</p>
                          <span className="text-[10px] text-gray-400 truncate block font-mono">{lnk.url}</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-brand-premium group-hover:translate-x-0.5 duration-150 transition-transform" />
                      </a>
                    ))
                  ) : (
                    <p className="text-xs text-gray-400 italic py-2 col-span-2">No links published yet. Share Wix portfolio or Behance layouts.</p>
                  )}
                </div>
              </div>

              {/* Integrated Social Medias for Admins/Super Admins */}
              {(isAdmin || isSuperAdmin) && (
                <div className="pt-4 border-t border-gray-100 space-y-3">
                  <h4 className="text-xs font-bold text-[#222222] uppercase tracking-widest">
                    External Integrated Channels (Admin Profiles)
                  </h4>

                  <div className="flex flex-wrap gap-3">
                    {currentUser?.socialLinks?.instagram && (
                      <a href={currentUser.socialLinks.instagram} target="_blank" rel="noreferrer" className="flex items-center space-x-1 text-xs text-pink-600 font-semibold hover:underline bg-[#FAF9FA] p-2 rounded-lg border border-pink-100/10">
                        <Instagram className="w-4 h-4" />
                        <span>Instagram</span>
                      </a>
                    )}
                    {currentUser?.socialLinks?.linkedin && (
                      <a href={currentUser.socialLinks.linkedin} target="_blank" rel="noreferrer" className="flex items-center space-x-1 text-xs text-blue-700 font-semibold hover:underline bg-[#FAF9FA] p-2 rounded-lg border border-pink-100/10">
                        <Linkedin className="w-4 h-4" />
                        <span>LinkedIn</span>
                      </a>
                    )}
                    {currentUser?.socialLinks?.website && (
                      <a href={currentUser.socialLinks.website} target="_blank" rel="noreferrer" className="flex items-center space-x-1 text-xs text-gray-700 font-semibold hover:underline bg-[#FAF9FA] p-2 rounded-lg border border-pink-100/10">
                        <Globe className="w-4 h-4 text-brand-premium" />
                        <span>Wix Website</span>
                      </a>
                    )}
                    {!currentUser?.socialLinks?.instagram && !currentUser?.socialLinks?.linkedin && !currentUser?.socialLinks?.website && (
                      <p className="text-xs text-gray-400 italic">No external media channels configured currently.</p>
                    )}
                  </div>
                </div>
              )}

            </div>

          </div>
        </>
      ) : (
        /* EDIT PROFILE OPTIONS FORM */
        <div className="lg:col-span-12 bg-white border border-[#F8D7E8]/40 shadow-sm rounded-3xl p-6">
          <form onSubmit={handleSaveProfile} className="space-y-6 text-xs max-w-2xl">
            <div>
              <h3 className="font-display font-extrabold text-[#222222] text-sm mb-1">
                Portfolio Configurations
              </h3>
              <p className="text-xs text-gray-400">Draft specialized details to display on directory peek overlays.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">DISPLAY NAME *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jatin Yogi"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg focus:outline-[#E75480]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">EMAIL ADDRESS *</label>
                <input
                  type="email"
                  required
                  placeholder="jatin@designmasterylab.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg focus:outline-[#E75480]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-gray-700">PERSONAL BIOGRAPHY</label>
              <textarea
                rows={3}
                placeholder="Describe your design aesthetics, layout frameworks, and team collaborative guidelines..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">AVATAR PORTRAIT URL *</label>
                <input
                  type="text"
                  required
                  placeholder="https://images.unsplash.com/photo-..."
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs font-mono"
                />
                <span className="text-[9px] text-gray-400 font-mono">Accepts standard web image URLs</span>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">BACKGROUND BANNER URL</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={banner}
                  onChange={(e) => setBanner(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-gray-700">COMPETENCY SKILLS (COMMA SEPARATED)</label>
              <input
                type="text"
                placeholder="Product design, Blender modelling, SVG vectors, React"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs"
              />
            </div>

            {/* ADITIONAL CHANNELS FOR ADMINS */}
            {isManagement && (
              <div className="border-t border-gray-100 pt-5 space-y-4">
                <h4 className="text-xs font-bold text-[#222222] uppercase tracking-widest flex items-center space-x-1">
                  <Globe className="w-4 h-4 text-brand-premium" />
                  <span>External Custom Integrations (Admins exclusive)</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-600">INSTAGRAM</label>
                    <input
                      type="text"
                      placeholder="https://instagram.com/designmastery_lab"
                      value={instagram}
                      onChange={(e) => setInstagram(e.target.value)}
                      className="w-full p-2 bg-[#FAF9FA] border border-pink-50 rounded-lg text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-600">LINKEDIN</label>
                    <input
                      type="text"
                      placeholder="https://linkedin.com/in/..."
                      value={linkedin}
                      onChange={(e) => setLinkedin(e.target.value)}
                      className="w-full p-2 bg-[#FAF9FA] border border-pink-50 rounded-lg text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-600">WIX PORTFOLIO / WEBSITE</label>
                    <input
                      type="text"
                      placeholder="https://designmasterylab.wixsite.com/portfolio"
                      value={ website }
                      onChange={(e) => setWebsite(e.target.value)}
                      className="w-full p-2 bg-[#FAF9FA] border border-pink-50 rounded-lg text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Portfolio Link Addition */}
            <div className="border-t border-gray-100 pt-5 space-y-4">
              <h4 className="text-xs font-bold text-gray-800 uppercase tracking-widest">
                Configure Interactive Portfolio lists
              </h4>

              <div className="flex flex-wrap gap-1.5 pb-2">
                {portfolioLinks.map((lnk, idx) => (
                  <span key={idx} className="text-xs font-medium bg-pink-50/40 text-brand-premium border border-pink-100 px-3 py-1.5 rounded-lg inline-flex items-center space-x-1.5 shadow-sm">
                    <span>{lnk.label} ({lnk.url})</span>
                    <Trash2 className="w-3.5 h-3.5 text-red-500 cursor-pointer" onClick={() => handleRemovePortfolioLink(idx)} />
                  </span>
                ))}
              </div>

              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Link Title e.g. Behance Pitch"
                  value={portfolioLabel}
                  onChange={(e) => setPortfolioLabel(e.target.value)}
                  className="flex-1 p-2 bg-gray-50 border border-gray-100 rounded-lg text-xs font-semibold"
                />
                <input
                  type="text"
                  placeholder="https://behance.net/..."
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  className="flex-1 p-2 bg-gray-50 border border-gray-100 rounded-lg text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={handleAddPortfolioLink}
                  className="px-4 bg-pink-100 text-brand-premium rounded-lg hover:bg-brand-premium hover:text-white font-bold transition-all"
                >
                  Add Link
                </button>
              </div>
            </div>

            {/* Action control */}
            <div className="flex justify-end space-x-2 pt-4 border-t border-gray-150">
              <button
                type="button"
                onClick={() => setActiveTab("view")}
                className="px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-lg font-semibold text-gray-500 hover:text-brand-dark"
              >
                Discard Edits
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-brand-premium text-white font-semibold shadow transition-all hover:bg-brand-premium/90"
              >
                Persist Details
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
};
