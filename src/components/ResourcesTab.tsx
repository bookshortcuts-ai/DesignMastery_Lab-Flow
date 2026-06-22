import React, { useState, useEffect } from "react";
import { useAppState } from "../stateContext";
import { UserRole, Resource } from "../types";
import { Search, Download, Plus, Trash2, Tag, File, Layout, FileArchive, Type, BookOpen, Clock, Check } from "lucide-react";

export const ResourcesTab: React.FC = () => {
  const { 
    currentUser, 
    resources, 
    createResource, 
    deleteResource, 
    downloadResource, 
    brandColors 
  } = useAppState();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [downloadSuccessAlert, setDownloadSuccessAlert] = useState<string | null>(null);

  // Upload Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [resTitle, setResTitle] = useState("");
  const [resFileName, setResFileName] = useState("");
  const [resFileSize, setResFileSize] = useState("");
  const [resType, setResType] = useState<"PDF" | "PSD" | "PNG" | "SVG" | "ZIP">("PSD");
  const [resCategory, setResCategory] = useState<"Templates" | "Fonts" | "Design Packs" | "Guides">("Templates");

  const isManagement = currentUser?.role === UserRole.SUPER_ADMIN || currentUser?.role === UserRole.ADMIN;

  const handleDownload = (resId: string, filename: string) => {
    downloadResource(resId);
    setDownloadSuccessAlert(filename);
    setTimeout(() => {
      setDownloadSuccessAlert(null);
    }, 4000);
  };

  const handleSaveResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle.trim() || !resFileName.trim()) return;

    const size = resFileSize.trim() || `${(Math.random() * 20 + 0.5).toFixed(1)} MB`;

    createResource({
      title: resTitle.trim(),
      fileName: resFileName.trim(),
      fileSize: size,
      type: resType,
      category: resCategory
    });

    setIsFormOpen(false);
    setResTitle("");
    setResFileName("");
    setResFileSize("");
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Permanently detach and delete this premium asset source?")) {
      deleteResource(id);
    }
  };

  const categories = ["All", "Templates", "Fonts", "Design Packs", "Guides"];

  const filteredResources = resources.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.fileName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.type.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === "All" || r.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const getFileIcon = (type: string) => {
    switch (type) {
      case "PSD":
        return { icon: Layout, color: "text-blue-500 bg-blue-50 border-blue-200" };
      case "SVG":
        return { icon: File, color: "text-orange-500 bg-orange-50 border-orange-200" };
      case "ZIP":
        return { icon: FileArchive, color: "text-emerald-500 bg-emerald-50 border-emerald-200" };
      case "PDF":
        return { icon: BookOpen, color: "text-red-500 bg-red-50 border-red-200" };
      case "Fonts":
      default:
        return { icon: Type, color: "text-purple-500 bg-purple-50 border-purple-200" };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Visual Header notice on success */}
      {downloadSuccessAlert && (
        <div className="fixed top-4 right-4 z-50 p-4 rounded-xl shadow-2xl bg-white border-2 border-brand-premium flex items-center space-x-3 animate-bounce">
          <div className="p-1 rounded-full bg-green-100 text-green-600">
            <Check className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-800">Secure Dispatch Activated</p>
            <p className="text-[10px] text-gray-400 font-mono">"{downloadSuccessAlert}" downloaded to local memory cache!</p>
          </div>
        </div>
      )}

      {/* Title segment */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-extrabold text-[#222222]">
            Asset Resources Registry & Library
          </h2>
          <p className="text-xs text-gray-400">Download premium template packs, glowing vector grids and identity presets.</p>
        </div>

        {isManagement && (
          <button 
            onClick={() => setIsFormOpen(true)}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-brand-premium text-white hover:bg-brand-premium/90 shadow transition-all font-semibold text-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Upload New Resource</span>
          </button>
        )}
      </div>

      {/* Filters Hub and Search bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-white p-4 rounded-2xl border border-pink-100/40 shadow-sm">
        
        {/* Search */}
        <div className="md:col-span-5 relative">
          <input
            type="text"
            placeholder="Search resources by title, format, file type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-4 py-2.5 bg-[#FAF9FA] rounded-xl border border-pink-100 focus:outline-none focus:border-brand-premium focus:ring-1 focus:ring-brand-premium"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
        </div>

        {/* Categories Tab selector */}
        <div className="md:col-span-7 flex flex-wrap gap-1.5 justify-start md:justify-end">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                selectedCategory === cat 
                  ? "bg-brand-premium text-white shadow-sm" 
                  : "bg-[#FAF9FA] text-gray-500 hover:text-brand-premium border border-gray-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

      </div>

      {/* Grid of resource items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredResources.length > 0 ? (
          filteredResources.map((res) => {
            const fileStyle = getFileIcon(res.type);
            const FileIcon = fileStyle.icon;
            return (
              <div 
                key={res.id} 
                className="bg-white rounded-2xl p-5 border border-pink-100/30 hover:border-brand-premium/25 transition-all shadow-sm flex flex-col justify-between group h-full relative"
                style={{ contentVisibility: "auto" }}
              >
                
                {/* File Header */}
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className={`p-2 rounded-xl border ${fileStyle.color}`}>
                      <FileIcon className="w-6 h-6" />
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-mono bg-pink-50/50 text-brand-premium px-2 py-0.5 rounded border border-brand-premium/5 font-bold">
                        {res.type}
                      </span>
                      <p className="text-[9px] text-gray-400 font-mono mt-1">{res.fileSize}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center space-x-1">
                      <Tag className="w-3 h-3 text-brand-premium" />
                      <span className="text-[10px] font-semibold text-brand-premium uppercase font-mono tracking-wider">
                        {res.category}
                      </span>
                    </div>
                    <h3 className="text-xs font-bold text-gray-800 line-clamp-2 leading-snug group-hover:text-brand-premium duration-150">
                      {res.title}
                    </h3>
                    <p className="text-[10px] text-gray-400 truncate max-w-full" title={res.fileName}>
                      {res.fileName}
                    </p>
                  </div>
                </div>

                {/* Footer specs downloads and actions */}
                <div className="pt-4 border-t border-gray-50 mt-4 flex items-center justify-between">
                  <div className="text-[10px] text-gray-400 font-mono space-y-0.5">
                    <p>By {res.uploadedBy}</p>
                    <p className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{res.date}</span>
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold text-brand-premium font-mono bg-brand-premium/5 px-1.5 py-1 rounded">
                      {res.downloadCount} dl
                    </span>
                    
                    <button
                      onClick={() => handleDownload(res.id, res.fileName)}
                      className="p-1.5 rounded-lg bg-pink-50 text-brand-premium hover:bg-brand-premium hover:text-white hover:scale-110 transition-all font-bold cursor-pointer border border-pink-100"
                      title="Download Resource"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    {isManagement && (
                      <button
                        onClick={(e) => handleDelete(res.id, e)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 hover:scale-110 transition-all cursor-pointer"
                        title="Delete Asset"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

              </div>
            );
          })
        ) : (
          <div className="col-span-4 text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
            <Layout className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-gray-500 font-display">No Assets Found</p>
            <p className="text-xs text-gray-400">Try adjusting your category tabs or text query terms.</p>
          </div>
        )}
      </div>

      {/* UPLOAD OVERLAY MODAL FORM */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-5 border border-pink-100">
            
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-display font-extrabold text-[#222222] text-[#222222] text-sm">
                Add Premium Source Asset
              </h3>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-1 rounded-full text-gray-400 hover:bg-gray-50 text-xs font-semibold"
              >
                X
              </button>
            </div>

            <form onSubmit={handleSaveResource} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="font-bold text-gray-700">RESOURCE DISPLAY TITLE *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Glowing Neon Grids Set"
                  value={resTitle}
                  onChange={(e) => setResTitle(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 focus:outline-none focus:border-brand-premium text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">CATEGORY *</label>
                  <select
                    value={resCategory}
                    onChange={(e) => setResCategory(e.target.value as any)}
                    className="w-full p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 focus:outline-none focus:border-brand-premium text-xs"
                  >
                    <option value="Templates">Templates</option>
                    <option value="Fonts">Fonts</option>
                    <option value="Design Packs">Design Packs</option>
                    <option value="Guides">Guides</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700">FILE TYPE *</label>
                  <select
                    value={resType}
                    onChange={(e) => setResType(e.target.value as any)}
                    className="w-full p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 focus:outline-none focus:border-brand-premium text-xs"
                  >
                    <option value="PSD">Photoshop (.PSD)</option>
                    <option value="SVG">Vector (.SVG)</option>
                    <option value="ZIP">Archive (.ZIP)</option>
                    <option value="PDF">Document (.PDF)</option>
                    <option value="PNG">Image (.PNG)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">FILE NAME *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. neon_v1_layers.psd"
                    value={resFileName}
                    onChange={(e) => setResFileName(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 focus:outline-none text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700">FILE SIZE</label>
                  <input
                    type="text"
                    placeholder="e.g. 54 MB"
                    value={resFileSize}
                    onChange={(e) => setResFileSize(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 focus:outline-none text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 rounded-lg border border-gray-100 text-gray-500 hover:text-brand-dark hover:bg-gray-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-brand-premium text-white hover:bg-brand-premium/90 shadow transition-all font-semibold font-display"
                >
                  Publish Asset
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
