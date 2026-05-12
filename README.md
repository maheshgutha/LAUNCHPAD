# LaunchMind AI — Complete Setup Guide

## 🚀 Project Structure
```
product-launch-ai/
├── backend/     (Node.js + Express + Claude API)
└── frontend/    (React + Vite)
```

---

## ⚙️ Step 1 — Supabase Setup

1. Go to https://supabase.com and create a free project
2. In the SQL Editor, paste and run the entire contents of `backend/supabase/schema.sql`
3. Go to Authentication > Providers and enable **Google OAuth**
4. Copy your Project URL and keys

---

## 🔑 Step 2 — Environment Variables

**Backend** — create `backend/.env`:
```
PORT=5000
ANTHROPIC_API_KEY=sk-ant-...
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...
FRONTEND_URL=http://localhost:5173
```

**Frontend** — create `frontend/.env`:
```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_API_URL=http://localhost:5000
```

---

## 📦 Step 3 — Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

## ▶️ Step 4 — Run the App

Open two terminals:

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Open http://localhost:5173

---

## 🧪 Test the Full Flow

1. Register as a **Startup Founder**
2. Click **New Project**
3. Enter your idea (or use voice input)
4. Watch 20 agents work live in real-time
5. Explore the full dashboard, charts, and reports
6. Try **Debate Room**, **Stress Test**, and **What-If** modes
7. Chat with your **AI Co-Founder**

---

## 🏗️ Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express |
| Database | Supabase (Postgres) |
| Auth | Supabase Auth (Email + Google) |
| AI | Claude claude-sonnet-4-20250514 |
| Charts | Chart.js + react-chartjs-2 |
| Styling | Pure CSS with CSS variables |

---

## 📁 Key Files

- `backend/agents/agents.js` — All 20 AI agents
- `backend/orchestrator/agentOrchestrator.js` — Agent pipeline
- `backend/orchestrator/debateEngine.js` — Agent debates
- `backend/orchestrator/stressTestEngine.js` — Devil's advocate
- `backend/orchestrator/whatIfEngine.js` — What-if simulator
- `backend/supabase/schema.sql` — Full database schema
- `frontend/src/pages/ProjectLive.jsx` — Real-time SSE stream
- `frontend/src/pages/ProjectResults.jsx` — Full results dashboard
- `frontend/src/pages/CoFounder.jsx` — AI Co-Founder chat

---

## 🔥 Unique Features

- ⚔️ **Agent Debate Room** — AI agents argue in real-time
- 💀 **Stress Test Mode** — Devil's advocate kills your idea
- 🔮 **What-If Simulator** — Change variables, see instant impact
- 🧠 **AI Co-Founder** — Persistent memory advisor
- 🏟️ **Battle Arena** — Community votes on best ideas
- 📡 **Idea Feed** — Public stream of startup ideas
- 🎤 **Voice Input** — Speak your idea
- 📊 **Live Dashboard** — Charts, heatmaps, Gantt timeline
"# AI-agents" 
