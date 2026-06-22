import React, { useState } from "react";
import { useAppState } from "../stateContext";
import { UserRole } from "../types";
import { Megaphone, Pin, Tag, Trash2, Plus, Calendar, User, Search, Link as LinkIcon, AlertCircle, X, ExternalLink } from "lucide-react";

export const AnnouncementsTab: React.FC = () => {
  const { 
    currentUser, 
    announcements, 
    createAnnouncement, 
    deleteAnnouncement, 
    brandColors 
  } = useAppState();

  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Announcement post states
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annPinned, setAnnPinned] = useState(false);
  const [annPriority, setAnnPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [annLinkText, setAnnLinkText] = useState("");
  const [annLinkUrl, setAnnLinkUrl] = useState("");
  const [annImageUrl, setAnnImageUrl] = useState("");

  const isManagement = currentUser?.role === UserRole.SUPER_ADMIN || currentUser?.role === UserRole.ADMIN;

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;

    const links = annLinkText.trim() && annLinkUrl.trim() 
      ? [{ label: annLinkText.trim(), url: annLinkUrl.trim() }]
      : undefined;

    createAnnouncement({
      title: annTitle.trim(),
      content: annContent.trim(),
      isPinned: annPinned,
      priority: annPriority,
      imageUrl: annImageUrl.trim() || undefined,
      links
    });

    setIsFormOpen(false);
    setAnnTitle("");
    setAnnContent("");
    setAnnPinned(false);
    setAnnPriority("Medium");
    setAnnLinkText("");
    setAnnLinkUrl("");
    setAnnImageUrl("");
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Permanently archive and delete this general notice entry?")) {
      deleteAnnouncement(id);
    }
  };

  // Filter & sort: Pinned always first!
  const filteredAnnouncements = announcements
    .filter(a => 
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      a.content.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

  return (
    <div className="space-y-6">
      
      {/* Visual top bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-extrabold text-[#222222]">
            General Bulletins & Notices
          </h2>
          <p className="text-xs text-gray-400">Official directives and system alerts released from DesignMastery_Lab directors.</p>
        </div>

        {isManagement && (
          <button 
            onClick={() => setIsFormOpen(true)}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-brand-premium text-white hover:bg-brand-premium/90 shadow transition-all font-semibold text-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Post Bulletin Notice</span>
          </button>
        )}
      </div>

      {/* Search Input bar */}
      <div className="relative bg-white p-3 rounded-xl border border-pink-100 shadow-sm col-span-3">
        <input
          type="text"
          placeholder="Filter announcements by titles, topics or content keyword..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full text-xs pl-9 pr-4 py-2 bg-[#FAF9FA] rounded-md border border-pink-50 focus:outline-[#E75480] focus:outline-none"
        />
        <Search className="w-4 h-4 text-gray-400 absolute left-6 top-5.5" />
      </div>

      {/* Announcements board entries list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredAnnouncements.length > 0 ? (
          filteredAnnouncements.map((ann) => (
            <div 
              key={ann.id} 
              className={`p-6 rounded-2xl bg-white border shadow-sm relative overflow-hidden flex flex-col justify-between transition-all ${
                ann.isPinned ? "border-brand-premium/30" : "border-pink-100/30"
              }`}
            >
              
              {/* Pin indicator banner overlay */}
              {ann.isPinned && (
                <div 
                  className="absolute top-0 right-0 py-1 px-3 text-[#FFFFFF] text-[9px] font-mono font-bold uppercase tracking-wider rounded-bl flex items-center space-x-1"
                  style={{ backgroundColor: brandColors.primary, boxShadow: `0 0 10px rgba(231, 84, 128, 0.4)` }}
                >
                  <Pin className="w-3 h-3 fill-white" />
                  <span>Pinned Directive</span>
                </div>
              )}

              <div className="space-y-4">
                
                {/* Meta details */}
                <div className="flex items-center space-x-3 text-[10px] text-gray-400 font-mono">
                  <span className={`px-2 py-0.5 rounded-md font-bold ${
                    ann.priority === "High" ? "bg-red-50 text-red-600" :
                    ann.priority === "Medium" ? "bg-amber-50 text-amber-600" :
                    "bg-blue-50 text-blue-600"
                  }`}>
                    {ann.priority} Priority
                  </span>
                  
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(ann.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </span>

                  <span className="flex items-center space-x-1">
                    <User className="w-3 h-3 text-brand-premium" />
                    <span>By {ann.createdBy}</span>
                  </span>
                </div>

                {/* Title and content info */}
                <div className="space-y-2">
                  <h3 className="font-display font-extrabold text-gray-800 text-sm leading-tight">
                    {ann.title}
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed whitespace-pre-wrap">
                    {ann.content}
                  </p>
                </div>

                {/* Custom formatted Image if present */}
                {ann.imageUrl && (
                  <div className="rounded-xl overflow-hidden border border-gray-100 h-40">
                    <img 
                      referrerPolicy="no-referrer"
                      src={ann.imageUrl} 
                      className="w-full h-full object-cover" 
                      alt="Directive diagram" 
                    />
                  </div>
                )}
              </div>

              {/* Links and Actions */}
              <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-5">
                <div className="flex items-center space-x-2">
                  {ann.links && ann.links.map((lnk, idx) => (
                    <a
                      key={idx}
                      href={lnk.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center space-x-1 text-brand-premium hover:underline text-xs font-semibold"
                    >
                      <LinkIcon className="w-3 h-3" />
                      <span>{lnk.label}</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  ))}
                </div>

                {isManagement && (
                  <button
                    onClick={(e) => handleDelete(ann.id, e)}
                    className="p-1.5 rounded bg-red-50 text-red-600 hover:bg-red-100 transition-colors cursor-pointer"
                    title="Remove Directive"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

            </div>
          ))
        ) : (
          <div className="col-span-2 text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
            <Megaphone className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-gray-500 font-display">No Bulletins Posted</p>
            <p className="text-xs text-gray-400">Search results turned empty or bulletin index has zero records.</p>
          </div>
        )}
      </div>

      {/* FORM MODAL PANEL TO POST NEWS DIRECTIVES */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-5 border border-pink-100">
            
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-display font-extrabold text-[#222222] text-sm flex items-center space-x-2">
                <Megaphone className="w-4 h-4 text-brand-premium" />
                <span>Post Workspace Directive</span>
              </h3>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-1 rounded-full text-gray-400 hover:bg-gray-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAnnouncement} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="font-bold text-gray-700">BULLETIN TITLE *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 🚀 Important Q3 Workspace Design Sprint Kickoff"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 focus:outline-none focus:border-brand-premium text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">BODY WRITTEN DIRECTIVE *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Compose directive details. Use spacing rules clearly, highlight priorities..."
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 focus:outline-none focus:border-brand-premium text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">PRIORITY LEVEL *</label>
                  <select
                    value={annPriority}
                    onChange={(e) => setAnnPriority(e.target.value as any)}
                    className="w-full p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 text-xs focus:outline-none font-semibold text-gray-700"
                  >
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                  </select>
                </div>

                <div className="flex items-center pt-5 space-x-2 pl-2">
                  <input
                    type="checkbox"
                    id="pinned_box"
                    checked={annPinned}
                    onChange={(e) => setAnnPinned(e.target.checked)}
                    className="rounded border-pink-100 text-brand-premium focus:ring-brand-premium w-4 h-4 cursor-pointer"
                  />
                  <label htmlFor="pinned_box" className="font-bold text-gray-700 cursor-pointer select-none">
                    Pin to Top Bulletin
                  </label>
                </div>
              </div>

              {/* Reference graphics URL mock */}
              <div className="space-y-1">
                <label className="font-bold text-gray-700">REFERENCE GRAPHIC WORK IMAGE URL (OPTIONAL)</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={annImageUrl}
                  onChange={(e) => setAnnImageUrl(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 text-xs font-mono"
                />
              </div>

              {/* Link formatting */}
              <div className="space-y-1 border-t border-gray-50 pt-2.5">
                <label className="font-bold text-gray-700 flex items-center space-x-1">
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>Attach Web Link</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Link Title (e.g. Wix Portfolio)"
                    value={annLinkText}
                    onChange={(e) => setAnnLinkText(e.target.value)}
                    className="p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    placeholder="Link URL (https://...)"
                    value={annLinkUrl}
                    onChange={(e) => setAnnLinkUrl(e.target.value)}
                    className="p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 text-xs font-mono"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 bg-gray-50 text-gray-500 rounded-lg hover:bg-gray-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-brand-premium text-white hover:bg-brand-premium/90 font-semibold font-display"
                >
                  Release bulletin
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
