import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, 
  Sparkles, 
  MessageSquare, 
  Radio, 
  Circle, 
  Power, 
  Compass, 
  Terminal,
  ServerCrash,
  ArrowLeft
} from "lucide-react";
import { StarContact, SubSpaceDM } from "../types";

export default function SubspaceMessages() {
  const [contacts, setContacts] = useState<StarContact[]>([
    {
      id: "c1",
      name: "Viceroy of Mars",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150",
      status: "HyperJump",
      lastActive: "Active Now",
      rankDescription: "Sovereign Belt Governor",
      unreadCount: 1,
      messages: [
        { id: "m1", senderId: "contact", text: "Greetings. Our heavy cargo transports carry the latest planetary reserves of raw iridium. Are we clearing docking bay Alpha 9 for inspection?", timestamp: "10:14 AM", isRead: true },
        { id: "m2", senderId: "user", text: "Bay Alpha 9 is cleared. Ready for extraction protocols.", timestamp: "10:15 AM", isRead: true },
        { id: "m3", senderId: "contact", text: "Splendid. Accelerating hyperdrive coordinates now. Standby.", timestamp: "10:16 AM", isRead: false },
      ],
    },
    {
      id: "c2",
      name: "Lunar Viceroy",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
      status: "Docked",
      lastActive: "Active Now",
      rankDescription: "Archon of Solar Treasury",
      unreadCount: 1,
      messages: [
        { id: "m4", senderId: "contact", text: "The regolith dome concert starts in 2 hours. High-society citizens from Sol are converging. Will you be boarding the shuttle?", timestamp: "09:05 AM", isRead: false },
      ],
    },
    {
      id: "c3",
      name: "Orion Cybernetica",
      avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150",
      status: "DeepSleep",
      lastActive: "4 hours ago",
      rankDescription: "Synthesizer AI Overlord",
      unreadCount: 0,
      messages: [
        { id: "m5", senderId: "contact", text: "Quantum beacon calibrations processed successfully. No sub-decay detected in standard warp loops.", timestamp: "Yesterday", isRead: true },
      ],
    }
  ]);

  const [activeContactId, setActiveContactId] = useState<string>("c1");
  const [mobileViewState, setMobileViewState] = useState<"contacts" | "chat">("contacts");
  const [typedText, setTypedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeContact = contacts.find((c) => c.id === activeContactId) || contacts[0];

  useEffect(() => {
    // Scroll to bottom on load/update of chats
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeContact?.messages, isTyping]);

  const handleSendMessage = async () => {
    if (!typedText.trim()) return;

    const userMessage: SubSpaceDM = {
      id: `m_user_${Date.now()}`,
      senderId: "user",
      text: typedText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: true,
    };

    const currentText = typedText;

    // Prepend user message locally
    setContacts(prev => prev.map(c => {
      if (c.id === activeContactId) {
        return {
          ...c,
          messages: [...c.messages, userMessage]
        };
      }
      return c;
    }));

    setTypedText("");
    setIsTyping(true);

    // Call server to fetch Gemini classy character reply
    try {
      const response = await fetch("/api/space/chat-reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactName: activeContact.name,
          contactRank: activeContact.rankDescription,
          messageHistory: activeContact.messages,
          userInput: currentText
        }),
      });
      const data = await response.json();
      
      setIsTyping(false);
      
      if (data.reply) {
        setContacts(prev => prev.map(c => {
          if (c.id === activeContactId) {
            return {
              ...c,
              messages: [...c.messages, data.reply]
            };
          }
          return c;
        }));
      }
    } catch (err) {
      console.error("Subspace receiver delayed:", err);
      setIsTyping(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Suborbital": return "bg-sky-400";
      case "HyperJump": return "bg-amber-400 animate-pulse";
      case "Docked": return "bg-emerald-400";
      case "DeepSleep": return "bg-zinc-600";
      default: return "bg-zinc-400";
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col gap-8 h-[calc(100vh-140px)] min-h-[500px]">
      
      {/* Short Title and telemetry data */}
      <div className="shrink-0 flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <span className="text-xs uppercase tracking-[0.3em] font-mono text-white/50 font-semibold flex items-center gap-1.5 mb-1.5">
            <Radio className="w-4 h-4 text-white animate-ping" /> Encrypted Connection // Live
          </span>
          <h1 className="text-2xl md:text-3xl font-serif italic text-white tracking-tight">
            Messages
          </h1>
        </div>
        <div className="text-[10px] font-mono text-white/40 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-white/60" /> CONNECTION: SECURE
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden min-h-0 items-stretch">
        
        {/* Left Column: List of VIP clients (Col span 1) */}
        <div className={`lg:col-span-1 glass-panel rounded-[28px] bg-white/[0.03] border border-white/10 p-4 flex flex-col gap-4 overflow-y-auto no-scrollbar ${
          mobileViewState === "contacts" ? "flex" : "hidden lg:flex"
        }`}>
          <div className="text-[10px] uppercase font-mono tracking-widest text-white/40 font-semibold px-2 border-b border-white/5 pb-2">
            Contacts
          </div>

          <div className="flex flex-col gap-2">
            {contacts.map((contact) => {
              const isActive = contact.id === activeContactId;
              const lastMessage = contact.messages[contact.messages.length - 1]?.text || "No active transmission";

              return (
                <div
                  key={contact.id}
                  onClick={() => {
                    setActiveContactId(contact.id);
                    setMobileViewState("chat");
                  }}
                  className={`flex gap-3 items-center p-3.5 rounded-[20px] transition-all duration-300 border cursor-pointer ${
                    isActive 
                      ? "bg-white/10 border-white/20 shadow-md"
                      : "bg-transparent border-transparent hover:bg-white/5"
                  }`}
                >
                  {/* Status avatar dot */}
                  <div className="relative shrink-0">
                    <img
                      src={contact.avatar}
                      alt={contact.name}
                      className="w-10 h-10 rounded-full object-cover border border-white/10"
                    />
                    <Circle className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ${getStatusColor(contact.status)} border border-[#0d0c15]`} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h4 className="text-xs font-serif italic text-white/90 truncate">{contact.name}</h4>
                      <span className="text-[8px] font-mono text-white/40 whitespace-nowrap shrink-0">{contact.lastActive}</span>
                    </div>
                    <p className="text-[9px] font-mono text-white/50 mt-0.5">{contact.rankDescription}</p>
                    <p className="text-[10px] font-sans text-white/60 mt-1 truncate leading-tight">
                      {lastMessage}
                    </p>
                  </div>

                  {contact.unreadCount > 0 && !isActive && (
                    <span className="bg-white/20 text-white text-[9px] font-mono font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center shrink-0">
                      {contact.unreadCount}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Active Holographic Chat console (Col span 2) */}
        <div className={`lg:col-span-2 glass-panel rounded-[28px] bg-white/[0.03] border border-white/10 p-5 flex flex-col justify-between overflow-hidden relative shadow-2xl ${
          mobileViewState === "chat" ? "flex" : "hidden lg:flex"
        }`}>
          
          {/* Active Contact Bar */}
          <div className="shrink-0 flex items-center justify-between border-b border-white/5 pb-3 mb-4">
            <div className="flex items-center gap-3">
              {/* Back button on mobile overlay */}
              <button
                onClick={() => setMobileViewState("contacts")}
                className="lg:hidden p-1.5 bg-white/5 border border-white/10 hover:bg-white/15 rounded-full text-white cursor-pointer mr-1 flex items-center justify-center transition-all"
                title="Back to contacts"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <img
                src={activeContact.avatar}
                alt={activeContact.name}
                className="w-9 h-9 rounded-full object-cover border border-white/10"
              />
              <div>
                <h3 className="text-sm font-serif italic text-white flex items-center gap-2">
                  {activeContact.name}
                  <span className={`w-1.5 h-1.5 rounded-full ${getStatusColor(activeContact.status)}`} />
                </h3>
                <p className="text-[9px] font-mono text-white/40 tracking-wide uppercase">
                  ACTIVE SESSION
                </p>
              </div>
            </div>

            <div className="text-[10px] font-mono text-white/60 flex items-center gap-1.5">
              <Power className="w-3.5 h-3.5 animate-pulse text-white/70" />
              <span>STATUS: {activeContact.status}</span>
            </div>
          </div>

          {/* Chat Messages flow */}
          <div className="flex-1 overflow-y-auto pr-2 no-scrollbar flex flex-col gap-4 mb-4">
            {activeContact.messages.map((m) => {
              const isUser = m.senderId === "user";
              
              return (
                <div
                  key={m.id}
                  className={`flex flex-col max-w-[80%] ${
                    isUser ? "self-end items-end" : "self-start items-start"
                  }`}
                >
                  <div
                    className={`p-3.5 rounded-[20px] text-xs leading-relaxed ${
                      isUser
                        ? "bg-white/10 border border-white/20 text-white font-medium rounded-tr-none shadow-md"
                        : "bg-white/[0.02] border border-white/5 text-white/80 rounded-tl-none"
                    }`}
                  >
                    {m.text}
                  </div>
                  <span className="text-[8px] font-mono text-white/40 mt-1 px-1">
                    {m.timestamp} {isUser && "• Sent (Laser v1.1)"}
                  </span>
                </div>
              );
            })}

            {/* AI Typing state indicator */}
            {isTyping && (
              <div className="self-start flex flex-col items-start max-w-[80%]">
                <div className="bg-white/5 border border-white/5 p-3 rounded-[20px] rounded-tl-none flex items-center gap-2 text-xs text-white/60">
                  <Sparkles className="w-3.5 h-3.5 text-white/40 animate-spin" />
                  <span className="font-mono text-[9px] tracking-widest uppercase animate-pulse">
                    Generating Quantum response...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Message input area */}
          <div className="shrink-0 flex gap-2 pt-2 border-t border-white/5">
            <input
              type="text"
              placeholder={`Send encrypted message to ${activeContact.name}...`}
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSendMessage();
              }}
              className="bg-white/5 border border-white/10 rounded-full px-4 py-3 text-xs text-white outline-none focus:border-white/30 transition-colors duration-300 flex-1 font-sans"
            />
            <button
              onClick={handleSendMessage}
              disabled={!typedText.trim()}
              className="bg-white/10 border border-white/15 text-white hover:bg-white/15 font-semibold text-xs rounded-full px-5 py-3 duration-300 active:scale-95 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center shrink-0 shadow-md cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
