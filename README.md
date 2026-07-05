# Aaspaas (आसपास) — now wired to a real database

This is no longer a localStorage prototype: accounts, posts, comments,
likes, saves, groups, callback requests, chat, and banners all live in a
real Postgres database on [Supabase](https://supabase.com), with real
authentication, row-level security, and file storage for photos.

**I could not create or test against a live database myself** — my
environment has no network access. Everything below has been written
carefully and syntax-checked, but the actual connection needs to be set up
and tested on your end. If something doesn't behave as expected, paste me
the error and I'll help you fix it.

## 1. Create your Supabase project

1. Go to [supabase.com](https://supabase.com) and sign up (free tier is
   plenty for this).
2. Create a new project. Pick any name/region; save the database password
   it generates somewhere safe (you likely won't need it directly, but
   Supabase asks for it).
3. Wait for the project to finish provisioning (a minute or two).

## 2. Turn off email confirmation

This app collects a **phone number**, not an email, but Supabase Auth is
built around email/password under the hood — so we generate a synthetic
email internally (e.g. `9876543210@aaspaas.local`) from the phone number
you enter. Since that's not a real inbox, you must turn off email
confirmation or nobody will be able to finish signing up:

**Authentication → Providers → Email → turn OFF "Confirm email"** → Save.

## 3. Run the database schema

1. In your Supabase project, open the **SQL Editor**.
2. Paste in the entire contents of `database/schema.sql` from this project
   and run it. This creates every table, security policy, and helper
   function the app needs, plus a `media` storage bucket for photos.
3. Paste in `database/seed.sql` and run it. This loads the 14 demo
   profiles (cooks, tutors, drivers, etc.) plus sample posts, groups, and
   banners, so the app isn't empty on first run. These seed profiles have
   no phone number and can never log in — they're view-only, like before.

Both files are safe to re-run if you need to.

## 4. Connect the app to your project

In your Supabase project, go to **Settings → API** and copy:
- **Project URL**
- **anon public** key (never use the `service_role` key here — that one
  must never appear in frontend code)

Then, in this project folder:

```bash
cp .env.example .env
```

and fill in:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## 5. Install and run

```bash
npm install
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`).

## 6. Create your admin account

Admin access is **a flag on a real account**, not a separate hardcoded
password — the more standard, more secure way real apps do this.

1. Sign up normally through the app with a phone number and password
   you'll remember for admin use (e.g. phone `9999999999`).
2. In the Supabase SQL Editor, run:
   ```sql
   update profiles set is_admin = true where phone = '9999999999';
   ```
3. Go to `/admin` in the app and log in with that same phone number and
   password. You're now in the admin dashboard — and still able to use
   the rest of the app normally as that same account.

## 7. Deploy it on Render so others can try it

The app is a static Vite build, so Render's free **Static Site** hosting
is a good fit — no server to run, just static files on a CDN.

**Push this project to GitHub first** (Render deploys from a Git repo):

```bash
git init
git add .
git commit -m "Aaspaas"
```

Then create a new repo on GitHub and push it there (via the GitHub CLI,
`gh repo create`, or the GitHub website's "create repository" flow, then
`git remote add origin <your-repo-url>` and `git push -u origin main`).

**Then, in Render:**

### Option A — one-click Blueprint (recommended)

This repo includes a `render.yaml` that configures everything, including
the routing rule a single-page app needs (so refreshing `/browse` or
`/profile/:id` doesn't 404).

1. In the [Render Dashboard](https://dashboard.render.com), click **New +
   → Blueprint** and select your GitHub repo.
2. Render reads `render.yaml` and shows you the service it's about to
   create. When prompted, paste in `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` (the same values from your `.env`).
3. Click **Apply**. Render builds and deploys — you'll get a URL like
   `https://aaspaas.onrender.com` to share with friends.

### Option B — manual setup

1. **New + → Static Site**, connect your repo.
2. **Build Command:** `npm install && npm run build`
3. **Publish directory:** `dist`
4. Under **Environment**, add `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` with the same values as your `.env`.
   **Important:** Vite bakes these into the build at build time, so if
   you add or change them after the first deploy, trigger a manual
   redeploy for the change to take effect.
5. Under **Redirects/Rewrites**, add a rule: source `/*`, destination
   `/index.html`, action **Rewrite**. Without this, anything other than
   the homepage will 404 on a hard refresh or direct link.

### After it's live

- Every push to your repo's default branch auto-redeploys.
- Friends testing it will be real accounts in the same Supabase project
  as you — they'll show up in Browse/the feed/Admin just like any other
  registered account.
- If auth ever feels flaky right after deploying, double check the two
  env vars are exactly right in Render's dashboard (typos here are the
  most common cause of "Missing Supabase credentials" errors in
  production, same as locally).

## What actually changed under the hood

- **Real authentication.** Supabase Auth handles password hashing and
  sessions — no more toy obfuscation, no more losing your profile between
  logins.
- **One source of truth.** The 14 demo profiles now live in the same
  `profiles` table as real accounts (flagged `is_seed = true`, no phone,
  can't log in), which is also what fixed the earlier bug where
  registered users weren't findable by others — there's no longer a
  separate client-side mock list to fall out of sync with the real one.
- **Row-level security everywhere.** Guests can read public data (people,
  posts, groups, banners) with no login. Private data — saved posts,
  callback requests, DMs — is only ever readable by the people involved
  (or an admin). Multi-step actions like joining/inviting to a group go
  through Postgres functions rather than raw table writes, so the "only
  the owner can accept requests" rule lives in one place, enforced by the
  database itself, not just the UI.
- **Real file storage.** Profile photos, gallery images, and post images
  upload to a Supabase Storage bucket (compressed client-side first) and
  store a real public URL — no more giant base64 strings.
- **Real-time chat.** New messages arrive via a Supabase Realtime
  subscription instead of polling or (the old) simulated replies.
- **Location stays private.** Your position is still tracked live and
  fuzzed to a coarse point before it's ever written to the database — the
  exact same privacy guarantee as before, just persisted for real now.

## Project structure

```
database/
  schema.sql        tables, RLS policies, RPC functions, storage bucket
  seed.sql          the 14 demo profiles + sample posts/groups/banners
.env.example         copy to .env and fill in your Supabase credentials
render.yaml          Render Blueprint for one-click deployment
src/
  lib/
    supabaseClient.js   the Supabase client, reads .env
    storage.js          image upload helper (compress + upload + public URL)
  context/AppContext.jsx   all data access — auth, profiles, posts, groups,
                            chat (with realtime), requests, banners
  data/mockUsers.js    now just the CATEGORIES/LANGUAGES preset lists —
                        actual seed people live in database/seed.sql
  utils/geo.js         distance calculation + shared fallback location
  utils/image.js       client-side image compression before upload
  components/          Navbar, UserCard, FilterPanel, ProfileForm,
                        DietMark, PostCard, PostComments, PostComposer,
                        BannerCarousel, AuthPromptModal
  pages/               Home, Browse, ProfileDetail, Groups, GroupDetail,
                        Chat, ChatThread, Requests, Saved, MyProfile,
                        Admin, Login, Onboarding
```

## If something doesn't work

Common first checks:
- Did you disable "Confirm email" in step 2? Signup will silently fail to
  log someone in otherwise.
- Did `.env` get filled in and is the dev server restarted after editing
  it? Vite only reads `.env` at startup.
- Did both `schema.sql` and `seed.sql` run without errors in the SQL
  Editor? Check the Table Editor to confirm `profiles` has 14 rows before
  you sign up your first real account.
- Browser console errors from `supabase-js` calls will usually name the
  table/policy involved — that's the fastest way to tell me what's wrong.
