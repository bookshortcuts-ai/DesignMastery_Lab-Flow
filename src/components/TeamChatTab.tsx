import React, { useState, useEffect, useRef } from "react";
import { useAppState } from "../stateContext";
import { UserRole, ChatMessage, User } from "../types";
import { 
  Send, Search, Smile, Paperclip, MessageSquare, Megaphone, 
  User as UserIcon, Check, Plus, Trash2, Shield, Heart, Flame, ThumbsUp, Sparkles, X 
} from "lucide-react";

export const TeamChatTab: React.FC = () => {
  const { 
    currentUser, 
    chatMessages, 
    users, 
    sendChatMessage, 
    addChatReaction 
  } = useAppState();

  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  const [activeChannelId, setActiveChannelId] = useState<string>("ALL"); // "ALL" represents general broadcast room
  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Custom mock attachments
  const [showAttachmentCreator, setShowAttachmentCreator] = useState(false);
  const [attachName, setAttachName] = useState("");
  const [attachSize, setAttachSize] = useState("");

  useEffect(() => {
    // Scroll chats on focus
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, activeChannelId]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !attachName.trim()) return;

    const attachment = attachName.trim()
      ? { name: attachName.trim(), size: attachSize.trim() || "12.4 MB", type: attachName.split(".").pop()?.toUpperCase() || "ZIP" }
      : undefined;

    sendChatMessage(activeChannelId, inputText.trim(), attachment);

    setInputText("");
    setAttachName("");
    setAttachSize("");
    setShowAttachmentCreator(false);
  };

  const handleQuickReaction = (msgId: string, emoji: string) => {
    addChatReaction(msgId, emoji);
  };

  // Filter messages based on active conversation
  const filteredMessages = chatMessages.filter(msg => {
    const matchesSearch = searchQuery.trim() === "" || msg.text.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (activeChannelId === "ALL") {
      return msg.recipientId === "ALL";
    } else {
      // Direct message: sender must be activeChannelId and receiver currentUser, OR vice-versa
      return (msg.senderId === activeChannelId && msg.recipientId === currentUser?.id) ||
             (msg.senderId === currentUser?.id && msg.recipientId === activeChannelId);
    }
  });

  const getRecipientProfile = () => {
    if (activeChannelId === "ALL") return null;
    return users.find(u => u.id === activeChannelId);
  };

  const activeChannelProfile = getRecipientProfile();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-[#F8D7E8]/40 shadow-sm rounded-3xl overflow-hidden h-[620px] items-stretch">
      
      {/* LEFT CHAT DIRECTORY CHANNELS (4cols) */}
      <div className="lg:col-span-4 border-r border-[#F8D7E8]/20 flex flex-col justify-between h-full bg-[#FAF9FA]/45">
        
        {/* Topic search */}
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-extrabold text-[#222222] text-sm flex items-center space-x-2">
              <MessageSquare className="w-4 h-4 text-brand-premium" />
              <span>Channels Directory</span>
            </h3>
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Search chat histories & keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-2 bg-white rounded-xl border border-pink-100/50 focus:outline-[#E75480] focus:outline-none"
            />
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
          </div>
        </div>

        {/* Directory Listings */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          <p className="text-[9px] font-mono text-gray-400 uppercase tracking-widest pl-3.5 mb-1.5 pt-2">Operational Broadcasts</p>
          
          <button
            onClick={() => setActiveChannelId("ALL")}
            className={`w-full text-left p-3 rounded-xl flex items-center space-x-3 transition-colors cursor-pointer ${
              activeChannelId === "ALL" 
                ? "bg-brand-premium text-[#FFFFFF] shadow-sm" 
                : "text-gray-600 hover:bg-pink-50/20 hover:text-brand-premium"
            }`}
          >
            <div className={`p-2 rounded-lg ${activeChannelId === "ALL" ? "bg-white/20" : "bg-brand-premium/10 text-brand-premium"}`}>
              <Megaphone className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold leading-none">General Broadcast</p>
              <span className={`text-[9px] ${activeChannelId === "ALL" ? "text-pink-100" : "text-gray-400"} font-mono`}>
                Official workspace notes
              </span>
            </div>
          </button>

          <p className="text-[9px] font-mono text-gray-400 uppercase tracking-widest pl-3.5 mb-1.5 pt-4">Direct Teammate Inbox</p>
          {users.filter(u => u.id !== currentUser?.id).map((usr) => {
            const isSelected = activeChannelId === usr.id;
            // Get unread mock messages count (mocking DML002 or others)
            const count = usr.id === "DML002" ? 1 : 0;
            return (
              <button
                key={usr.id}
                onClick={() => setActiveChannelId(usr.id)}
                className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                  isSelected 
                    ? "bg-brand-premium/15 border border-brand-premium/25" 
                    : "hover:bg-pink-50/10"
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="relative">
                    <img 
                      referrerPolicy="no-referrer"
                      src={usr.avatar} 
                      alt={usr.name} 
                      className="w-8.5 h-8.5 rounded-xl object-cover" 
                    />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 absolute -bottom-0.5 -right-0.5 border-2 border-white" />
                  </div>
                  <div className="min-w-0">
                    <p className={`text-xs font-bold leading-none truncate ${isSelected ? "text-brand-premium" : "text-gray-700"}`}>
                      {usr.name}
                    </p>
                    <span className="text-[9px] text-gray-400 font-mono tracking-tight leading-none">
                      {usr.role.replace("_", " ")}
                    </span>
                  </div>
                </div>

                {count > 0 && !isSelected && (
                  <span className="text-[9px] font-bold bg-brand-premium text-white px-1.5 py-0.5 rounded-full">
                    {count}
                  </span>
                )}
              </button>
            );
          })}

        </div>

      </div>

      {/* RIGHT MESSAGES CONSOLE (8cols) */}
      <div className="lg:col-span-8 flex flex-col justify-between h-full bg-white relative">
        
        {/* Chat top details box */}
        <div className="p-4 border-b border-[#F8D7E8]/20 flex items-center justify-between">
          <div className="flex items-center space-x-3.5 min-w-0">
            {activeChannelId === "ALL" ? (
              <>
                <div className="p-2.5 rounded-xl bg-brand-premium/15 text-brand-premium shadow-sm">
                  <Megaphone className="w-4.5 h-4.5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-display font-extrabold text-[#222222]">
                    DesignMastery broadcast bulletin channel
                  </h3>
                  <p className="text-[9.5px] text-gray-400 font-mono">Synced workspace members listen in</p>
                </div>
              </>
            ) : (
              activeChannelProfile && (
                <>
                  <div className="relative">
                    <img 
                      referrerPolicy="no-referrer"
                      src={activeChannelProfile.avatar} 
                      alt="" 
                      className="w-10 h-10 rounded-xl object-cover" 
                    />
                    <span className="w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full absolute -bottom-0.5 -right-0.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-display font-extrabold text-[#222222] truncate">
                      {activeChannelProfile.name}
                    </h3>
                    <p className="text-[10px] text-brand-premium font-mono font-semibold">
                      {activeChannelProfile.id} – {activeChannelProfile.role.replace("_", " ")}
                    </p>
                  </div>
                </>
              )
            )}
          </div>
        </div>

        {/* Messages Scrolling Board */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-radial-gradient from-pink-50/5 via-white">
          
          {filteredMessages.length > 0 ? (
            filteredMessages.map((msg) => {
              const isMine = msg.senderId === currentUser?.id;
              return (
                <div 
                  key={msg.id} 
                  className={`flex items-start space-x-3.5 max-w-[85%] ${isMine ? "ml-auto flex-row-reverse space-x-reverse" : ""}`}
                >
                  
                  {/* Sender Avatar */}
                  <img 
                    referrerPolicy="no-referrer"
                    src={msg.senderAvatar} 
                    alt="" 
                    className="w-8 h-8 rounded-lg object-cover shadow-sm mt-0.5" 
                  />

                  {/* Message body details */}
                  <div className="space-y-1">
                    <div className={`flex items-center space-x-2 text-[10px] ${isMine ? "justify-end" : ""}`}>
                      <span className="font-bold text-gray-700 leading-none">{msg.senderName}</span>
                      <span className="text-[9px] font-mono font-semibold px-1 py-0.2 rounded bg-pink-50 text-brand-premium text-[8px] leading-none uppercase">
                        {msg.senderId}
                      </span>
                    </div>

                    {/* Actual dialogue container */}
                    <div 
                      className={`p-3 rounded-2xl text-xs leading-relaxed relative ${
                        isMine 
                          ? "bg-[#222222] text-white rounded-tr-none" 
                          : "bg-[#FAF9FA] text-gray-700 rounded-tl-none border border-pink-100/10"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.text}</p>

                      {/* Display attachment if configured */}
                      {msg.attachment && (
                        <div className={`mt-2.5 p-2.5 rounded-lg border flex items-center justify-between text-left ${
                          isMine ? "bg-white/10 border-white/10" : "bg-white border-pink-50"
                        }`}>
                          <div className="min-w-0 pr-2">
                            <p className={`font-bold text-[10px] truncate ${isMine ? "text-white" : "text-gray-700"}`}>
                              {msg.attachment.name}
                            </p>
                            <span className="text-[9px] text-gray-400 font-mono">{msg.attachment.size} • {msg.attachment.type}</span>
                          </div>
                          <span className={`text-[9px] font-bold px-2 py-0.5 border rounded-md ${isMine ? "bg-white/20 border-white/25 text-white" : "bg-brand-premium/15 text-brand-premium border-brand-premium/20"}`}>
                            Secure
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Reactions block */}
                    <div className={`flex flex-wrap gap-1 items-center mt-1.5 ${isMine ? "justify-end" : ""}`}>
                      
                      {/* Active reaction buttons mapping */}
                      {msg.emojis && msg.emojis.map((em, idx) => {
                        const reactedByMe = em.users.includes(currentUser?.id || "");
                        return (
                          <button
                            key={idx}
                            onClick={() => handleQuickReaction(msg.id, em.emoji)}
                            className={`px-1.5 py-0.5 rounded-xl text-[10px] flex items-center space-x-1 border cursor-pointer select-none transition-all ${
                              reactedByMe 
                                ? "bg-brand-light border-brand-premium/30 text-brand-premium" 
                                : "bg-gray-50 border-gray-100 text-gray-500 hover:bg-gray-100"
                            }`}
                          >
                            <span>{em.emoji}</span>
                            <span className="font-mono font-semibold">{em.count}</span>
                          </button>
                        );
                      })}

                      {/* Floating reaction picker button dock */}
                      <div className="flex items-center space-x-1 opacity-0 hover:opacity-100 transition-opacity">
                        {["❤️", "🔥", "👍", "💡"].map(emoji => (
                          <button
                            key={emoji}
                            onClick={() => handleQuickReaction(msg.id, emoji)}
                            className="w-5 h-5 rounded-full hover:bg-pink-50 flex items-center justify-center text-xs cursor-pointer active:scale-125 duration-150 transition-transform"
                            title={`React with ${emoji}`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>

                    </div>

                  </div>

                </div>
              );
            })
          ) : (
            <div className="text-center py-20 bg-[#FAF9FA]/40 rounded-2xl border border-dashed border-gray-100 max-w-sm mx-auto my-12">
              <MessageSquare className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-gray-500 font-display">Dialogue index cleared</p>
              <p className="text-xs text-gray-400">Be the first to draft design queries or submit vector drafts.</p>
            </div>
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* Chat message dispatch form */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-[#F8D7E8]/20 bg-white relative">
          
          {/* Quick Mock attachments panel if toggled */}
          {showAttachmentCreator && (
            <div className="absolute bottom-16 left-4 right-4 bg-white p-3.5 rounded-xl shadow-2xl border border-pink-100 space-y-3.5 z-20">
              <div className="flex items-center justify-between pb-2 border-b border-gray-50">
                <p className="text-xs font-bold text-gray-700">Attach Creative Mock Document</p>
                <X className="w-4 h-4 text-gray-400 cursor-pointer" onClick={() => setShowAttachmentCreator(false)} />
              </div>
              <div className="flex space-x-2 text-xs">
                <input
                  type="text"
                  placeholder="Filename e.g. landing_page_wireframe.psd"
                  value={attachName}
                  onChange={(e) => setAttachName(e.target.value)}
                  className="flex-1 p-2 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs"
                />
                <input
                  type="text"
                  placeholder="Size e.g. 18.2 MB"
                  value={attachSize}
                  onChange={(e) => setAttachSize(e.target.value)}
                  className="w-24 p-2 bg-[#FAF9FA] border border-pink-100 rounded-lg text-xs"
                />
              </div>
            </div>
          )}

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setShowAttachmentCreator(prev => !prev)}
              className={`p-2.5 rounded-xl border transition-all text-gray-400 hover:text-[#222222] hover:bg-gray-50 cursor-pointer ${showAttachmentCreator ? "bg-pink-100 text-[#222222] border-[#222222]" : "border-pink-100"}`}
              title="Attach File Mock"
            >
              <Paperclip className="w-4.5 h-4.5" />
            </button>

            <input
              type="text"
              placeholder={activeChannelId === "ALL" ? "Broadcast design feedback or ask Sarah for assistance..." : "Type secure direct statement..."}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 text-xs p-3 bg-[#FAF9FA] rounded-xl border border-pink-100 focus:outline-[#E75480] focus:ring-0"
            />

            <button
              type="submit"
              className="p-3 rounded-xl bg-[#222222] text-[#FFFFFF] hover:bg-brand-premium shadow transition-all duration-150 cursor-pointer flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>

      </div>

    </div>
  );
};
