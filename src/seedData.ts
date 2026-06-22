import { User, UserRole, Project, ProjectStatus, ProjectPriority, Notification, NotificationType, NotificationDelivery, Announcement, Resource, ChatMessage, Badge } from "./types";

export const SEED_BADGES: Badge[] = [
  {
    id: "badge_king",
    name: "King Badge",
    designType: "crown",
    accentColor: "#F59E0B", // Premium gold
    glowColor: "rgba(245, 158, 11, 0.7)",
    labelText: "👑 King Badge",
    description: "Highest sovereign credential. Awarded exclusively to the Founder & Super Admin."
  },
  {
    id: "badge_elite_admin",
    name: "Elite Admin Badge",
    designType: "shield",
    accentColor: "#3B82F6", // Premium blue
    glowColor: "rgba(59, 130, 246, 0.6)",
    labelText: "🛡 Elite Admin",
    description: "Official workspace administrative operational shield."
  },
  {
    id: "badge_top_designer",
    name: "Top Designer",
    designType: "crown",
    accentColor: "#EC4899", // Vivid pink
    glowColor: "rgba(236, 72, 153, 0.5)",
    labelText: "🏆 Top Designer",
    description: "Awarded for industry-grade layout achievements."
  },
  {
    id: "badge_creative_expert",
    name: "Creative Expert",
    designType: "custom_svg",
    accentColor: "#8B5CF6", // Violet
    glowColor: "rgba(139, 92, 246, 0.5)",
    labelText: "🎨 Creative Expert",
    description: "Exhibited mastery over brand compositions and color theories."
  },
  {
    id: "badge_fast_delivery",
    name: "Fast Delivery",
    designType: "custom_svg",
    accentColor: "#10B981", // Emerald
    glowColor: "rgba(16, 185, 129, 0.5)",
    labelText: "⚡ Fast Delivery",
    description: "Consistently submits premium assets prior to deadlines."
  },
  {
    id: "badge_employee_of_the_month",
    name: "Employee of the Month",
    designType: "shield",
    accentColor: "#EF4444", // Red
    glowColor: "rgba(239, 68, 68, 0.5)",
    labelText: "🌟 Employee of Month",
    description: "Peak individual contributor across DesignMastery_Lab workflows."
  },
  {
    id: "badge_rising_talent",
    name: "Rising Talent",
    designType: "custom_svg",
    accentColor: "#06B6D4", // Cyan
    glowColor: "rgba(6, 180, 212, 0.5)",
    labelText: "🚀 Rising Talent",
    description: "Exhibiting rapid skill path progress."
  },
  {
    id: "badge_social_media_expert",
    name: "Social Media Expert",
    designType: "custom_svg",
    accentColor: "#3B82F6", // Twitter Blue
    glowColor: "rgba(59, 130, 246, 0.4)",
    labelText: "📱 Social Media Expert",
    description: "Crafts high impact social banners and layout aesthetics."
  },
  {
    id: "badge_thumbnail_master",
    name: "Thumbnail Master",
    designType: "custom_svg",
    accentColor: "#F59E0B", // Warm Amber
    glowColor: "rgba(245, 158, 11, 0.4)",
    labelText: "🖼 Thumbnail Master",
    description: "Exemplary high CTR visual compositions."
  },
  {
    id: "badge_logo_specialist",
    name: "Logo Specialist",
    designType: "custom_svg",
    accentColor: "#10B981",
    glowColor: "rgba(16, 185, 129, 0.4)",
    labelText: "✒ Logo Specialist",
    description: "Vector level mastery over branding identity layouts."
  }
];

export const SEED_USERS: User[] = [
  {
    id: "DML001",
    name: "Jatin Yogi",
    role: UserRole.SUPER_ADMIN,
    passwordHash: "dml123", // Default easy password
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    banner: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
    bio: "Founder of DesignMastery_Lab. Converting digital dreams into premium aesthetic interface designs. Always aiming for pixel perfection and high contrast glow formats.",
    email: "jatin@designmasterylab.com",
    isActive: true,
    skills: ["Creative Direction", "UI/UX Engineering", "Identity Branding", "Next.js & React"],
    portfolioLinks: [
      { label: "Official Portfolio", url: "https://designmasterylab.wixsite.com/portfolio" },
      { label: "Community Hub", url: "https://instagram.com/designmastery_lab" }
    ],
    socialLinks: {
      instagram: "https://instagram.com/designmastery_lab",
      website: "https://designmasterylab.wixsite.com/portfolio",
      linkedin: "https://linkedin.com/in/jatin-yogi-dml"
    },
    forcedPasswordReset: false, // Super Admin starts clean, but can trigger it
    badgesEarned: ["badge_super_admin", "badge_elite"],
    performanceScore: 98,
    activityLevel: 95
  },
  {
    id: "DML002",
    name: "Sarah Jenkins",
    role: UserRole.ADMIN,
    passwordHash: "dml123",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
    banner: "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=800&q=80",
    bio: "Lead Art Director. I structure vector resources, UI component frameworks, and design review boards for DM Flow.",
    email: "sarah@designmasterylab.com",
    isActive: true,
    skills: ["Typography Mastery", "Figma Design Systems", "Resource Curation", "Vector Layouts"],
    portfolioLinks: [{ label: "Behance Profile", url: "https://behance.net/sarahjenkins" }],
    socialLinks: {
      behance: "https://behance.net/sarahjenkins",
      linkedin: "https://linkedin.com"
    },
    forcedPasswordReset: true, // Will demonstrate the forcing password change screen
    badgesEarned: ["badge_admin"],
    performanceScore: 92,
    activityLevel: 88
  },
  {
    id: "DML003",
    name: "Alex Mercer",
    role: UserRole.MEMBER,
    passwordHash: "dml123",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    banner: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=800&q=80",
    bio: "Senior 3D Artist and Interface Designer. Working with Blender, Spline, and custom isometric layouts.",
    email: "alex@designmasterylab.com",
    isActive: true,
    skills: ["3D Modelling", "Blender", "Isometric Art", "Mobile Interface Design"],
    portfolioLinks: [{ label: "Dribbble Profile", url: "https://dribbble.com/alexmercer" }],
    socialLinks: {
      dribbble: "https://dribbble.com/alexmercer",
      instagram: "https://instagram.com"
    },
    forcedPasswordReset: true, // Member will demonstrate first login password change
    badgesEarned: ["badge_speed_demon"],
    performanceScore: 89,
    activityLevel: 91
  },
  {
    id: "DML004",
    name: "Chloe Zhao",
    role: UserRole.MEMBER,
    passwordHash: "dml123",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
    banner: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80",
    bio: "Visual Identity Specialist. I craft minimalist brand logos, color guidelines, and media kits.",
    email: "chloe@designmasterylab.com",
    isActive: true,
    skills: ["Brand Guidelines", "Adobe Illustrator", "Color Theory", "Keynote Pitching"],
    forcedPasswordReset: false,
    badgesEarned: [],
    performanceScore: 85,
    activityLevel: 82
  }
];

export const SEED_PROJECTS: Project[] = [
  {
    id: "PRJ-201",
    name: "DM Flow Glassmorphism Overhaul",
    description: "Draft, model, and integrate a comprehensive glassmorphism layout engine for DesignMastery_Lab's product workspace. Incorporate soft ambient gradient lines with glowing pink borders #E75480.",
    assignedMembers: ["DML003", "DML004"],
    deadline: "2026-07-15",
    priority: ProjectPriority.URGENT,
    status: ProjectStatus.IN_PROGRESS,
    files: [
      { name: "glassmorphic_concept_v2.psd", size: "142.5 MB", url: "#" },
      { name: "vector_glowing_grids.svg", size: "2.4 MB", url: "#" }
    ],
    comments: [
      {
        id: "comm_1",
        userId: "DML001",
        userName: "Jatin Yogi",
        userAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
        text: "Make sure we focus heavily on CSS backdrop-filter limits to ensure it stays ultra-fluid even on complex mobile viewports.",
        date: "2026-06-20T10:30:00Z"
      },
      {
        id: "comm_2",
        userId: "DML003",
        userName: "Alex Mercer",
        userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
        text: "Agreed. I am testing custom Tailwind configuration tokens to bind the gradients. Will post the PSD links tomorrow.",
        date: "2026-06-21T14:15:00Z"
      }
    ]
  },
  {
    id: "PRJ-202",
    name: "DesignMastery Brand Identity Pack v3",
    description: "Design a clean brand guidelines document featuring our pink neon and cosmic theme presets. Needs high-res icons suitable for multi-scale marketing assets.",
    assignedMembers: ["DML004"],
    deadline: "2026-07-02",
    priority: ProjectPriority.HIGH,
    status: ProjectStatus.IN_PROGRESS,
    files: [
      { name: "BrandBook_DML_v3_draft.pdf", size: "18.1 MB", url: "#" }
    ],
    comments: []
  },
  {
    id: "PRJ-203",
    name: "Isometric 3D Workspace Presets",
    description: "Curated resource set containing 12 high-detail isometric 3D illustrations representing dynamic workspaces. Export to transparent PNG and standard Blender blend files.",
    assignedMembers: ["DML003"],
    deadline: "2026-06-25",
    priority: ProjectPriority.MEDIUM,
    status: ProjectStatus.REVIEW,
    files: [
      { name: "isometric_workspace_blender_pack.zip", size: "210.8 MB", url: "#" },
      { name: "renders_preview_sheet_hq.png", size: "38.2 MB", url: "#" }
    ],
    comments: [
      {
        id: "comm_3",
        userId: "DML002",
        userName: "Sarah Jenkins",
        userAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
        text: "Excellent renders Alex. I will run these through Jatin Yogi for final sign-off before releasing them in our active Resources Library.",
        date: "2026-06-21T18:00:00Z"
      }
    ]
  },
  {
    id: "PRJ-204",
    name: "DesignMastery Landing Page Motion Promos",
    description: "Draft 2 lightweight, energetic motion design teasers (Lottie + JSON formats) demonstrating the concept of 'Converting Idea Into Design'.",
    assignedMembers: ["DML003", "DML001"],
    deadline: "2026-07-29",
    priority: ProjectPriority.LOW,
    status: ProjectStatus.PENDING,
    files: [],
    comments: []
  }
];

export const SEED_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "ann_1",
    title: "🚀 Welcome to the New DM Flow Platform!",
    content: "We are thrilled to officially unveil DM Flow, our bespoke operational hub for DesignMastery_Lab. Hand-built with beautiful Glassmorphism shadows, tailored permission controls, and real-time activity metrics. All projects, raw resources, and feedback threads will live here starting today.",
    isPinned: true,
    links: [
      { label: "Our Wix Portfolio", url: "https://designmasterylab.wixsite.com/portfolio" },
      { label: "Community Guidelines", url: "#" }
    ],
    priority: "High",
    createdBy: "Jatin Yogi",
    date: "2026-06-22T08:00:00Z"
  },
  {
    id: "ann_2",
    title: "⚡ Q3 Brand Assets Release Timeline",
    content: "Sarah is releasing several new templates into the Resource Library next Monday, including premium transparent neon PNGs, editable PSD frames, and high-contrast styling guides. Be sure to download and utilize them on all assigned client screens.",
    isPinned: false,
    priority: "Medium",
    createdBy: "Sarah Jenkins",
    date: "2026-06-21T11:45:00Z"
  }
];

export const SEED_RESOURCES: Resource[] = [
  {
    id: "res_1",
    title: "Futuristic Glow Glass Mockups Kit",
    fileName: "glow_glass_mockups_pack.psd",
    fileSize: "78.4 MB",
    type: "PSD",
    category: "Templates",
    downloadCount: 34,
    uploadedBy: "Sarah Jenkins",
    date: "2026-06-19"
  },
  {
    id: "res_2",
    title: "DesignMastery_Lab official SVG Logo Vectors",
    fileName: "dml_logos_master_vectors.svg",
    fileSize: "1.1 MB",
    type: "SVG",
    category: "Templates",
    downloadCount: 89,
    uploadedBy: "Jatin Yogi",
    date: "2026-06-18"
  },
  {
    id: "res_3",
    title: "Cyber-Neon Ultra Sans Font",
    fileName: "cyber_neon_sans_display.zip",
    fileSize: "4.5 MB",
    type: "ZIP",
    category: "Fonts",
    downloadCount: 41,
    uploadedBy: "Sarah Jenkins",
    date: "2026-06-20"
  },
  {
    id: "res_4",
    title: "High-Contrast Glassmorphism Design Bible",
    fileName: "dml_design_bible_2026.pdf",
    fileSize: "12.8 MB",
    type: "PDF",
    category: "Guides",
    downloadCount: 57,
    uploadedBy: "Jatin Yogi",
    date: "2026-06-15"
  }
];

export const SEED_NOTIFICATIONS: Notification[] = [
  {
    id: "not_1",
    title: "New Project Assigned",
    message: "You have been assigned to 'DM Flow Glassmorphism Overhaul'. Please review requirements.",
    type: NotificationType.PROJECT_UPDATE,
    delivery: [NotificationDelivery.IN_APP, NotificationDelivery.DASHBOARD_POPUP],
    date: "2026-06-22T01:10:00Z",
    senderName: "Sarah Jenkins",
    isRead: false
  },
  {
    id: "not_2",
    title: "Resource Released",
    message: "New 'Futuristic Glow Glass Mockups Kit' uploaded under templates category.",
    type: NotificationType.GENERAL,
    delivery: [NotificationDelivery.IN_APP],
    date: "2026-06-21T15:30:00Z",
    senderName: "Sarah Jenkins",
    isRead: true
  },
  {
    id: "not_3",
    title: "Urgent Security Action",
    message: "All non-admin members are requested to complete their forced password reset profile setup.",
    type: NotificationType.URGENT,
    delivery: [NotificationDelivery.IN_APP, NotificationDelivery.DASHBOARD_POPUP],
    date: "2026-06-22T00:05:00Z",
    senderName: "Jatin Yogi",
    isRead: false
  }
];

export const SEED_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: "chat_1",
    senderId: "DML001",
    senderName: "Jatin Yogi",
    senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    senderRole: UserRole.SUPER_ADMIN,
    recipientId: "ALL",
    text: "Welcome to the global broadcast channel! We'll use this system to share quick insights and align on active daily sprints.",
    date: "2026-06-21T09:00:00Z"
  },
  {
    id: "chat_2",
    senderId: "DML002",
    senderName: "Sarah Jenkins",
    senderAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
    senderRole: UserRole.ADMIN,
    recipientId: "ALL",
    text: "This is super convenient! Awesome design, clean glow border fits perfectly with our aesthetic direction.",
    date: "2026-06-21T09:05:00Z",
    emojis: [{ emoji: "❤️", count: 2, users: ["DML001", "DML003"] }]
  },
  {
    id: "chat_3",
    senderId: "DML003",
    senderName: "Alex Mercer",
    senderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    senderRole: UserRole.MEMBER,
    recipientId: "ALL",
    text: "Checking in! Ready to complete the isometric workspace concepts. Jatin, what priority should we focus on?",
    date: "2026-06-21T09:12:00Z"
  },
  {
    id: "chat_4",
    senderId: "DML001",
    senderName: "Jatin Yogi",
    senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    senderRole: UserRole.SUPER_ADMIN,
    recipientId: "ALL",
    text: "Focus of today is the Glassmorphic mockups. Sarah's Mockups pack has reference examples. Let's make it convert ideas into peak design!",
    date: "2026-06-21T09:15:00Z",
    emojis: [{ emoji: "🔥", count: 3, users: ["DML002", "DML003", "DML004"] }]
  }
];
