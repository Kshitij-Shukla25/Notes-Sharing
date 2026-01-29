# Notes & Resource Sharing Platform

A clean, modern platform for college students to share academic resources.

## Features
- Upload and organize academic notes
- Search and filter resources
- Preview PDFs in-app
- Clean, minimal UI/UX
- Admin moderation panel

## Quick Start

1. **Setup Supabase:**
   - Create a project at [supabase.com](https://supabase.com)
   - Copy your project URL and API keys
   - Run the SQL schema from `server/database/schema.sql` in your Supabase SQL editor

2. **Configure Environment:**
   - Update `server/.env` with your Supabase credentials:
   ```
   SUPABASE_URL=your-supabase-project-url
   SUPABASE_ANON_KEY=your-supabase-anon-key
   SUPABASE_SERVICE_KEY=your-supabase-service-role-key
   ```

3. **Install dependencies:**
```bash
npm run install-all
```

4. **Start development servers:**
```bash
npm run dev
```

5. **Open http://localhost:3000**

## Tech Stack
- Frontend: React, CSS3
- Backend: Node.js, Express
- Database: Supabase (PostgreSQL)
- File Storage: Local storage
- Authentication: JWT

## Project Structure
```
├── client/          # React frontend
├── server/          # Node.js backend
│   ├── config/      # Supabase configuration
│   ├── services/    # Database services
│   ├── routes/      # API routes
│   └── database/    # SQL schema
├── uploads/         # File storage
└── README.md
```

## Admin Setup
To create an admin user:
1. Register normally through the app
2. In your Supabase dashboard, go to Table Editor > users
3. Find your user and set `is_admin` to `true`