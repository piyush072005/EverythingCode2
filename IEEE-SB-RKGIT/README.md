# IEEE SB RKGIT Website

Modern, professional website for **IEEE Student Branch (SB) RKGIT**.

## Tech

- **Frontend**: React (Vite) + Tailwind CSS + Framer Motion
- **Backend**: Node.js (Express) for custom logic
- **DB/Auth**: Supabase (PostgreSQL + Supabase Auth)

## Setup

### 1) Supabase

- Create a Supabase project.
- Run the SQL in `supabase/schema.sql` in the Supabase SQL Editor.
- (Admin access) Mark board members by setting the JWT claim `app_metadata.role = "admin"` for those users. The frontend checks this claim to allow `/admin`, and RLS uses the same claim.

### 2) Frontend env

Create `frontend/.env.local`:

```bash
VITE_SUPABASE_URL="YOUR_SUPABASE_URL"
VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
```

### 3) Install & run

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Backend (optional):

```bash
cd backend
npm install
npm run dev
```

Health check: `GET /api/health` on `http://localhost:5050`.

## Routes

- `/`: Landing page (hero, about, upcoming events)
- `/auth`: Email/password sign in + sign up
- `/profile`: **Protected** profile page
- `/account`: **Protected** member account (membership status + registered events)
- `/admin`: **Admin-only** event CRUD dashboard

