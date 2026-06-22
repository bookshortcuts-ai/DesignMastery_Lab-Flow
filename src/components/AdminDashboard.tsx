import React, { useState } from "react";
import { useAppState } from "../stateContext";
import { UserRole, ProjectStatus, ProjectPriority } from "../types";
import { Shield, LayoutGrid, CheckSquare, MessageSquare, AlertCircle, Trash2, Clock, CheckCircle2, RefreshCw, Sparkles, UserCheck } from "lucide-react";

export const AdminDashboard: React.FC = () => {
  const { 
    currentUser, 
    projects, 
    supportTickets, 
    updateSupportTicketStatus, 
    deleteSupportTicket, 
    users, 
    auditLogs 
  } = useAppState();

  const [activeTab, setActiveTab] = useState<"tickets" | "projects" | "users" | "logs">("tickets");
  
  // Security guard for access restriction
  if (!currentUser || (currentUser.role !== UserRole.SUPER_ADMIN && currentUser.role !== UserRole.ADMIN)) {
    return (
      <div className="p-10 text-center bg-white border border-red-100 rounded-2xl max-w-xl mx-auto shadow-xl animate-fade-in" id="security-violation-card">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-red-100 shadow-inner">
          <Shield className="w-8 h-8" />
        </div>
        <h3 className="font-display font-extrabold text-gray-800 text-xl tracking-tight uppercase">
          SECURE ACCESS MANIFEST DENIED
        </h3>
        <p className="text-xs text-gray-400 font-mono mt-1 uppercase tracking-wider">
          Error Core: 403_ACCESS_RESTRICTED
        </p>
        <p className="text-xs text-gray-500 mt-4 leading-relaxed max-w-md mx-auto">
          The requested console dashboard requires administrative clearance levels (**Admin** or **Super Admin** privilege keys). Please authenticate using the designated Jatin Yogi credentials.
        </p>
      </div>
    );
  }

  // Aggregate Key Performance Indicators (KPIs)
  const totalProjectsCount = projects.length;
  const activeProjectsCount = projects.filter(
    (p) => p.status !== ProjectStatus.COMPLETED && p.status !== ProjectStatus.CANCELLED
  ).length;
  
  const totalTicketsCount = supportTickets.length;
  const pendingTicketsCount = supportTickets.filter((t) => t.status === "Pending").length;
  const inProgressTicketsCount = supportTickets.filter((t) => t.status === "In Progress").length;

  const averagePerformanceScore = users.length > 0
    ? Math.round(users.reduce((acc, u) => acc + (u.performanceScore || 0), 0) / users.length)
    : 0;

  // Render priority badges styling helper
  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case "Urgent":
        return "bg-red-50 text-red-700 border-red-200";
      case "High":
        return "bg-orange-50 text-orange-700 border-orange-200";
      case "Medium":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  // Render status badges styling helper
  const getTicketStatusStyle = (status: string) => {
    switch (status) {
      case "Resolved":
        return {
          bg: "bg-emerald-50 text-emerald-800 border-emerald-100",
          dot: "bg-emerald-500",
          icon: CheckCircle2
        };
      case "In Progress":
        return {
          bg: "bg-amber-50 text-amber-800 border-amber-100",
          dot: "bg-amber-500",
          icon: Clock
        };
      default:
        return {
          bg: "bg-blue-50 text-blue-800 border-blue-100",
          dot: "bg-blue-500",
          icon: AlertCircle
        };
    }
  };

  return (
    <div className="space-y-6" id="admin-dashboard-container">
      {/* KPI Display Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="kpi-grid">
        
        {/* KPI Panel 1: Digital Projects Board */}
        <div className="bg-white border border-pink-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">
                Project Tracking
              </p>
              <h3 className="text-2xl font-black text-gray-800 mt-2">
                {activeProjectsCount} <span className="text-xs text-gray-400 font-normal">/ {totalProjectsCount}</span>
              </h3>
            </div>
            <div className="p-3 bg-pink-50 rounded-xl border border-pink-100 text-brand-premium">
              <LayoutGrid className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-2">
            <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              CORE METRIC
            </span>
            <span className="text-[10px] text-gray-400">Total active in-flight sprints</span>
          </div>
        </div>

        {/* KPI Panel 2: Pending Support Tickets */}
        <div className="bg-white border border-pink-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">
                Pending Support
              </p>
              <h3 className="text-2xl font-black text-red-600 mt-2">
                {pendingTicketsCount} <span className="text-xs text-gray-400 font-normal">/ {totalTicketsCount} total</span>
              </h3>
            </div>
            <div className="p-3 bg-red-50 rounded-xl border border-red-100 text-red-600">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-2">
            <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
              REQUIRES DEED
            </span>
            <span className="text-[10px] text-gray-400">{inProgressTicketsCount} in active resolution</span>
          </div>
        </div>

        {/* KPI Panel 3: Lab Collective Efficiency */}
        <div className="bg-white border border-pink-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">
                Collective Rating
              </p>
              <h3 className="text-2xl font-black text-gray-800 mt-2">
                {averagePerformanceScore}%
              </h3>
            </div>
            <div className="p-3 bg-[#F8D7E8]/40 rounded-xl border border-pink-100 text-[#E75480]">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-2">
            <span className="text-[10px] font-semibold text-brand-premium bg-pink-50 px-2 py-0.5 rounded-full">
              MEDIAN
            </span>
            <span className="text-[10px] text-gray-400">Total lab performance score</span>
          </div>
        </div>

        {/* KPI Panel 4: Active Registered Node Members */}
        <div className="bg-white border border-pink-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">
                Active Staff
              </p>
              <h3 className="text-2xl font-black text-gray-800 mt-2">
                {users.length} <span className="text-xs text-gray-400 font-normal">IDs</span>
              </h3>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 text-blue-600">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-2">
            <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
              ONLINE
            </span>
            <span className="text-[10px] text-gray-400">Total operators on duty</span>
          </div>
        </div>

      </div>

      {/* Detail Layout Grid Section */}
      <div className="bg-white border border-pink-100 rounded-2xl overflow-hidden shadow-sm" id="admin-detail-layout">
        
        {/* Navigation Selector Bar */}
        <div className="flex items-center justify-between border-b border-pink-50 bg-pink-50/10 px-6 py-4">
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab("tickets")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "tickets"
                  ? "bg-brand-premium text-white shadow-md shadow-brand-premium/15"
                  : "text-gray-500 hover:text-brand-premium hover:bg-pink-50/40"
              }`}
            >
              Support tickets ({supportTickets.length})
            </button>
            <button
              onClick={() => setActiveTab("projects")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "projects"
                  ? "bg-brand-premium text-white shadow-md shadow-brand-premium/15"
                  : "text-gray-500 hover:text-brand-premium hover:bg-pink-50/40"
              }`}
            >
              Project statuses ({projects.length})
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "users"
                  ? "bg-brand-premium text-white shadow-md shadow-brand-premium/15"
                  : "text-gray-500 hover:text-brand-premium hover:bg-pink-50/40"
              }`}
            >
              Role manager ({users.length})
            </button>
            <button
              onClick={() => setActiveTab("logs")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "logs"
                  ? "bg-brand-premium text-white shadow-md shadow-brand-premium/15"
                  : "text-gray-500 hover:text-brand-premium hover:bg-pink-50/40"
              }`}
            >
              Log audits ({auditLogs.length})
            </button>
          </div>
          <span className="text-[9px] font-mono font-bold text-[#E75480] bg-pink-50 border border-pink-100 rounded-full px-2.5 py-1 uppercase">
            CLEARANCE: {currentUser.role}
          </span>
        </div>

        {/* Rendering Inner Panels */}
        <div className="p-6">
          
          {/* Support Tickets Inner Tab */}
          {activeTab === "tickets" && (
            <div className="space-y-4 animate-fade-in" id="tickets-management-pane">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="text-sm font-extrabold text-gray-800">DML Workspace Support Queue</h4>
                  <p className="text-[11px] text-gray-400 mt-0.5">Toggle states to coordinate action with designer request blocks.</p>
                </div>
              </div>
              
              {supportTickets.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <CheckCircle2 className="w-12 h-12 text-green-300 mx-auto mb-3" />
                  <p className="text-xs font-semibold">Inboxes are clear. No pending tickets discovered.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse" id="admin-tickets-table">
                    <thead>
                      <tr className="border-b border-pink-50 text-[10px] font-bold text-gray-400 font-mono uppercase tracking-wider bg-pink-50/10">
                        <th className="py-3 px-4">Ticket details</th>
                        <th className="py-3 px-4">Submitted by</th>
                        <th className="py-3 px-4">Priority</th>
                        <th className="py-3 px-4">Status & Action</th>
                        <th className="py-3 px-4 text-right">Delete</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-pink-50/50">
                      {supportTickets.map((ticket) => {
                        const statusDetails = getTicketStatusStyle(ticket.status);
                        const StatusIcon = statusDetails.icon;
                        return (
                          <tr key={ticket.id} className="hover:bg-pink-50/10 transition-all text-xs" id={`ticket-row-${ticket.id}`}>
                            <td className="py-4 px-4 max-w-sm">
                              <p className="font-bold text-gray-800 break-words">{ticket.title}</p>
                              <p className="text-[11px] text-gray-500 mt-1 break-words">{ticket.description}</p>
                              <p className="text-[9px] font-mono text-gray-400 mt-2">
                                ID CODE: {ticket.id} • Submitted on {new Date(ticket.date).toLocaleString()}
                              </p>
                            </td>
                            <td className="py-4 px-4 whitespace-nowrap">
                              <p className="font-semibold text-gray-700">{ticket.submittedBy}</p>
                              <p className="text-[10px] text-gray-400 font-mono font-bold mt-0.5">ID: {ticket.userId}</p>
                            </td>
                            <td className="py-4 px-4 whitespace-nowrap">
                              <span className={`px-2.5 py-1 text-[10px] font-bold border rounded-full ${getPriorityStyle(ticket.priority)}`}>
                                {ticket.priority}
                              </span>
                            </td>
                            <td className="py-4 px-4 whitespace-nowrap">
                              <div className="flex items-center space-x-3">
                                {/* Current Status Indicator Badge */}
                                <span className={`flex items-center space-x-1.5 px-2.5 py-1 border text-[10px] font-bold rounded-lg ${statusDetails.bg}`}>
                                  <StatusIcon className="w-3.5 h-3.5" />
                                  <span>{ticket.status}</span>
                                </span>
                                
                                {/* Status Toggle Dropdown Actions */}
                                <select 
                                  value={ticket.status} 
                                  onChange={(e) => updateSupportTicketStatus(ticket.id, e.target.value as any)}
                                  className="p-1 px-1.5 text-[11px] font-bold bg-white border border-pink-100 rounded-lg text-gray-600 focus:ring-1 focus:ring-brand-premium focus:outline-none cursor-pointer"
                                >
                                  <option value="Pending">Set Pending</option>
                                  <option value="In Progress">Set In Progress</option>
                                  <option value="Resolved">Set Resolved</option>
                                </select>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-right whitespace-nowrap">
                              <button
                                onClick={() => deleteSupportTicket(ticket.id)}
                                className="p-1.5 hover:p-1.5 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-lg transition-all cursor-pointer"
                                title="Remove Support Ticket records"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Project Statuses Tab Layout */}
          {activeTab === "projects" && (
            <div className="space-y-4 animate-fade-in" id="project-statistics-pane">
              <div>
                <h4 className="text-sm font-extrabold text-gray-800">Active Board Project Aggregates</h4>
                <p className="text-[11px] text-gray-400 mt-0.5">Real-time mapping of high-fidelity team operations.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-4">
                  <h5 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-wider">Status Distribution</h5>
                  <div className="space-y-3.5 bg-pink-50/10 p-5 rounded-2xl border border-pink-100/40">
                    {Object.values(ProjectStatus).map((status) => {
                      const count = projects.filter((p) => p.status === status).length;
                      const pct = projects.length > 0 ? Math.round((count / projects.length) * 100) : 0;
                      return (
                        <div key={status} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-semibold text-gray-700">{status}</span>
                            <span className="font-mono font-bold text-brand-premium">{count} ({pct}%)</span>
                          </div>
                          <div className="w-full bg-pink-100/30 h-2 rounded-full overflow-hidden">
                            <div className="bg-brand-premium h-full transition-all duration-300" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  <h5 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-wider">Priority Distribution</h5>
                  <div className="space-y-3.5 bg-pink-50/10 p-5 rounded-2xl border border-pink-100/40">
                    {Object.values(ProjectPriority).map((priority) => {
                      const count = projects.filter((p) => p.priority === priority).length;
                      const pct = projects.length > 0 ? Math.round((count / projects.length) * 100) : 0;
                      return (
                        <div key={priority} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-semibold text-gray-700">{priority} Priority</span>
                            <span className="font-mono font-bold text-gray-800">{count} sprints</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div className="bg-slate-700 h-full transition-all duration-300" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* User Role Inspector */}
          {activeTab === "users" && (
            <div className="space-y-4 animate-fade-in" id="team-moderation-pane">
              <div>
                <h4 className="text-sm font-extrabold text-gray-800">Clearance & Productivity Controls</h4>
                <p className="text-[11px] text-gray-400 mt-0.5">Review registered staff ID codes, clearance levels, performance scores and portfolios.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-pink-50 text-[10px] font-bold text-gray-400 font-mono uppercase tracking-wider bg-pink-50/10">
                      <th className="py-3 px-4">Operator Member</th>
                      <th className="py-3 px-4">Workspace Role</th>
                      <th className="py-3 px-4">Performance Indicator</th>
                      <th className="py-3 px-4">Operations Level</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-pink-50/50">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-pink-50/10 transition-all text-xs">
                        <td className="py-3.5 px-4 flex items-center space-x-3">
                          <img 
                            src={u.avatar} 
                            alt={u.name} 
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-xl object-cover border border-[#E75480]/20 p-0.5 shadow-sm"
                          />
                          <div>
                            <p className="font-bold text-gray-800">{u.name}</p>
                            <p className="text-[10px] text-gray-400 font-mono">{u.email}</p>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className={`px-2.5 py-0.5 text-[9px] font-mono font-bold rounded-md uppercase border ${
                            u.role === UserRole.SUPER_ADMIN 
                              ? "bg-amber-100 text-amber-800 border-amber-200"
                              : u.role === UserRole.ADMIN
                              ? "bg-blue-100 text-blue-800 border-blue-200"
                              : "bg-pink-50 text-brand-premium border-pink-100"
                          }`}>
                            {u.role.replace("_", " ")}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center space-x-2">
                            <span className="font-mono font-bold text-gray-800">{u.performanceScore}%</span>
                            <div className="w-24 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-emerald-500 h-full" style={{ width: `${u.performanceScore}%` }} />
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center space-x-2">
                            <span className="font-mono font-bold text-gray-800">{u.activityLevel}%</span>
                            <div className="w-24 bg-slate-100 h-1.5 rounded-full">
                              <div className="bg-brand-premium h-full" style={{ width: `${u.activityLevel}%` }} />
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${u.isActive ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>
                            {u.isActive ? "Active on duty" : "Suspended"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Secure Audit Logs */}
          {activeTab === "logs" && (
            <div className="space-y-4 animate-fade-in" id="audit-logs-pane">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-extrabold text-gray-800">Secure Cryptographic Audit Record</h4>
                  <p className="text-[11px] text-gray-400 mt-0.5">Chronological system events log for compliance auditing.</p>
                </div>
              </div>

              <div className="space-y-2 bg-[#1c191a] text-[#F8D7E8] font-mono text-[10px] p-5 rounded-2xl max-h-[350px] overflow-y-auto shadow-inner border border-stone-800 leading-relaxed">
                {auditLogs.map((log) => (
                  <div key={log.id} className="py-1.5 border-b border-stone-800/60 last:border-0 hover:bg-white/5 transition-all flex justify-between items-start space-x-4">
                    <div>
                      <span className="text-brand-premium font-bold">[ {new Date(log.timestamp).toLocaleTimeString()} ]</span>{" "}
                      <span className="text-amber-300 font-bold">{log.userName}</span>{" "}
                      <span className="text-stone-300">({log.userId}):</span>{" "}
                      <span className="text-white font-semibold">{log.action}</span>
                    </div>
                    <span className="text-stone-500 hover:text-stone-300 select-none uppercase tracking-tight text-[9px] font-mono">
                      {log.id}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
