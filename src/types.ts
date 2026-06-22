export enum UserRole {
  SUPER_ADMIN = "SUPER_ADMIN",
  ADMIN = "ADMIN",
  MEMBER = "MEMBER"
}

export interface User {
  id: string; // e.g. DML001, DML002
  name: string;
  role: UserRole;
  passwordHash: string; // stored simple password
  avatar: string;
  banner?: string;
  bio?: string;
  email: string;
  isActive: boolean;
  skills: string[];
  portfolioLinks?: {
    label: string;
    url: string;
  }[];
  socialLinks?: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    youtube?: string;
    behance?: string;
    dribbble?: string;
    website?: string;
  };
  customTheme?: {
    primaryColor: string;
    backgroundColor: string;
  };
  forcedPasswordReset: boolean; // First login experience
  badgesEarned: string[]; // List of badge names or IDs
  performanceScore: number; // 0-100
  activityLevel: number; // 0-100
}

export enum ProjectStatus {
  PENDING = "Pending",
  IN_PROGRESS = "In Progress",
  REVIEW = "Review",
  COMPLETED = "Completed",
  CANCELLED = "Cancelled"
}

export enum ProjectPriority {
  LOW = "Low",
  MEDIUM = "Medium",
  HIGH = "High",
  URGENT = "Urgent"
}

export interface ProjectComment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  date: string;
}

export interface ProjectFile {
  name: string;
  size: string;
  url: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  assignedMembers: string[]; // User IDs
  deadline: string;
  priority: ProjectPriority;
  status: ProjectStatus;
  files: ProjectFile[];
  comments: ProjectComment[];
}

export enum NotificationType {
  GENERAL = "General",
  URGENT = "Urgent",
  PROJECT_UPDATE = "Project Update",
  ANNOUNCEMENT = "Announcement",
  SYSTEM = "System"
}

export enum NotificationDelivery {
  IN_APP = "In App",
  BROWSER_PUSH = "Browser Push",
  MOBILE = "Mobile",
  DASHBOARD_POPUP = "Dashboard Popup"
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  delivery: NotificationDelivery[];
  date: string;
  senderName: string;
  isRead: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  isPinned: boolean;
  imageUrl?: string;
  links?: { label: string; url: string }[];
  priority: "Low" | "Medium" | "High";
  createdBy: string; // Name
  date: string;
}

export interface Resource {
  id: string;
  title: string;
  fileName: string;
  fileSize: string;
  type: "PDF" | "PSD" | "PNG" | "SVG" | "ZIP";
  category: "Templates" | "Fonts" | "Design Packs" | "Guides";
  downloadCount: number;
  uploadedBy: string;
  date: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderRole: UserRole;
  recipientId: string; // "ALL" for broadcast channel, or individual user ID
  text: string;
  date: string;
  emojis?: { emoji: string; count: number; users: string[] }[];
  attachment?: {
    name: string;
    size: string;
    type: string;
  };
}

export interface Badge {
  id: string;
  name: string;
  designType: "crown" | "shield" | "custom_svg" | "custom_png";
  accentColor: string;
  glowColor: string;
  iconSvg?: string;
  imageUrl?: string; // For uploaded PNG/WEBP
  labelText: string;
  description: string;
}

export interface SupportTicket {
  id: string;
  title: string;
  description: string;
  submittedBy: string; // User Name
  userId: string; // Submitting User ID
  status: "Pending" | "In Progress" | "Resolved";
  priority: "Low" | "Medium" | "High" | "Urgent";
  date: string;
}

export interface PasswordChangeRequest {
  id: string;
  userId: string;
  userName: string;
  status: "Pending" | "Approved" | "Rejected";
  date: string;
  assignedNewPassword?: string;
}


