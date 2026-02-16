# Smart Bookmark Manager

A real-time bookmark manager where users sign in with Google (via Supabase Auth), manage private bookmarks, and see changes reflected instantly across tabs.

## Features

- **Google Authentication**: Secure sign-in/out via Supabase Auth.
- **Real-time Sync**: Bookmarks update instantly across all open tabs/devices using Supabase Realtime.
- **Optimistic Updates**: UI updates immediately for a snappy experience.
- **Responsive Design**: Mobile-friendly interface built with Tailwind CSS.
- **Dark Mode**: Sleek dark theme by default.
- **Privacy**: Row Level Security (RLS) ensures users only see their own bookmarks.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, Lucide React (Icons), Sonner (Toasts)
- **Backend**: Supabase (Postgres, Auth, Realtime)
- **Forms**: React Hook Form + Zod

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- A Supabase project created

### 1. Clone the repository

```bash
git clone https://github.com/Mridul-Tilwaliya/Bookmark-Manager.git
cd bookmark-manager
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Supabase

1. Create a new project in [Supabase](https://supabase.com).
2. Go to the **SQL Editor** and run the following script to set up the database:

```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Bookmarks table
CREATE TABLE bookmarks (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  url        TEXT NOT NULL,
  title      TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Index
CREATE INDEX idx_bookmarks_user_id ON bookmarks(user_id);

-- RLS Policies
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bookmarks" ON bookmarks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own bookmarks" ON bookmarks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own bookmarks" ON bookmarks FOR DELETE USING (auth.uid() = user_id);

-- Enable Realtime
alter publication supabase_realtime add table bookmarks;
```

3. Go to **Authentication > Providers** and enable **Google**.
   - You will need to set up OAuth credentials in Google Cloud Console.
   - Set the **Authorized redirect URI** in Google Console to `https://<your-project-ref>.supabase.co/auth/v1/callback`.

### 4. Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

## Deployment

This project is optimized for deployment on **Vercel**.

1. Push your code to GitHub.
2. Import the project in Vercel.
3. Add the `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` environment variables in Vercel Project Settings.
4. Deploy!

## Architectural Decisions

- **Supabase SSR**: Used `@supabase/ssr` for secure cookie-based authentication, supporting Next.js App Router and Server Components.
- **Middleware**: Used to refresh sessions and protect routes (redirecting unauthenticated users from `/dashboard`).
- **Realtime**: Implemented via `supabase.channel` in the client component to listen for database changes.
- **Optimistic UI**: Deletions are reflected immediately in the UI while the request processes, reverting on error.
