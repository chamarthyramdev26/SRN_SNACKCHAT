# SNACKCHAT ~SRN

**BITE INTO THE VIBE.**  
Collection Location: **VIT-AP Main Gate**

A full-stack food ordering platform built with **React + Vite + Tailwind CSS + Framer Motion**, **Node.js + Express.js**, and **Supabase PostgreSQL**.

---

## Project Structure

```text
SNACKCHAT-SRN/
├── client/                  # React + Vite + Tailwind + Framer Motion frontend
├── server/                  # Node.js + Express.js API + production static host
├── supabase/migrations/     # PostgreSQL schema, RLS policies & atomic order ID RPC
├── .env.example             # Environment variables template
├── render.yaml              # Render deployment blueprint
└── package.json
```

---

## Setup Instructions

### 1. Supabase Database Setup
1. Create a new project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and run:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_seed_menu.sql`
3. From **Project Settings → API**, copy:
   - `Project URL` → `SUPABASE_URL`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY` (keep this strictly on the backend!)

### 2. Environment Variables
Copy `.env.example` to `.env` in the project root and fill in:
```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
ADMIN_JWT_SECRET=your-long-random-secret-at-least-32-characters
ESTIMATED_COLLECTION_TIME=
```

### 3. Provision Your First Admin User
There is **no public admin registration**. Create an admin account from the CLI:
```bash
npm --prefix server run seed:admin -- <username> <password-min-8-chars>
```

### 4. Run Locally
In two terminals:
```bash
# Terminal 1: Express API
npm run dev:server

# Terminal 2: Vite Frontend
npm run dev:client
```

### 5. Deploy to Render
1. Push this repository to GitHub (`.env` is gitignored).
2. Create a new **Web Service** on Render (or use `render.yaml` Blueprint).
3. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_JWT_SECRET`, and `CLIENT_ORIGIN` in Render's Environment Variables.
4. Render builds `client/dist` and starts `server/src/index.js`, serving both the API (`/api/*`) and the React app from one service.
