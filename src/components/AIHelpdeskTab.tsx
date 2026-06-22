import React, { useState, useRef, useEffect } from "react";
import { useAppState } from "../stateContext";
import { Send, Sparkles, RefreshCw, Key, ShieldPlus, Bookmark, ArrowRight, UserPlus, HelpCircle } from "lucide-react";

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

export const AIHelpdeskTab: React.FC = () => {
  const { currentUser } = useAppState();
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    return [
      {
        role: "model",
        text: `✨ **Welcome to DML Flow Copilot!**

I am your secure, intelligent AI representative. I'm here to answer any questions about the DesignMastery_Lab Workspace.

**Quick Reference - Accessible System Credentials:**
* 👑 **Super Admin**: \`superadmin\` (Password: \`DML@Toli@2008\`)
* 🎨 **Elite Admin**: \`admin\` (Password: \`DML@2008#2026\`)
* 💻 **Alex Mercer (Member)**: \`DML003\` (Password: \`DML@Alex2026#\`) - *Forces password reset experience*
* 💻 **Chloe Chen (Member)**: \`DML004\` (Password: \`DML@Chloe2026#\`)

Feel free to ask me anything about:
1. **The Workspace Tabs** (Admin Console, Projects Board, Resources, chat).
2. **Support System** (How to submit a ticket).
3. **Inactivity logout policies** and authorization rules.`
      }
    ];
  });

  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll chats down gracefully
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (customPrompt?: string) => {
    const promptToSend = (customPrompt || inputVal).trim();
    if (!promptToSend) return;

    if (!customPrompt) {
      setInputVal("");
    }

    const newUserMessage: ChatMessage = { role: "user", text: promptToSend };
    setMessages((prev) => [...prev, newUserMessage]);
    setLoading(true);

    try {
      // Gather conversation history without the initial greeting to keep context clean
      const chatHistory = messages.slice(1).map((m) => ({
        role: m.role,
        text: m.text
      }));

      const res = await fetch("/api/ai/help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: promptToSend, chatHistory })
      });

      const data = await res.json();
      
      if (res.ok && data.text) {
        setMessages((prev) => [...prev, { role: "model", text: data.text }]);
      } else {
        throw new Error(data.error || "Failed payload reply");
      }
    } catch (err: any) {
      console.error("AI Assistant error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: `⚠️ **API Connection Error**: I was unable to connect to the backend secure routes to query Gemini. 

* **Simulation Answer**: You can navigate and inspect role privileges using:
  - **Super Admin Credentials**: ID \`superadmin\` / Password \`DML@Toli@2008\`
  - **Admin Credentials**: ID \`admin\` / Password \`DML@2008#2026\`
  - **Member ID**: \`DML003\` / Password \`DML@Alex2026#\``
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Quick prompt presets
  const helperChips = [
    { label: "🔑 Display Login IDs", prompt: "Give me the usernames and passwords for superadmin, admin, and member roles." },
    { label: "🔒 Inactivity Timeout rule", prompt: "Explain the inactivity timeout features and session lock of DM Flow." },
    { label: "🛠️ How do Support Tickets work?", prompt: "How can members submit support tickets and how do admins manage them?" },
    { label: "🏆 Badges and Wix Portfolios", prompt: "Explain how badges are earned and of custom Wix portfolio embeddings." }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="ai-helpdesk-view">
      
      {/* Help Panel Tips - Left column (1/4 space) */}
      <div className="lg:col-span-1 space-y-4" id="ai-help-docs-panel">
        <div className="bg-white border border-pink-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center space-x-2 text-brand-premium mb-3">
            <ShieldPlus className="w-5 h-5" />
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider">Access Guidelines</h4>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">
            The workspace supports specialized structural views for distinct role clearings.
          </p>
          
          <div className="space-y-3.5 mt-4 pt-4 border-t border-pink-50 text-[11px]" id="dml-roles-cheatsheet">
            <div>
              <p className="font-bold text-gray-800 flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                <span>Super Admin</span>
              </p>
              <p className="text-gray-500 mt-0.5 font-mono select-all">Username: superadmin</p>
              <p className="text-gray-500 font-mono select-all">Password: DML@Toli@2008</p>
            </div>
            
            <div>
              <p className="font-bold text-gray-800 flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                <span>Elite Admin</span>
              </p>
              <p className="text-gray-500 mt-0.5 font-mono select-all">Username: admin</p>
              <p className="text-gray-500 font-mono select-all">Password: DML@2008#2026</p>
            </div>

            <div>
              <p className="font-bold text-gray-800 flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span>
                <span>Member Sprints</span>
              </p>
              <p className="text-gray-500 mt-0.5 font-mono select-all">Username: DML003 or DML004</p>
              <p className="text-gray-500 font-mono select-all">Password: DML@Alex2026#</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-pink-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center space-x-2 text-[#E75480] mb-3">
            <Bookmark className="w-4 h-4" />
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider">Session Security</h4>
          </div>
          <p className="text-[11px] text-gray-500 leading-relaxed">
            DM Flow maintains deep session privacy. If you are away from the tab for more than **15 minutes**, you will be autolocked out.
          </p>
        </div>
      </div>

      {/* Main Chat Interface - Right column (3/4 space) */}
      <div className="lg:col-span-3 flex flex-col h-[600px] bg-white border border-pink-100 rounded-2xl overflow-hidden shadow-sm" id="ai-chat-interface">
        
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-pink-50 px-6 py-4 bg-pink-50/10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-brand-premium text-white rounded-xl flex items-center justify-center shadow-md shadow-brand-premium/15">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-gray-800">DM Flow AI Copilot</h3>
              <p className="text-[11px] text-green-500 flex items-center space-x-1 font-bold mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping"></span>
                <span>Gemini Core Active</span>
              </p>
            </div>
          </div>
          <button 
            onClick={() => setMessages([messages[0]])}
            className="p-2 border border-pink-100 hover:border-pink-200 text-gray-400 hover:text-brand-premium rounded-xl transition-all cursor-pointer"
            title="Clear Chat History"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Messages Pane */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-white" id="chat-messages-container">
          {messages.map((m, idx) => (
            <div 
              key={idx} 
              className={`flex items-start space-x-3 max-w-[80%] ${m.role === "user" ? "ml-auto flex-row-reverse space-x-reverse" : "mr-auto"}`}
            >
              {m.role === "model" ? (
                <div className="w-7 h-7 rounded-lg bg-pink-100 text-brand-premium flex items-center justify-center shrink-0 border border-pink-200">
                  <Sparkles className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 border border-slate-200 font-bold text-xs font-mono uppercase">
                  U
                </div>
              )}
              
              <div 
                className={`p-4 rounded-2xl text-xs leading-relaxed ${
                  m.role === "user" 
                    ? "bg-brand-premium text-white rounded-tr-none shadow-sm" 
                    : "bg-slate-50 border border-slate-100 text-gray-800 rounded-tl-none whitespace-pre-wrap font-sans"
                }`}
                style={m.role === "model" ? { fontFamily: "Inter, sans-serif" } : {}}
              >
                {/* Parse simple markdown styles basic formatting */}
                {m.text.split("\n").map((line, lIdx) => {
                  let formatted = line;
                  
                  // Check for bold matches
                  const boldRegex = /\*\*(.*?)\*\*/g;
                  formatted = formatted.replace(boldRegex, "<strong>$1</strong>");

                  // Check for code block backticks
                  const codeRegex = /`(.*?)`/g;
                  formatted = formatted.replace(codeRegex, "<code class='bg-pink-100/60 text-brand-premium font-mono font-bold px-1.5 py-0.5 rounded'>$1</code>");

                  return (
                    <p 
                      key={lIdx} 
                      className={`${line.trim().startsWith("*") || line.trim().startsWith("-") ? "pl-2 mb-1" : "mb-1.5 last:mb-0"}`} 
                      dangerouslySetInnerHTML={{ __html: formatted }}
                    />
                  );
                })}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-start space-x-3 max-w-[80%] mr-auto" id="chat-loading-dots">
              <div className="w-7 h-7 rounded-lg bg-pink-100 text-brand-premium flex items-center justify-center shrink-0 border border-pink-200">
                <Sparkles className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl rounded-tl-none flex items-center space-x-1.5 py-3">
                <span className="w-1.5 h-1.5 bg-[#E75480] rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-[#E75480] rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></span>
                <span className="w-1.5 h-1.5 bg-[#E75480] rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Preset Chips */}
        <div className="px-6 py-2 bg-pink-50/5 border-t border-pink-50/40 flex flex-wrap gap-2" id="preset-prompts-container">
          {helperChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(chip.prompt)}
              disabled={loading}
              className="text-[10px] font-bold bg-pink-50/60 hover:bg-brand-premium hover:text-white border border-pink-100 text-brand-premium px-2.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-pink-50 bg-pink-50/10">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }} 
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Ask me anything about using the DM Flow app..."
              disabled={loading}
              className="flex-1 p-3 text-xs bg-white border border-pink-100 rounded-xl focus:border-brand-premium focus:ring-1 focus:ring-brand-premium focus:outline-none transition-all disabled:bg-gray-50"
            />
            <button
              type="submit"
              disabled={loading || !inputVal.trim()}
              className="p-3 bg-brand-premium text-white rounded-xl shadow-md cursor-pointer hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};
