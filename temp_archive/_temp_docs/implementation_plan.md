# Smart Bookmark Manager – Implementation Plan

A real-time bookmark manager where users sign in with Google (via Supabase Auth), manage private bookmarks, and see changes reflected instantly across tabs.

**Tech stack:** Next.js 14 (App Router) · Supabase (Auth + Postgres + Realtime) · Tailwind CSS

---

## User Review Required

> [!IMPORTANT]
> **Supabase project setup is required before coding begins.**
> You will need to create a Supabase project (free tier) and provide:
> 1. `NEXT_PUBLIC_SUPABASE_URL`
> 2. `NEXT_PUBLIC_SUPABASE_ANON_KEY`
>
> You will also need to configure **Google OAuth** in:
> - Google Cloud Console → OAuth consent screen + credentials (authorized redirect URI: `https://<your-supabase-ref>.supabase.co/auth/v1/callback`)
> - Supabase Dashboard → Authentication → Providers → Google (paste Client ID & Secret)

> [!IMPORTANT]
> **Deployment target is Vercel.** The app will be deployed there, so you'll need a Vercel account linked to the GitHub repo. Environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) must be set in Vercel → Project Settings → Environment Variables.

---

## Proposed Changes

### 1 · Project Scaffolding

#### [NEW] Next.js App (entire project root)

- Run `npx -y create-next-app@latest ./ --ts --tailwind --eslint --app --src-dir --import-alias "@/*"` inside the workspace
- This gives us: App Router, TypeScript, Tailwind CSS, ESLint, `src/` directory

#### [NEW] [.env.local](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/.env.local)

```env
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>
```

---

### 2 · Supabase Configuration (Dashboard)

#### Database Schema

Run this SQL in Supabase SQL Editor:

```sql
-- Bookmarks table
CREATE TABLE bookmarks (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  url        TEXT NOT NULL,
  title      TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Index for fast per-user queries
CREATE INDEX idx_bookmarks_user_id ON bookmarks(user_id);

-- RLS: users can only access their own bookmarks
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bookmarks"
  ON bookmarks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own bookmarks"
  ON bookmarks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own bookmarks"
  ON bookmarks FOR DELETE
  USING (auth.uid() = user_id);
```

#### Realtime

- Enable Realtime on the `bookmarks` table in Supabase Dashboard → Database → Replication.

#### Google OAuth

- In Supabase Dashboard → Auth → Providers → Google: paste **Client ID** and **Client Secret** from Google Cloud Console.
- In Google Cloud Console, set **Authorized redirect URI** to `https://<ref>.supabase.co/auth/v1/callback`.

---

### 3 · Supabase Client Library

#### [NEW] [supabase.ts](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/src/lib/supabase.ts)

Two client factories:
- `createBrowserClient()` — for client components (uses `@supabase/ssr` `createBrowserClient`)
- `createServerClient()` — for server components / route handlers (uses `@supabase/ssr` `createServerComponentClient` with cookie helpers)

#### [NEW] [middleware.ts](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/src/middleware.ts)

- Refreshes the Supabase auth session on every request using `@supabase/ssr` `createServerClient`
- Redirects unauthenticated users away from protected routes (`/dashboard`)
- Redirects authenticated users away from `/login`

---

### 4 · Auth Callback Route

#### [NEW] [route.ts](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/src/app/auth/callback/route.ts)

- GET handler that exchanges the OAuth `code` for a Supabase session, then redirects to `/dashboard`

---

### 5 · Pages & Components

#### [NEW] [page.tsx](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/src/app/page.tsx) (Landing)

- Hero section with app title, description, and "Sign in with Google" button
- Premium dark UI with gradient accents

#### [NEW] [page.tsx](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/src/app/login/page.tsx) (Login)

- Centered card with Google sign-in button
- Calls `supabase.auth.signInWithOAuth({ provider: 'google' })`

#### [NEW] [layout.tsx](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/src/app/dashboard/layout.tsx) (Dashboard layout)

- Auth-protected layout (server component checks session; redirects if missing)
- Top navbar with user avatar, email, and sign-out button

#### [NEW] [page.tsx](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/src/app/dashboard/page.tsx) (Dashboard)

- Server component loads initial bookmarks via Supabase server client
- Passes data to `<BookmarkManager />` client component

#### [NEW] [BookmarkManager.tsx](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/src/components/BookmarkManager.tsx)

Core client component:
1. **State**: local bookmark array, seeded from server-fetched data
2. **Real-time subscription**: `supabase.channel('bookmarks').on('postgres_changes', ...)` — listens for INSERT and DELETE on the `bookmarks` table filtered by `user_id`
3. **Add form**: URL + Title inputs → inserts row via Supabase client
4. **Bookmark list**: renders cards with title, clickable URL, and delete button
5. **Delete**: `supabase.from('bookmarks').delete().eq('id', id)`

#### [NEW] [AddBookmarkForm.tsx](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/src/components/AddBookmarkForm.tsx)

- Controlled form with URL + Title fields
- Client-side validation (non-empty, valid URL format)
- Submits via Supabase client `insert()`

#### [NEW] [BookmarkCard.tsx](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/src/components/BookmarkCard.tsx)

- Displays bookmark title, URL (truncated), created date
- Delete button with confirmation

#### [NEW] [Navbar.tsx](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/src/components/Navbar.tsx)

- User avatar + email from session
- Sign-out button → `supabase.auth.signOut()` → redirect to `/`

---

### 6 · Styling & Layout

#### [MODIFY] [globals.css](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/src/app/globals.css)

- Dark theme base (slate/gray palette)
- Custom gradient utilities, glass-morphism card styles
- Smooth transitions / micro-animations

#### [MODIFY] [layout.tsx](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/src/app/layout.tsx)

- Configure `<html>` with `dark` class, set metadata (title, description)
- Import Inter font from Google Fonts

---

### 7 · README

#### [NEW] [README.md](file:///c:/Users/mridu/Documents/Projects/Bookmark-Manager/README.md)

Sections:
- Overview & features
- Tech stack
- Setup & local development instructions
- Database setup (SQL)
- Deployment steps
- Problems encountered & solutions

---

## Architecture Diagram

```mermaid
graph LR
    subgraph Client["Browser (Next.js Client Components)"]
        A["Login Page"] -->|signInWithOAuth| B["Supabase Auth"]
        C["BookmarkManager"] -->|INSERT / DELETE| D["Supabase DB"]
        C -->|subscribe| E["Supabase Realtime"]
    end

    subgraph Server["Next.js Server"]
        F["Middleware"] -->|refresh session| B
        G["Dashboard page"] -->|fetch bookmarks| D
        H["Auth Callback"] -->|exchange code| B
    end

    subgraph Supabase
        B
        D["Postgres + RLS"]
        E["Realtime"]
    end

    B -->|redirect| H
    H -->|redirect| G
    E -->|broadcast changes| C
```

---

## File Tree (final)

```
src/
├── app/
│   ├── auth/callback/route.ts
│   ├── dashboard/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── login/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── AddBookmarkForm.tsx
│   ├── BookmarkCard.tsx
│   ├── BookmarkManager.tsx
│   └── Navbar.tsx
├── lib/
│   └── supabase.ts
└── middleware.ts
```

---

## Verification Plan

### Automated Tests

Since this is primarily a Supabase-backed app with OAuth, automated unit testing of auth flows requires mocking Supabase entirely. Instead, we will rely on browser-based testing:

1. **Build check** — `npm run build` must succeed with no errors.
2. **Lint check** — `npm run lint` must pass.

### Browser / Manual Verification

All browser tests will be performed via the browser tool against the locally running dev server (`npm run dev` on port 3000):

| # | Test | Steps | Expected Result |
|---|------|-------|-----------------|
| 1 | **Google Login** | Navigate to `localhost:3000` → click "Sign in with Google" → complete Google OAuth flow | Redirected to `/dashboard` with user avatar/email in navbar |
| 2 | **Add Bookmark** | On `/dashboard`, enter a URL and title → submit | New bookmark card appears in the list |
| 3 | **Delete Bookmark** | Click delete button on a bookmark card | Card is removed from the list |
| 4 | **Real-time Sync** | Open `/dashboard` in two browser tabs → add a bookmark in Tab 1 | Bookmark appears in Tab 2 without refresh |
| 5 | **Privacy** | Sign in with a different Google account → view `/dashboard` | Only that user's bookmarks are visible (no cross-user data) |
| 6 | **Logout** | Click sign-out button in navbar | Redirected to landing page; visiting `/dashboard` redirects to `/login` |
| 7 | **Vercel Deploy** | Visit the live Vercel URL → complete login → add/delete bookmarks | Everything works identically to local |

> [!NOTE]
> Tests 1, 4, 5, and 7 require valid Google OAuth credentials configured in Supabase. The user must provide Supabase project credentials and configure Google OAuth before these tests can run.

### Post-Deploy Verification

After deploying to Vercel:
1. Visit the live URL
2. Sign in with Google
3. Add, view, and delete bookmarks
4. Open two tabs and verify real-time sync
5. Confirm the README is present in the GitHub repo
