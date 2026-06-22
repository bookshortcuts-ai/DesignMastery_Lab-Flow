import React, { useState } from "react";
import { useAppState } from "../stateContext";
import { UserRole, NotificationType, NotificationDelivery } from "../types";
import { Bell, ShieldAlert, Check, Trash2, Plus, Zap, AlertCircle, X, CheckCheck } from "lucide-react";

export const NotificationsTab: React.FC = () => {
  const { 
    currentUser, 
    notifications, 
    createNotification, 
    deleteNotification, 
    markNotificationAsRead 
  } = useAppState();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>("All");

  // Form states
  const [notifTitle, setNotifTitle] = useState("");
  const [notifMessage, setNotifMessage] = useState("");
  const [notifType, setNotifType] = useState<NotificationType>(NotificationType.GENERAL);
  const [notifDelivery, setNotifDelivery] = useState<NotificationDelivery[]>([NotificationDelivery.IN_APP]);

  const isManagement = currentUser?.role === UserRole.SUPER_ADMIN || currentUser?.role === UserRole.ADMIN;

  const handleCreateNotif = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle.trim() || !notifMessage.trim()) return;

    createNotification({
      title: notifTitle.trim(),
      message: notifMessage.trim(),
      type: notifType,
      delivery: notifDelivery,
      senderName: currentUser?.name || "System Broadcast"
    });

    setIsFormOpen(false);
    setNotifTitle("");
    setNotifMessage("");
    setNotifType(NotificationType.GENERAL);
    setNotifDelivery([NotificationDelivery.IN_APP]);
  };

  const handleTypeSelectAll = () => {
    markNotificationAsRead("ALL_TRIGGER");
    // Simple batch clear
    notifications.forEach(n => markNotificationAsRead(n.id));
  };

  const toggleDeliveryMode = (d: NotificationDelivery) => {
    setNotifDelivery(prev => 
      prev.includes(d) ? prev.filter(item => item !== d) : [...prev, d]
    );
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Unread") return !n.isRead;
    return n.type === activeFilter;
  });

  return (
    <div className="space-y-6">
      
      {/* Title banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-extrabold text-[#222222]">
            Alerts Dispatch Management
          </h2>
          <p className="text-xs text-gray-400">Trigger, monitor and clear real-time system notices across workspace devices.</p>
        </div>

        <div className="flex items-center space-x-2">
          <button 
            onClick={handleTypeSelectAll}
            className="flex items-center space-x-1 px-3.5 py-2 rounded-xl text-xs font-bold text-gray-500 hover:text-brand-premium hover:bg-pink-50 border border-gray-100 cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark All Read</span>
          </button>

          {isManagement && (
            <button 
              onClick={() => setIsFormOpen(true)}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-brand-premium text-white hover:bg-brand-premium/90 shadow transition-all font-semibold text-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Broadcast Alert</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex overflow-x-auto gap-1 pb-1 scrollbar-none">
        {["All", "Unread", "General", "Urgent", "Project Update", "Announcement", "System"].map((f) => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
              activeFilter === f 
                ? "bg-brand-premium text-white" 
                : "bg-white text-gray-500 hover:text-brand-premium border border-gray-50"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* List of active signals */}
      <div className="space-y-3 max-w-4xl">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((notif) => (
            <div 
              key={notif.id} 
              className={`p-4 rounded-xl border bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-200 ${
                notif.isRead ? "opacity-75 border-gray-100" : "border-pink-100/50"
              }`}
              style={!notif.isRead ? { borderLeft: `3px solid #E75480` } : {}}
            >
              
              <div className="flex items-start space-x-3.5">
                <div className={`p-2.5 rounded-lg mt-0.5 ${
                  notif.type === "Urgent" ? "bg-red-50 text-red-600 border border-red-200" :
                  notif.type === "System" ? "bg-purple-50 text-purple-600" :
                  notif.type === "Project Update" ? "bg-blue-50 text-blue-600" :
                  "bg-pink-50 text-brand-premium"
                }`}>
                  <Bell className="w-4 h-4 animate-swing" />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    <h3 className="text-xs font-bold text-gray-800 leading-snug">{notif.title}</h3>
                    <span className="text-[8px] font-mono font-bold uppercase py-0.5 px-1.5 rounded bg-gray-50 text-gray-400">
                      {notif.type}
                    </span>
                    {!notif.isRead && (
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-premium animate-pulse" />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed max-w-xl">{notif.message}</p>
                  
                  {/* Transport modes */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                    <span className="text-[9px] text-gray-400 font-mono">Channel:</span>
                    {notif.delivery.map((del, i) => (
                      <span key={i} className="text-[8px] font-mono px-1.5 py-0.5 bg-gray-50 text-gray-500 rounded border border-gray-100">
                        {del}
                      </span>
                    ))}
                    <span className="text-[9px] text-gray-400 font-mono pl-3">From: {notif.senderName}</span>
                  </div>
                </div>
              </div>

              {/* Actions side */}
              <div className="flex items-center space-x-2 self-end sm:self-center">
                <span className="text-[10px] text-gray-400 font-mono whitespace-nowrap">
                  {new Date(notif.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                
                {!notif.isRead ? (
                  <button
                    onClick={() => markNotificationAsRead(notif.id)}
                    className="p-1 px-2.5 rounded-lg bg-pink-50 text-brand-premium hover:bg-brand-premium hover:text-white transition-all text-[10px] font-bold flex items-center space-x-1 cursor-pointer border border-pink-100"
                  >
                    <Check className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                ) : (
                  <span className="p-1 px-2 text-[10px] text-gray-400 font-medium">Cleared</span>
                )}

                {isManagement && (
                  <button
                    onClick={() => deleteNotification(notif.id)}
                    className="p-1.5 rounded bg-red-50 text-red-600 hover:bg-red-100 transition-colors cursor-pointer"
                    title="Purge alert signal"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-100 max-w-md mx-auto">
            <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-gray-500 font-display">Log remains cleared</p>
            <p className="text-xs text-gray-400">Zero active signals matched the current query segment.</p>
          </div>
        )}
      </div>

      {/* CREATE ALERT MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 space-y-4 border border-pink-100">
            
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-display font-extrabold text-[#222222] text-sm flex items-center space-x-2">
                <Bell className="w-4 h-4 text-brand-premium animate-bounce" />
                <span>Trigger System Broadcaster</span>
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="text-gray-400 text-xs">X</button>
            </div>

            <form onSubmit={handleCreateNotif} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="font-bold text-gray-700">ALERT HEADER *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Critical UX Guideline Changed"
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">ALERT BODY MESSAGE *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Write a highly direct call-to-action message to display raw screens of active designers..."
                  value={notifMessage}
                  onChange={(e) => setNotifMessage(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">ALERT CLASSIFICATION *</label>
                <select
                  value={notifType}
                  onChange={(e) => setNotifType(e.target.value as NotificationType)}
                  className="w-full p-2.5 bg-[#FAF9FA] border border-pink-100 text-xs text-gray-700"
                >
                  {Object.values(NotificationType).map(t => (
                    <option key={t} value={t}>{t} Alert</option>
                  ))}
                </select>
              </div>

              {/* Delivery list */}
              <div className="space-y-1.5">
                <label className="font-bold text-gray-700">TRANSPORT DISPATCH MODES</label>
                <div className="flex flex-wrap gap-2">
                  {Object.values(NotificationDelivery).map(d => {
                    const isSelected = notifDelivery.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleDeliveryMode(d)}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-md border cursor-pointer select-none transition-all ${
                          isSelected 
                            ? "bg-brand-premium text-[#FFFFFF] border-brand-premium shadow-inner" 
                            : "bg-white text-gray-500 border-gray-100 hover:bg-gray-50"
                        }`}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 bg-gray-50 rounded-lg font-semibold text-gray-500"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-brand-premium text-white font-semibold font-display shadow-md hover:bg-brand-premium/90"
                >
                  Dispatch notice
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
