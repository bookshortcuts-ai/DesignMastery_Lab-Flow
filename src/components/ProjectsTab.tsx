import React, { useState, useEffect } from "react";
import { useAppState } from "../stateContext";
import { UserRole, Project, ProjectStatus, ProjectPriority, ProjectComment, ProjectFile } from "../types";
import { 
  Plus, Edit, Trash2, Calendar, FileText, Send, User, 
  CheckCircle, MessageSquare, Briefcase, ChevronRight, X, AlertTriangle 
} from "lucide-react";

interface ProjectsTabProps {
  quickActionTrigger?: string;
  clearQuickAction?: () => void;
  selectedProject?: Project | null;
  clearSelectedProject?: () => void;
}

export const ProjectsTab: React.FC<ProjectsTabProps> = ({ 
  quickActionTrigger, 
  clearQuickAction,
  selectedProject,
  clearSelectedProject
}) => {
  const { 
    currentUser, 
    projects, 
    users, 
    createProject, 
    updateProject, 
    deleteProject, 
    addProjectComment, 
    brandColors 
  } = useAppState();

  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  // Forms states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  
  const [prjName, setPrjName] = useState("");
  const [prjDesc, setPrjDesc] = useState("");
  const [prjDeadline, setPrjDeadline] = useState("");
  const [prjPriority, setPrjPriority] = useState<ProjectPriority>(ProjectPriority.MEDIUM);
  const [prjStatus, setPrjStatus] = useState<ProjectStatus>(ProjectStatus.PENDING);
  const [prjAssigned, setPrjAssigned] = useState<string[]>([]);
  const [fileInputName, setFileInputName] = useState("");
  const [fileInputSize, setFileInputSize] = useState("");
  const [prjFiles, setPrjFiles] = useState<ProjectFile[]>([]);
  const [commentText, setCommentText] = useState("");

  const isManagement = currentUser?.role === UserRole.SUPER_ADMIN || currentUser?.role === UserRole.ADMIN;

  useEffect(() => {
    // Sync external trigger from QuickAction
    if (quickActionTrigger === "CREATE_PROJECT") {
      handleOpenCreate();
      if (clearQuickAction) clearQuickAction();
    }
  }, [quickActionTrigger]);

  useEffect(() => {
    // Sync external select from Dashboard
    if (selectedProject) {
      setActiveProject(selectedProject);
      if (clearSelectedProject) clearSelectedProject();
    } else if (projects.length > 0 && !activeProject) {
      setActiveProject(projects[0]);
    }
  }, [selectedProject, projects]);

  const handleOpenCreate = () => {
    setFormMode("create");
    setPrjName("");
    setPrjDesc("");
    setPrjDeadline(new Date(Date.now() + 7 * 24 * 3600000).toISOString().split("T")[0]);
    setPrjPriority(ProjectPriority.MEDIUM);
    setPrjStatus(ProjectStatus.PENDING);
    setPrjAssigned([]);
    setFileInputName("");
    setFileInputSize("");
    setPrjFiles([]);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (p: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    setFormMode("edit");
    setPrjName(p.name);
    setPrjDesc(p.description);
    setPrjDeadline(p.deadline);
    setPrjPriority(p.priority);
    setPrjStatus(p.status);
    setPrjAssigned(p.assignedMembers);
    setPrjFiles(p.files);
    setIsFormOpen(true);
  };

  const handleAddFileMock = () => {
    if (!fileInputName.trim()) return;
    const size = fileInputSize.trim() || `${(Math.random() * 40 + 2).toFixed(1)} MB`;
    const newFile: ProjectFile = {
      name: fileInputName.trim(),
      size,
      url: "#"
    };
    setPrjFiles(prev => [...prev, newFile]);
    setFileInputName("");
    setFileInputSize("");
  };

  const handleRemoveFileMock = (idx: number) => {
    setPrjFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prjName.trim() || !prjDesc.trim()) return;

    if (formMode === "create") {
      createProject({
        name: prjName,
        description: prjDesc,
        assignedMembers: prjAssigned,
        deadline: prjDeadline,
        priority: prjPriority,
        status: prjStatus,
        files: prjFiles
      });
    } else if (formMode === "edit" && activeProject) {
      updateProject({
        ...activeProject,
        name: prjName,
        description: prjDesc,
        assignedMembers: prjAssigned,
        deadline: prjDeadline,
        priority: prjPriority,
        status: prjStatus,
        files: prjFiles
      });
      // Sync focus with changes
      setActiveProject({
        ...activeProject,
        name: prjName,
        description: prjDesc,
        assignedMembers: prjAssigned,
        deadline: prjDeadline,
        priority: prjPriority,
        status: prjStatus,
        files: prjFiles
      });
    }
    setIsFormOpen(false);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Permanently purge this project's information? This is irreversible.")) {
      deleteProject(id);
      if (activeProject?.id === id) {
        setActiveProject(null);
      }
    }
  };

  const toggleAssignedUser = (userId: string) => {
    setPrjAssigned(prev => 
      prev.includes(userId) ? prev.filter(uid => uid !== userId) : [...prev, userId]
    );
  };

  const postComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !activeProject) return;
    addProjectComment(activeProject.id, commentText);
    setCommentText("");
  };

  const filteredProjects = projects.filter(p => {
    const isUserAssigned = isManagement || p.assignedMembers.includes(currentUser?.id || "");
    if (!isUserAssigned) return false;
    
    if (activeFilter === "All") return true;
    return p.status === activeFilter;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* SECTION: LEFT SIDEBAR (8cols on medium, 4cols on desk) - PROJECTS DIRECTORY */}
      <div className="lg:col-span-4 space-y-4">
        
        {/* Top area */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-display font-extrabold text-[#222222]">
              Assigned Sprints
            </h2>
            <p className="text-xs text-gray-400">Manage or update active works</p>
          </div>
          {isManagement && (
            <button 
              onClick={handleOpenCreate}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-brand-premium text-[#FFFFFF] hover:bg-brand-premium/90 transition-all font-semibold text-xs shadow-sm cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create</span>
            </button>
          )}
        </div>

        {/* Filters Scrollable Row */}
        <div className="flex overflow-x-auto gap-1 pb-1.5 scrollbar-thin scrollbar-thumb-pink-200">
          {["All", "Pending", "In Progress", "Review", "Completed", "Cancelled"].map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all duration-150 ${
                activeFilter === f 
                  ? "bg-brand-premium text-white shadow-sm" 
                  : "bg-white text-gray-500 hover:text-brand-premium border border-gray-100"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Dynamic Project Cards List */}
        <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
          {filteredProjects.length > 0 ? (
            filteredProjects.map((p) => {
              const isActive = activeProject?.id === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => setActiveProject(p)}
                  className={`p-4 rounded-xl transition-all duration-200 border cursor-pointer relative overflow-hidden group ${
                    isActive 
                      ? "bg-white shadow-md" 
                      : "bg-[#FFFFFF] hover:bg-pink-50/10"
                  }`}
                  style={isActive ? { borderLeft: `4px solid ${brandColors.primary}`, borderColor: `${brandColors.primary}30` } : { borderColor: "#f1f1f1" }}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-mono font-bold text-gray-400">
                      {p.id}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${
                      p.priority === "Urgent" ? "bg-red-50 text-red-600" :
                      p.priority === "High" ? "bg-amber-50 text-amber-600" :
                      "bg-blue-50 text-blue-600"
                    }`}>
                      {p.priority}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-gray-800 line-clamp-1 group-hover:text-brand-premium duration-150 leading-tight">
                    {p.name}
                  </h3>

                  <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed mt-1 mb-3">
                    {p.description}
                  </p>

                  <div className="flex items-center justify-between pt-2.5 border-t border-gray-50 text-[10px]">
                    <div className="flex items-center space-x-1.5 text-gray-500">
                      <Calendar className="w-3 h-3 text-brand-premium" />
                      <span className="font-mono font-medium">{p.deadline}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className={`px-1.5 py-0.5 rounded-md font-bold text-[9px] ${
                        p.status === "Pending" ? "bg-gray-100 text-gray-600" :
                        p.status === "In Progress" ? "bg-orange-50 text-orange-600" :
                        p.status === "Review" ? "bg-purple-50 text-purple-600" :
                        p.status === "Completed" ? "bg-green-50 text-green-600" :
                        "bg-red-50 text-red-600"
                      }`}>
                        {p.status}
                      </span>
                      
                      {isManagement && (
                        <div className="flex items-center space-x-1">
                          <button 
                            onClick={(e) => handleOpenEdit(p, e)} 
                            className="p-1 rounded text-gray-400 hover:text-brand-premium hover:bg-pink-50"
                            title="Edit Requirements"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                          <button 
                            onClick={(e) => handleDelete(p.id, e)}
                            className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50"
                            title="Purge Logs"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-100">
              <Briefcase className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-500 font-semibold">No Projects Found</p>
              <p className="text-[10px] text-gray-400">Refine selection filters or draft new specs.</p>
            </div>
          )}
        </div>

      </div>

      {/* SECTION: SELECTED SPEC DETAIL PANEL (8cols on desk) */}
      <div className="lg:col-span-8">
        {activeProject ? (
          <div className="bg-white border border-[#F8D7E8]/40 shadow-sm rounded-2xl p-6 space-y-6">
            
            {/* Spec Title Info bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
              <div className="space-y-1.5">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-brand-premium/15 text-brand-premium">
                    {activeProject.id}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    activeProject.priority === "Urgent" ? "bg-red-50 text-red-600 border border-red-200" :
                    activeProject.priority === "High" ? "bg-amber-50 text-amber-600" :
                    "bg-blue-50 text-blue-600"
                  }`}>
                    {activeProject.priority} Priority
                  </span>
                </div>
                <h2 className="text-lg font-display font-extrabold text-[#222222]">
                  {activeProject.name}
                </h2>
              </div>

              {/* Status Update Dropdown for Managers, static text for Members */}
              <div className="flex items-center space-x-3.5 bg-pink-50/20 px-3.5 py-2 rounded-xl border border-brand-premium/5">
                <div className="text-right">
                  <p className="text-[9px] text-gray-400 font-mono leading-none">CURRENT STEP</p>
                  <p className="text-xs font-bold text-gray-800 tracking-wide mt-1">{activeProject.status}</p>
                </div>
                {isManagement ? (
                  <select
                    value={activeProject.status}
                    onChange={(e) => {
                      updateProject({ ...activeProject, status: e.target.value as ProjectStatus });
                      setActiveProject({ ...activeProject, status: e.target.value as ProjectStatus });
                    }}
                    className="p-1 rounded text-xs bg-white border border-brand-premium/20 text-brand-premium font-semibold shadow-sm focus:outline-none cursor-pointer"
                  >
                    {Object.values(ProjectStatus).map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                ) : (
                  <div className="p-1 rounded bg-brand-premium/10 text-brand-premium mt-1">
                    <CheckCircle className="w-4 h-4 animate-pulse" />
                  </div>
                )}
              </div>
            </div>

            {/* Main Desc & Team */}
            <div className="space-y-4">
              <p className="text-xs text-gray-600 leading-relaxed font-sans">
                {activeProject.description}
              </p>

              {/* Deadline & Assigned Members layout */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-3 bg-pink-50/10 border border-pink-100/40 rounded-xl">
                  <span className="text-[10px] text-gray-400 font-mono block">FINAL DELIVERY MILESTONE</span>
                  <p className="text-sm font-bold text-gray-800 flex items-center space-x-2 mt-1">
                    <Calendar className="w-4 h-4 text-brand-premium" />
                    <span>{activeProject.deadline}</span>
                  </p>
                </div>

                <div className="p-3 bg-pink-50/10 border border-pink-100/40 rounded-xl">
                  <span className="text-[10px] text-gray-400 font-mono block">ASSIGNED GRAPHIC TALENTS</span>
                  <div className="flex items-center space-x-2 mt-1.5">
                    {activeProject.assignedMembers.length > 0 ? (
                      activeProject.assignedMembers.map(uid => {
                        const targetU = users.find(u => u.id === uid);
                        return targetU ? (
                          <div key={uid} className="flex items-center space-x-1" title={`${targetU.name} (${targetU.role})`}>
                            <img 
                              referrerPolicy="no-referrer"
                              src={targetU.avatar} 
                              className="w-6 h-6 rounded-md object-cover border border-white shadow-sm" 
                              alt="Avatar"
                            />
                            <span className="text-[10px] font-semibold text-gray-600 hidden sm:inline truncate max-w-[80px]">
                              {targetU.name.split(" ")[0]}
                            </span>
                          </div>
                        ) : null;
                      })
                    ) : (
                      <p className="text-xs text-gray-400 italic">No team assigned. Waiting instructions.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Asset library file templates */}
            <div className="border-t border-gray-100 pt-5 space-y-3">
              <h4 className="text-xs font-bold text-gray-800 flex items-center space-x-1.5">
                <FileText className="w-4 h-4 text-brand-premium" />
                <span>Reference Project files & Specs</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {activeProject.files.length > 0 ? (
                  activeProject.files.map((f, i) => (
                    <div 
                      key={i} 
                      className="p-3 rounded-lg border border-pink-100/40 hover:border-brand-premium/20 flex items-center justify-between text-left bg-gradient-to-r from-pink-50/5 to-white"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-gray-700 truncate leading-none mb-1">{f.name}</p>
                        <span className="text-[10px] text-gray-400 font-mono">{f.size}</span>
                      </div>
                      <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); alert(`Mock download triggered: ${f.name} secure check completed.`); }}
                        className="text-[10px] font-bold text-brand-premium hover:underline border border-brand-premium/10 rounded px-2.5 py-0.5 bg-white shadow-sm hover:scale-105 transition-transform"
                      >
                        Grab file
                      </a>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-400 italic col-span-2 py-2">No documents or files uploaded to this task.</p>
                )}
              </div>
            </div>

            {/* Comments bulletin segment */}
            <div className="border-t border-gray-100 pt-5 space-y-4">
              <h4 className="text-xs font-bold text-gray-800 flex items-center space-x-2">
                <MessageSquare className="w-4 h-4 text-brand-premium" />
                <span>Discussion Thread ({activeProject.comments.length})</span>
              </h4>

              {/* List of comments */}
              <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                {activeProject.comments.length > 0 ? (
                  activeProject.comments.map((comm) => (
                    <div key={comm.id} className="p-3 rounded-xl bg-pink-50/5 border border-pink-100/20 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <img 
                            referrerPolicy="no-referrer"
                            src={comm.userAvatar} 
                            alt={comm.userName} 
                            className="w-5 h-5 rounded-full object-cover"
                          />
                          <span className="text-xs font-bold text-gray-800">{comm.userName}</span>
                          <span className="text-[9px] font-mono font-semibold px-1 rounded bg-brand-premium/5 text-brand-premium text-[8px]">
                            {comm.userId}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-gray-400">
                          {new Date(comm.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 bg-white p-2 rounded border border-gray-50">{comm.text}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-400 italic py-2">No statements written yet on this blueprint.</p>
                )}
              </div>

              {/* Form to submit comment */}
              <form onSubmit={postComment} className="flex space-x-2 relative mt-4">
                <input
                  type="text"
                  placeholder="Pose a design question or submit draft url..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="flex-1 p-2.5 rounded-xl border border-pink-100 focus:border-brand-premium focus:outline-none text-xs bg-white shadow-inner"
                />
                <button
                  type="submit"
                  className="px-4 rounded-xl bg-brand-premium text-white hover:bg-brand-premium/90 shadow transition-all flex items-center justify-center cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

          </div>
        ) : (
          <div className="bg-white border border-[#F8D7E8]/40 shadow-sm rounded-2xl p-12 text-center">
            <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-gray-500 font-display">Workspace Blueprint Detail</p>
            <p className="text-xs text-gray-400">Select an active assigned task from the scroll list directory to view deliverables.</p>
          </div>
        )}
      </div>

      {/* FORM OVERLAY DIALOG FOR EDITING/CREATING PROJECTS (Only Admins) */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-pink-100 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h3 className="font-display font-extrabold text-[#222222] text-md">
                {formMode === "create" ? "Draft Design Project Specs" : "Modify Blueprint Deliverables"}
              </h3>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-1 rounded-full text-gray-400 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="font-bold text-gray-700">PROJECT SPRINT NAME *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DM Flow Mobile Responsive Overhaul"
                  value={prjName}
                  onChange={(e) => setPrjName(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 focus:outline-none focus:border-brand-premium text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">DESCRIPTION & REQUIREMENTS *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Specify key design requirements, reference mockups, typography goals, and brand preset constraints..."
                  value={prjDesc}
                  onChange={(e) => setPrjDesc(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 focus:outline-none focus:border-brand-premium"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">DELIVERY MILESTONE *</label>
                  <input
                    type="date"
                    required
                    value={prjDeadline}
                    onChange={(e) => setPrjDeadline(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700">PRIORITY *</label>
                  <select
                    value={prjPriority}
                    onChange={(e) => setPrjPriority(e.target.value as ProjectPriority)}
                    className="w-full p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 focus:outline-none focus:border-brand-premium"
                  >
                    {Object.values(ProjectPriority).map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              {formMode === "edit" && (
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">STATUS STEP *</label>
                  <select
                    value={prjStatus}
                    onChange={(e) => setPrjStatus(e.target.value as ProjectStatus)}
                    className="w-full p-2.5 rounded-lg bg-[#FAF9FA] border border-pink-100 focus:outline-none focus:border-brand-premium"
                  >
                    {Object.values(ProjectStatus).map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Assign Members Segment */}
              <div className="space-y-1.5">
                <label className="font-bold text-gray-700">ASSIGN COLLABORATIVE TALENTS</label>
                <div className="grid grid-cols-2 gap-2 max-h-[120px] overflow-y-auto border border-pink-50 p-2.5 rounded-lg bg-[#FAF9FA]">
                  {users.map(u => (
                    <div 
                      key={u.id}
                      onClick={() => toggleAssignedUser(u.id)}
                      className={`p-2 rounded-md flex items-center space-x-2 border cursor-pointer select-none transition-colors ${
                        prjAssigned.includes(u.id) 
                          ? "bg-brand-premium/10 border-brand-premium" 
                          : "bg-white hover:bg-gray-50 border-gray-100"
                      }`}
                    >
                      <img 
                        referrerPolicy="no-referrer"
                        src={u.avatar} 
                        className="w-5 h-5 rounded-md object-cover" 
                        alt="avatar" 
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-gray-700 leading-none truncate">{u.name}</p>
                        <span className="text-[8px] font-mono text-gray-400">{u.id}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reference Document mock adding */}
              <div className="space-y-1.5 border-t border-gray-50 pt-2.5">
                <label className="font-bold text-gray-700">ATTACH DESIGN MOCKUPS / BLUEPRINTS</label>
                <div className="flex space-x-1.5">
                  <input
                    type="text"
                    placeholder="File e.g. layout_v3.psd"
                    value={fileInputName}
                    onChange={(e) => setFileInputName(e.target.value)}
                    className="flex-1 p-2 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Size e.g. 45 MB"
                    value={fileInputSize}
                    onChange={(e) => setFileInputSize(e.target.value)}
                    className="w-20 p-2 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddFileMock}
                    className="px-3 rounded-lg bg-pink-100 text-brand-premium hover:bg-brand-premium hover:text-white transition-all font-semibold"
                  >
                    Add
                  </button>
                </div>

                {/* active mock files render */}
                <div className="flex flex-wrap gap-1.5 pt-1.5">
                  {prjFiles.map((file, i) => (
                    <span key={i} className="text-[10px] font-medium bg-gray-100 text-gray-600 px-2 py-1 rounded-md inline-flex items-center space-x-1 border border-gray-200">
                      <span>{file.name} ({file.size})</span>
                      <X className="w-3 h-3 text-red-500 cursor-pointer" onClick={() => handleRemoveFileMock(i)} />
                    </span>
                  ))}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex justify-end space-x-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2.5 rounded-lg border border-gray-100 text-gray-500 hover:text-brand-dark hover:bg-gray-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-brand-premium text-white hover:bg-brand-premium/90 hover:scale-105 transition-all font-semibold shadow-md cursor-pointer"
                >
                  {formMode === "create" ? "Launch Blueprint" : "Save Changes"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
