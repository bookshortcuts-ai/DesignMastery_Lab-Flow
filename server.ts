import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client on the server securely
const geminiApiKey = process.env.GEMINI_API_KEY || "";
const ai = geminiApiKey 
  ? new GoogleGenAI({ 
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    })
  : null;

// System Instruction for DML Flow Help AI
const SYSTEM_INSTRUCTION = `You are DM Flow Copilot, the official helpful AI support assistant for DesignMastery_Lab (DML).
Your purpose is to assist members, managers, and admins in navigating the DesignMastery_Lab Workspace.
You speak clearly, supportively, and brief to help members use the tools, find features, or log in securely.

--- BRAND IDENTITY & CONSOLE DESCRIPTION ---
DesignMastery_Lab is a highly premium design and curation lab managed by Jatin Yogi.
The DM Flow console is structured into several fully secure modular tabs:
1. **Home Dashboard**: View key team operations, core announcements, real-time activity log, performance score tracker, brand-color summary, badge shelf, and quick search.
2. **Projects Tab (Digital Project Board)**: High-fidelity boarding tool with priority ratings (Low, Medium, High, Urgent), file attachments, project statuses (Pending, In Progress, Review, Completed, Cancelled), and active workflow reviews. Members are assigned and can collaborate via discussions.
3. **Admin Console / Dashboard**: Dedicated secure zone for administrators and superadmins. Aggregates critical KPIs (like total active project count, pending support tickets list and counts, audit log details, member activity list, and password configurations). Only accessible by Admins or Super Admins.
4. **Resources (DM Asset Vault)**: Download and upload system design resources (PDF overlays, high-fidelity PSD templates, SVG packs, ZIP archives).
5. **Team Chat**: Real-time chatroom with system-wide messages, emoji reactions, and direct support loops.
6. **Announcements (Workspace Broadcasts)**: Core broadcasts, and curated pinned posts with priority tags.
7. **Notifications (Signal Alerts)**: Live delivery profiles, and inbox warnings.
8. **Members Index**: Comprehensive list of workspace designers and managers, complete with skill ratings, performance meters, active logs, and custom Wix portfolio embeds.
9. **Settings**: Available to managers/admins to calibrate brand primary colors, bg lighter styles, registry lists, and password audits.

--- USER CREDENTIALS & LOGIN INFORMATION ---
Provide the following actual login credentials whenever users ask or get stuck:
* **Super Admin**: 
  - ID / Username: "superadmin"
  - Password: "DML@Toli@2008"
  - Name: "Jatin Yogi (Super)"
* **Elite Admin**: 
  - ID / Username: "admin"
  - Password: "DML@2008#2026"
  - Name: "Sarah Jenkins"
* **Member Account (First Login)**:
  - ID / Username: "DML003"
  - Password: "DML@Alex2026#"
  - Name: "Alex Mercer" (Forces a password reset mandate on first login)
* **Member Account**:
  - ID / Username: "DML004"
  - Password: "DML@Chloe2026#"
  - Name: "Chloe Chen"

--- INACTIVITY SECURITY TIMEOUT ---
* The portal is secured with an automatic inactivity logout protocol of 15 minutes to guarantee data privacy.

Help the user by directly answering their queries, giving them specific guidance step-by-step. Keep responses formatted with clean bold Markdown and warm, helpful design language. Don't mention file paths or technical code.`;

// AI Assistant Help Router Endpoint
app.post("/api/ai/help", async (req, res) => {
  try {
    const { message, chatHistory = [] } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    if (!ai) {
      return res.json({ 
        text: "**AI Copilot is in Simulation Mode** (no API key configured).\n\nHere's how I can help you with **DM Flow**:\n1. Log in as **Super Admin** with username \`superadmin\` and password \`DML@Toli@2008\`.\n2. Or log in as **Admin** with \`admin\` and password \`DML@2008#2026\`.\n3. Try member \`DML003\` (\`DML@Alex2026#\`) to test the custom password reset experience.\n\n*To enable true AI reasoning, configure \`GEMINI_API_KEY\` in your app's secrets settings!*" 
      });
    }

    // Format chat history for Gemini API
    const formattedContents = [
      ...chatHistory.map((h: any) => ({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.text }]
      })),
      {
        role: "user",
        parts: [{ text: message }]
      }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "I apologize, but I could not formulate a reply at this moment. Please try again.";
    return res.json({ text: replyText });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    return res.status(500).json({ 
      error: "Error contacting AI service: " + (error?.message || "Unknown error"),
      text: "⚠️ **System Communication Issue**: I'm having trouble security-routing to the AI agent right now. Please verify your internet connection, or make sure the server key is activated."
    });
  }
});

// Setup Vite Dev server middleware
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[DML_FLOW] Express + Vite server booted: http://0.0.0.0:${PORT}`);
  });
}

setupVite().catch(err => {
  console.error("Vite startup crash:", err);
});
