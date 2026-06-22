import React, { createContext, useContext, useState, useEffect } from "react";
import { User, UserRole, Project, ProjectStatus, ProjectPriority, Notification, NotificationType, NotificationDelivery, Announcement, Resource, ChatMessage, Badge, SupportTicket, PasswordChangeRequest } from "./types";
import { SEED_USERS, SEED_PROJECTS, SEED_ANNOUNCEMENTS, SEED_RESOURCES, SEED_NOTIFICATIONS, SEED_CHAT_MESSAGES, SEED_BADGES } from "./seedData";
import { sha256Mock } from "./utils";

interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: string;
}

interface StateContextType {
  currentUser: User | null;
  users: User[];
  projects: Project[];
  announcements: Announcement[];
  resources: Resource[];
  notifications: Notification[];
  chatMessages: ChatMessage[];
  badges: Badge[];
  auditLogs: AuditLog[];
  supportTickets: SupportTicket[];
  passwordChangeRequests: PasswordChangeRequest[];
  brandColors: {
    primary: string; // #E75480
    bgLight: string; // #F8D7E8
    dark: string; // #222222
  };
  globalSearch: string;
  setGlobalSearch: (s: string) => void;
  login: (id: string, pass: string) => { success: boolean; error?: string };
  logout: () => void;
  resetPassword: (userId: string) => void;
  changePassword: (newPass: string) => void;
  createUser: (user: User, rawPasswordEntered?: string) => void;
  updateUser: (user: User) => void;
  deleteUser: (id: string) => void;
  createProject: (p: Omit<Project, "id" | "comments">) => void;
  updateProject: (p: Project) => void;
  deleteProject: (id: string) => void;
  addProjectComment: (projId: string, text: string) => void;
  createNotification: (n: Omit<Notification, "id" | "date" | "isRead">) => void;
  deleteNotification: (id: string) => void;
  markNotificationAsRead: (id: string) => void;
  createAnnouncement: (a: Omit<Announcement, "id" | "date" | "createdBy">) => void;
  deleteAnnouncement: (id: string) => void;
  createResource: (r: Omit<Resource, "id" | "date" | "downloadCount" | "uploadedBy">) => void;
  deleteResource: (id: string) => void;
  downloadResource: (id: string) => void;
  createBadge: (b: Omit<Badge, "id">) => void;
  assignBadgeToUser: (userId: string, badgeId: string) => void;
  removeBadgeFromUser: (userId: string, badgeId: string) => void;
  sendChatMessage: (recipientId: string, text: string, attachment?: { name: string; size: string; type: string }) => void;
  addChatReaction: (messageId: string, emoji: string) => void;
  updateBranding: (primaryColor: string, bgLightColor: string) => void;
  logAction: (action: string) => void;
  createSupportTicket: (t: Omit<SupportTicket, "id" | "date" | "status" | "submittedBy" | "userId">) => void;
  updateSupportTicketStatus: (ticketId: string, status: SupportTicket["status"]) => void;
  deleteSupportTicket: (ticketId: string) => void;
  submitPasswordChangeRequest: () => void;
  processPasswordChangeRequest: (reqId: string, status: "Approved" | "Rejected", assignedNewPassword?: string) => void;
  deletePasswordChangeRequest: (reqId: string) => void;
  selectedProfileUserId: string | null;
  setSelectedProfileUserId: (id: string | null) => void;
}

const StateContext = createContext<StateContextType | undefined>(undefined);

export const StateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const cached = localStorage.getItem("dm_flow_current_user");
    return cached ? JSON.parse(cached) : null;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const cached = localStorage.getItem("dm_flow_users");
    const rawUsers = cached ? JSON.parse(cached) : SEED_USERS;
    
    // Ensure all user objects are securely migrated to cryptographic hash
    const migrated = rawUsers.map((u: User) => {
      let pwd = u.passwordHash;
      // Pre-hash clean pre-existing passwords or override Jatin's / superadmin's password
      if (u.id === "DML001" || u.id.toLowerCase() === "superadmin") {
        pwd = sha256Mock("DML@Toli@2008");
      } else if (!pwd || pwd.length < 30) {
        // Build correct dynamic passwords if it's Alex or Chloe
        if (u.id === "DML003") pwd = sha256Mock("DML@Alex2026#");
        else if (u.id === "DML004") pwd = sha256Mock("DML@Chloe2026#");
        else pwd = sha256Mock(pwd || "dml123");
      }
      
      // Upgrade default admin/super-admin badges
      let badgesEarned = u.badgesEarned || [];
      if (u.id === "DML001" && !badgesEarned.includes("badge_king")) {
        badgesEarned = ["badge_king", ...badgesEarned.filter(b => b !== "badge_super_admin")];
      }
      if (u.id === "DML002" && !badgesEarned.includes("badge_elite_admin")) {
        badgesEarned = ["badge_elite_admin", ...badgesEarned.filter(b => b !== "badge_admin")];
      }

      return {
        ...u,
        passwordHash: pwd,
        badgesEarned
      };
    });

    // Make sure 'superadmin' and 'admin' are explicitly present as accessible credentials
    const superadminExists = migrated.some((u: any) => u.id.toLowerCase() === "superadmin");
    if (!superadminExists) {
      migrated.push({
        id: "superadmin",
        name: "Jatin Yogi (Super)",
        role: UserRole.SUPER_ADMIN,
        passwordHash: sha256Mock("DML@Toli@2008"),
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
        banner: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
        bio: "Founder & Super Admin. Owner of DesignMastery_Lab. Complete system override authorisations active.",
        email: "superadmin@designmasterylab.com",
        isActive: true,
        skills: ["Creative Direction", "UI/UX Engineering", "Identity Branding"],
        forcedPasswordReset: false,
        badgesEarned: ["badge_king", "badge_top_designer"],
        performanceScore: 100,
        activityLevel: 100,
        portfolioLinks: [{ label: "Official Wix Portfolio", url: "https://designmasterylab.wixsite.com/portfolio" }]
      });
    } else {
      // Ensure the existing one has lowercase id and correct password hash
      const saIndex = migrated.findIndex((u: any) => u.id.toLowerCase() === "superadmin");
      if (saIndex !== -1) {
        migrated[saIndex].id = "superadmin";
        migrated[saIndex].passwordHash = sha256Mock("DML@Toli@2008");
      }
    }

    const adminExists = migrated.some((u: any) => u.id.toLowerCase() === "admin");
    if (!adminExists) {
      migrated.push({
        id: "ADMIN",
        name: "Sarah Jenkins (Admin)",
        role: UserRole.ADMIN,
        passwordHash: sha256Mock("DML@2008#2026"),
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
        banner: "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=800&q=80",
        bio: "Art Director & Admin. Operations manager and curation reviews manager.",
        email: "admin@designmasterylab.com",
        isActive: true,
        skills: ["Art Direction", "Component Reviews", "Aesthetic Sprints"],
        forcedPasswordReset: false,
        badgesEarned: ["badge_elite_admin", "badge_employee_of_the_month"],
        performanceScore: 94,
        activityLevel: 92,
        portfolioLinks: []
      });
    }

    return migrated;
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    const cached = localStorage.getItem("dm_flow_projects");
    return cached ? JSON.parse(cached) : SEED_PROJECTS;
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const cached = localStorage.getItem("dm_flow_announcements");
    return cached ? JSON.parse(cached) : SEED_ANNOUNCEMENTS;
  });

  const [resources, setResources] = useState<Resource[]>(() => {
    const cached = localStorage.getItem("dm_flow_resources");
    return cached ? JSON.parse(cached) : SEED_RESOURCES;
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const cached = localStorage.getItem("dm_flow_notifications");
    return cached ? JSON.parse(cached) : SEED_NOTIFICATIONS;
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const cached = localStorage.getItem("dm_flow_chat_messages");
    return cached ? JSON.parse(cached) : SEED_CHAT_MESSAGES;
  });

  const [badges, setBadges] = useState<Badge[]>(() => {
    const cached = localStorage.getItem("dm_flow_badges");
    return cached ? JSON.parse(cached) : SEED_BADGES;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const cached = localStorage.getItem("dm_flow_audit_logs");
    const defaultLogs = [
      { id: "log_1", userId: "DML001", userName: "Jatin Yogi", action: "Initialized DM Flow Workspace Infrastructure", timestamp: new Date(Date.now() - 36000000).toISOString() },
      { id: "log_2", userId: "DML002", userName: "Sarah Jenkins", action: "Logged in and generated assets template packs", timestamp: new Date(Date.now() - 18000000).toISOString() }
    ];
    return cached ? JSON.parse(cached) : defaultLogs;
  });

  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() => {
    const cached = localStorage.getItem("dm_flow_support_tickets");
    const defaultTickets: SupportTicket[] = [
      {
        id: "ticket_1",
        title: "Asset download issue",
        description: "The premium Photoshop PSD templates zip fails to download due to network timeout or authorization issues.",
        submittedBy: "Alex Mercer",
        userId: "DML003",
        status: "Pending",
        priority: "High",
        date: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: "ticket_2",
        title: "Figma master badge request",
        description: "I have successfully submitted my Wix portfolio link displaying advanced layouts. Requesting review for 'Figma Master' badge.",
        submittedBy: "Chloe Chen",
        userId: "DML004",
        status: "In Progress",
        priority: "Medium",
        date: new Date(Date.now() - 3600000 * 12).toISOString()
      },
      {
        id: "ticket_3",
        title: "Broken portfolio link validator",
        description: "The regular expression on the social links form is rejecting valid subdomains of my custom showcase sites.",
        submittedBy: "Alex Mercer",
        userId: "DML003",
        status: "Resolved",
        priority: "Low",
        date: new Date(Date.now() - 3600000 * 48).toISOString()
      }
    ];
    return cached ? JSON.parse(cached) : defaultTickets;
  });

  const [passwordChangeRequests, setPasswordChangeRequests] = useState<PasswordChangeRequest[]>(() => {
    const cached = localStorage.getItem("dm_flow_password_change_requests");
    const defaultRequests: PasswordChangeRequest[] = [
      {
        id: "pwd_req_1",
        userId: "DML003",
        userName: "Alex Mercer",
        status: "Pending",
        date: new Date(Date.now() - 3600000 * 3).toISOString()
      }
    ];
    return cached ? JSON.parse(cached) : defaultRequests;
  });

  const [brandColors, setBrandColors] = useState<{ primary: string; bgLight: string; dark: string }>(() => {
    const cached = localStorage.getItem("dm_flow_brand_colors");
    return cached ? JSON.parse(cached) : { primary: "#E75480", bgLight: "#F8D7E8", dark: "#222222" };
  });

  const [globalSearch, setGlobalSearch] = useState("");
  const [selectedProfileUserId, setSelectedProfileUserId] = useState<string | null>(null);

  // Persists states when modified
  useEffect(() => {
    localStorage.setItem("dm_flow_current_user", currentUser ? JSON.stringify(currentUser) : "");
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem("dm_flow_users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem("dm_flow_projects", JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem("dm_flow_announcements", JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem("dm_flow_resources", JSON.stringify(resources));
  }, [resources]);

  useEffect(() => {
    localStorage.setItem("dm_flow_notifications", JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem("dm_flow_chat_messages", JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    localStorage.setItem("dm_flow_badges", JSON.stringify(badges));
  }, [badges]);

  useEffect(() => {
    localStorage.setItem("dm_flow_audit_logs", JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem("dm_flow_support_tickets", JSON.stringify(supportTickets));
  }, [supportTickets]);

  useEffect(() => {
    localStorage.setItem("dm_flow_password_change_requests", JSON.stringify(passwordChangeRequests));
  }, [passwordChangeRequests]);

  useEffect(() => {
    localStorage.setItem("dm_flow_brand_colors", JSON.stringify(brandColors));
  }, [brandColors]);

  const logAction = (actionStr: string) => {
    const newLog: AuditLog = {
      id: "log_" + Math.random().toString(36).substr(2, 9),
      userId: currentUser?.id || "GUEST",
      userName: currentUser?.name || "System Guest",
      action: actionStr,
      timestamp: new Date().toISOString()
    };
    setAuditLogs(prev => [newLog, ...prev].slice(0, 50));
  };

  const login = (id: string, pass: string) => {
    // Check if under security lockout
    const lockTime = localStorage.getItem("dm_flow_lock_until");
    if (lockTime) {
      const until = parseInt(lockTime, 10);
      if (Date.now() < until) {
        const secondsLeft = Math.ceil((until - Date.now()) / 1000);
        return { success: false, error: `Authentication blocked. Security lockout active for ${secondsLeft} seconds due to too many failed attempts.` };
      } else {
        localStorage.removeItem("dm_flow_lock_until");
        localStorage.removeItem("dm_flow_fail_count");
      }
    }

    const searchKey = id.trim().toLowerCase();
    
    // Support logging in with ID OR Name/Username (case-insensitive)
    const user = users.find(u => 
      u.id.toLowerCase() === searchKey || 
      u.name.toLowerCase() === searchKey ||
      (searchKey === "superadmin" && u.role === UserRole.SUPER_ADMIN) ||
      (searchKey === "admin" && u.role === UserRole.ADMIN)
    );

    if (!user) {
      logAction(`Failed login attempt: Account identified as "${id}" does not exist.`);
      return { success: false, error: `Credentials "${id}" not found in DesignMastery_Lab database directory.` };
    }

    if (!user.isActive) {
      logAction(`Prevented disabled user login: [${user.id}] ${user.name}`);
      return { success: false, error: "This member account has been disabled. Please contact Jatin Yogi." };
    }

    // Verify Password Hash
    const hashedInput = sha256Mock(pass);
    if (user.passwordHash !== hashedInput) {
      const currentFails = parseInt(localStorage.getItem("dm_flow_fail_count") || "0", 10) + 1;
      localStorage.setItem("dm_flow_fail_count", currentFails.toString());
      
      logAction(`Failed login entry sequence for member ID: ${user.id}`);

      if (currentFails >= 5) {
        const lockoutUntil = Date.now() + 30000; // 30 seconds lockout for failed entries
        localStorage.setItem("dm_flow_lock_until", lockoutUntil.toString());
        return { success: false, error: "Too many failed attempts. Security protocol activated. Access blocked for 30 seconds." };
      }

      return { success: false, error: `Invalid security password credential. Attempts remaining: ${5 - currentFails}.` };
    }

    // Login Succeeded!
    localStorage.removeItem("dm_flow_fail_count");
    localStorage.removeItem("dm_flow_lock_until");
    
    // Re-verify specific model assignments on load to ensure sync
    setCurrentUser(user);
    logAction(`Logged in successfully as ${user.name}`);
    return { success: true };
  };

  const logout = () => {
    if (currentUser) {
      logAction(`Signed out of active workspace session`);
    }
    setCurrentUser(null);
  };

  const changePassword = (newPass: string) => {
    if (!currentUser) return;
    const secured = sha256Mock(newPass);
    const updated = { ...currentUser, passwordHash: secured, forcedPasswordReset: false };
    setCurrentUser(updated);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
    logAction(`Reset personal password securely to cryptographic hash`);
  };

  const resetPassword = (userId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const defaultRawPassword = `DML@${u.name.replace(/\s+/g, "")}2026#`;
        const secured = sha256Mock(defaultRawPassword);
        logAction(`Enforced password reset for workspace member: ${u.name}. Temp Pass: ${defaultRawPassword}`);
        return { ...u, passwordHash: secured, forcedPasswordReset: true };
      }
      return u;
    }));
  };

  const createUser = (user: User, rawPasswordEntered?: string) => {
    // Ensure password format is compliant and auto-hashed
    const rawPass = rawPasswordEntered || `DML@${user.name.replace(/\s+/g, "")}2026#`;
    const securedPass = sha256Mock(rawPass);
    
    const newUserRecord: User = {
      ...user,
      passwordHash: securedPass,
      forcedPasswordReset: true, // First login mandates resetting to a personalized key
      badgesEarned: (user.badgesEarned && user.badgesEarned.length > 0) ? user.badgesEarned : []
    };

    setUsers(prev => [...prev, newUserRecord]);
    logAction(`Registered new workspace member: [${newUserRecord.id}] ${newUserRecord.name} (${newUserRecord.role}). Default PW: ${rawPass}`);
  };

  const updateUser = (updatedUser: User) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (currentUser && currentUser.id === updatedUser.id) {
      setCurrentUser(updatedUser);
    }
    logAction(`Modified details for ${updatedUser.name}`);
  };

  const deleteUser = (id: string) => {
    const target = users.find(u => u.id === id);
    if (!target) return;
    setUsers(prev => prev.filter(u => u.id !== id));
    logAction(`Permanently detached member hierarchy for: ${target.name}`);
  };

  const createProject = (p: Omit<Project, "id" | "comments">) => {
    const newPrj: Project = {
      ...p,
      id: "PRJ-" + Math.floor(Math.random() * 900 + 100),
      comments: []
    };
    setProjects(prev => [newPrj, ...prev]);
    logAction(`Created and initialized brand project: ${newPrj.name}`);

    // Create a workspace notification
    const newNotif: Notification = {
      id: "not_" + Math.random().toString(36).substr(2, 9),
      title: "New Assigned Project",
      message: `Project "${newPrj.name}" was added. Deadline: ${newPrj.deadline}`,
      type: NotificationType.PROJECT_UPDATE,
      delivery: [NotificationDelivery.IN_APP],
      date: new Date().toISOString(),
      senderName: currentUser?.name || "System Admin",
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const updateProject = (updated: Project) => {
    setProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
    logAction(`Modified project requirements on ${updated.id}: ${updated.name}`);
  };

  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    logAction(`Purged project logs of index ${id}`);
  };

  const addProjectComment = (projId: string, text: string) => {
    if (!currentUser) return;
    const newComment = {
      id: "comm_" + Math.random().toString(36).substr(2, 9),
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      text,
      date: new Date().toISOString()
    };

    setProjects(prev => prev.map(p => {
      if (p.id === projId) {
        return { ...p, comments: [...p.comments, newComment] };
      }
      return p;
    }));
    logAction(`Commented on project #${projId}`);
  };

  const createNotification = (n: Omit<Notification, "id" | "date" | "isRead">) => {
    const newNotif: Notification = {
      ...n,
      id: "not_" + Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);
    logAction(`Broadcasted notification notice: ${newNotif.title}`);
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const createAnnouncement = (a: Omit<Announcement, "id" | "date" | "createdBy">) => {
    const newAnn: Announcement = {
      ...a,
      id: "ann_" + Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      createdBy: currentUser?.name || "Workspace Admin"
    };
    setAnnouncements(prev => [newAnn, ...prev]);
    logAction(`Published system bulletin announcement: ${newAnn.title}`);
  };

  const deleteAnnouncement = (id: string) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id));
    logAction(`Removed announcement bulletin #${id}`);
  };

  const createResource = (r: Omit<Resource, "id" | "date" | "downloadCount" | "uploadedBy">) => {
    const newRes: Resource = {
      ...r,
      id: "res_" + Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString().split("T")[0],
      downloadCount: 0,
      uploadedBy: currentUser?.name || "Chief Curator"
    };
    setResources(prev => [newRes, ...prev]);
    logAction(`Uploaded master team asset folder: ${newRes.title} (${newRes.fileName})`);
  };

  const deleteResource = (id: string) => {
    setResources(prev => prev.filter(r => r.id !== id));
    logAction(`Detached resource key identifier #${id}`);
  };

  const downloadResource = (id: string) => {
    setResources(prev => prev.map(r => r.id === id ? { ...r, downloadCount: r.downloadCount + 1 } : r));
    const target = resources.find(r => r.id === id);
    if (target) {
      logAction(`Downloaded collaborative design asset: ${target.title}`);
    }
  };

  const createBadge = (b: Omit<Badge, "id">) => {
    const newB: Badge = {
      ...b,
      id: "badge_" + Math.random().toString(36).substr(2, 9)
    };
    setBadges(prev => [...prev, newB]);
    logAction(`Constructed user reputation badge profile: ${newB.name}`);
  };

  const assignBadgeToUser = (userId: string, badgeId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        if (u.badgesEarned.includes(badgeId)) return u;
        const targetB = badges.find(b => b.id === badgeId);
        logAction(`Bestowed ${targetB?.name || "badge"} of honor onto ${u.name}`);
        return { ...u, badgesEarned: [...u.badgesEarned, badgeId] };
      }
      return u;
    }));
  };

  const removeBadgeFromUser = (userId: string, badgeId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const targetB = badges.find(b => b.id === badgeId);
        logAction(`Withdrew ${targetB?.name || "badge"} from ${u.name}'s profile directory`);
        return { ...u, badgesEarned: u.badgesEarned.filter(bid => bid !== badgeId) };
      }
      return u;
    }));
  };

  const sendChatMessage = (recipientId: string, text: string, attachment?: { name: string; size: string; type: string }) => {
    if (!currentUser) return;
    const newChat: ChatMessage = {
      id: "chat_" + Math.random().toString(36).substr(2, 9),
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      senderRole: currentUser.role,
      recipientId,
      text,
      date: new Date().toISOString(),
      attachment
    };

    setChatMessages(prev => [...prev, newChat]);

    // Simple interactive conversation triggers
    if (recipientId === "ALL" && !text.startsWith("/")) {
      setTimeout(() => {
        const triggers = [
          { pattern: /priority|deadline/i, reply: "Sarah is syncing our deadlines. Let's finish up the Figma components!" },
          { pattern: /logo|brand/i, reply: "Remember, Jatin says we never alter the master circular layout shape of the design logo!" },
          { pattern: /glass|design/i, reply: "High blend glowing drop-shadow overlays are rendering beautifully in Safari!" },
          { pattern: /hello|hi|hey/i, reply: `Hey ${currentUser.name}! Direct message me or download Sarah's mockups kit.` }
        ];

        let chosenReply = "Aesthetic check! Let's transform high detail ideas into premium designs.";
        for (const t of triggers) {
          if (t.pattern.test(text)) {
            chosenReply = t.reply;
            break;
          }
        }

        const replyChat: ChatMessage = {
          id: "chat_reply_" + Math.random().toString(36).substr(2, 9),
          senderId: "DML002",
          senderName: "Sarah Jenkins",
          senderAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
          senderRole: UserRole.ADMIN,
          recipientId: "ALL",
          text: chosenReply,
          date: new Date().toISOString()
        };
        setChatMessages(prev => [...prev, replyChat]);
      }, 1500);
    }
  };

  const addChatReaction = (messageId: string, emoji: string) => {
    if (!currentUser) return;
    setChatMessages(prev => prev.map(m => {
      if (m.id === messageId) {
        const emojis = m.emojis ? [...m.emojis] : [];
        const existing = emojis.find(e => e.emoji === emoji);
        if (existing) {
          if (existing.users.includes(currentUser.id)) {
            // Remove reaction
            const updatedUsers = existing.users.filter(uid => uid !== currentUser.id);
            if (updatedUsers.length === 0) {
              return { ...m, emojis: emojis.filter(e => e.emoji !== emoji) };
            }
            return {
              ...m,
              emojis: emojis.map(e => e.emoji === emoji ? { ...e, count: e.count - 1, users: updatedUsers } : e)
            };
          } else {
            // Add reaction
            return {
              ...m,
              emojis: emojis.map(e => e.emoji === emoji ? { ...e, count: e.count + 1, users: [...e.users, currentUser.id] } : e)
            };
          }
        } else {
          // New reaction category
          return {
            ...m,
            emojis: [...emojis, { emoji, count: 1, users: [currentUser.id] }]
          };
        }
      }
      return m;
    }));
  };

  const updateBranding = (primaryColor: string, bgLightColor: string) => {
    setBrandColors(prev => ({
      ...prev,
      primary: primaryColor,
      bgLight: bgLightColor
    }));
    logAction(`Updated system custom branding style to ${primaryColor}`);
  };

  const createSupportTicket = (t: Omit<SupportTicket, "id" | "date" | "status" | "submittedBy" | "userId">) => {
    if (!currentUser) return;
    const newTicket: SupportTicket = {
      ...t,
      id: "ticket_" + Math.random().toString(36).substr(2, 9),
      submittedBy: currentUser.name,
      userId: currentUser.id,
      status: "Pending",
      date: new Date().toISOString()
    };
    setSupportTickets(prev => [newTicket, ...prev]);
    logAction(`Submitted support ticket: "${t.title}"`);
  };

  const updateSupportTicketStatus = (ticketId: string, status: SupportTicket["status"]) => {
    setSupportTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status } : t));
    logAction(`Status of tickets [id: ${ticketId}] modified to ${status}`);
  };

  const deleteSupportTicket = (ticketId: string) => {
    setSupportTickets(prev => prev.filter(t => t.id !== ticketId));
    logAction(`Deleted support ticket [id: ${ticketId}]`);
  };

  const submitPasswordChangeRequest = () => {
    if (!currentUser) return;
    const alreadyPending = passwordChangeRequests.some(r => r.userId === currentUser.id && r.status === "Pending");
    if (alreadyPending) {
      logAction(`Member ${currentUser.name} attempted duplicate password change request.`);
      return;
    }
    const newReq: PasswordChangeRequest = {
      id: "pwd_req_" + Math.random().toString(36).substr(2, 9),
      userId: currentUser.id,
      userName: currentUser.name,
      status: "Pending",
      date: new Date().toISOString()
    };
    setPasswordChangeRequests(prev => [newReq, ...prev]);
    logAction(`User ${currentUser.name} submitted a password change request.`);

    const newNotif: Notification = {
      id: "not_" + Math.random().toString(36).substr(2, 9),
      title: "Password Change Req",
      message: `${currentUser.name} (${currentUser.id}) requested a password change. Check requests list.`,
      type: NotificationType.INBOX_MESSAGE,
      delivery: [NotificationDelivery.IN_APP],
      date: new Date().toISOString(),
      senderName: currentUser.name,
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const processPasswordChangeRequest = (reqId: string, status: "Approved" | "Rejected", assignedNewPassword?: string) => {
    const targetReq = passwordChangeRequests.find(r => r.id === reqId);
    if (!targetReq) return;

    let finalPassMsg = "";
    if (status === "Approved" && assignedNewPassword) {
      const secured = sha256Mock(assignedNewPassword);
      setUsers(prev => prev.map(u => u.id === targetReq.userId ? { ...u, passwordHash: secured } : u));
      if (currentUser && currentUser.id === targetReq.userId) {
        setCurrentUser(prev => prev ? { ...prev, passwordHash: secured } : null);
      }
      finalPassMsg = `Your requested password change has been approved! Your new system password is now: "${assignedNewPassword}".`;
      logAction(`Approved password change for user ${targetReq.userName}.`);
    } else {
      finalPassMsg = `Your password change request has been rejected. Please contact support or your manager.`;
      logAction(`Rejected password change request for user ${targetReq.userName}.`);
    }

    setPasswordChangeRequests(prev => prev.map(r => r.id === reqId ? { ...r, status, assignedNewPassword } : r));

    const newNotif: Notification = {
      id: "not_" + Math.random().toString(36).substr(2, 9),
      title: status === "Approved" ? "🔑 Password Approved" : "🔒 Password Rejected",
      message: finalPassMsg,
      type: NotificationType.INBOX_MESSAGE,
      delivery: [NotificationDelivery.IN_APP],
      date: new Date().toISOString(),
      senderName: currentUser?.name || "System Admin",
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const deletePasswordChangeRequest = (reqId: string) => {
    setPasswordChangeRequests(prev => prev.filter(r => r.id !== reqId));
    logAction(`Deleted password change request log: ${reqId}`);
  };

  return (
    <StateContext.Provider value={{
      currentUser,
      users,
      projects,
      announcements,
      resources,
      notifications,
      chatMessages,
      badges,
      auditLogs,
      supportTickets,
      passwordChangeRequests,
      brandColors,
      globalSearch,
      setGlobalSearch,
      login,
      logout,
      resetPassword,
      changePassword,
      createUser,
      updateUser,
      deleteUser,
      createProject,
      updateProject,
      deleteProject,
      addProjectComment,
      createNotification,
      deleteNotification,
      markNotificationAsRead,
      createAnnouncement,
      deleteAnnouncement,
      createResource,
      deleteResource,
      downloadResource,
      createBadge,
      assignBadgeToUser,
      removeBadgeFromUser,
      sendChatMessage,
      addChatReaction,
      updateBranding,
      logAction,
      createSupportTicket,
      updateSupportTicketStatus,
      deleteSupportTicket,
      submitPasswordChangeRequest,
      processPasswordChangeRequest,
      deletePasswordChangeRequest,
      selectedProfileUserId,
      setSelectedProfileUserId
    }}>
      {children}
    </StateContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(StateContext);
  if (!context) {
    throw new Error("useAppState must be handled inside an active StateProvider wrapper.");
  }
  return context;
};
