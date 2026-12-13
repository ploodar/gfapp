# Our place — shared home hub

The "Glance" layout (2a) from the design handoff, built as a React + TypeScript + Vite
**PWA** (installable, full-screen). It works out of the box in demo mode, and each
integration switches on when you add its key:

| Piece | Without setup | With setup |
|---|---|---|
| To-dos, chores, groceries, notes | Saved in that browser only | **Supabase**: synced live between the tablet and both phones |
| Calendar | Demo events, quick-add saves in-app | **Google Calendar**: reads both of your calendars, quick-add writes to them |
| Weather | Works already (Open-Meteo, no key). Defaults to Salt Lake City; change in Settings | — |

Per-device things (whose view — D / I / D&I — theme, filters) stay on each device, so
the tablet can sit on "D&I" while each phone is set to its owner.

---

## 0. Run it locally (2 minutes)

You need Node 18+.

```bash
npm install
npm run dev        # http://localhost:5173
```

## 1. Host it (free): Vercel, Netlify or Cloudflare Pages

Any static host with HTTPS works (HTTPS is required for installing it as an app and for
Google sign-in). Vercel is the simplest:

1. Push this folder to a new **private** GitHub repo (or skip GitHub: `npm i -g vercel`, then
   run `vercel` in this folder).
2. Go to vercel.com → **Add New → Project** → import the repo. It detects Vite
   (build `npm run build`, output `dist`). Click **Deploy**.
3. You get a URL like `https://our-place-xyz.vercel.app`. Every push redeploys.
4. Environment variables (steps 2 and 3 below) go in **Project → Settings →
   Environment Variables**. Redeploy after adding them, because Vite bakes them in at build time.

(Netlify / Cloudflare Pages are the same: build command `npm run build`, output folder `dist`.)

## 2. Sync between devices: Supabase (free tier)

1. supabase.com → **New project**. Any name, pick a nearby region.
2. **SQL Editor → New query** → paste all of [`supabase.sql`](supabase.sql) → **Run**.
3. **Authentication → Users → Add user → Create new user** for you and for Irene (email +
   password, tick *Auto confirm*).
4. **Authentication → Sign In / Providers** → turn **off** "Allow new users to sign up".
   Now only your two accounts can read or write anything.
5. **Project Settings → API**: copy the **Project URL** and the **anon / publishable key** into
   your host's env vars:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
   (The anon key is meant to be public. Row-level security in `supabase.sql` is what
   protects the data.)
6. Redeploy. Each device shows a one-time sign-in screen and then stays signed in.

Starting fresh: cloud mode starts empty (no demo data). Set names, colours and
calendars in ⚙ Settings once and every device picks them up.

> Free Supabase projects pause after about a week with **no** activity. A wall tablet hitting it
> all day keeps it awake.

## 3. Google Calendar

**Easiest setup:** one Google account signs in per device, and the other calendars are
*shared with* it.

1. **Share calendars** (in Google Calendar on the web → ⚙ → *Settings for my calendars*):
   - Irene shares her calendar with you, with **"Make changes to events"**, and you share yours
     with her the same way (so her phone can see both).
   - Optional: create a shared **"Us"** calendar and share it with each other. Events on it
     show as *Together*. Without one, an event on both your calendars (e.g. you invited
     her) also shows as Together.
2. **Create the OAuth client** at console.cloud.google.com:
   - Create a project (e.g. "Our place").
   - **APIs & Services → Library** → enable **Google Calendar API**.
   - **Google Auth Platform** → *Get started*: app name "Our place", your email,
     audience **External**.
   - **Audience** → click **Publish app** so the status is **In production**. You do *not*
     need to submit for verification for personal use. (In "Testing" mode Google expires
     sign-ins after 7 days, so the wall tablet would need reconnecting weekly.)
   - **Clients → Create client** → *Web application*.
     *Authorized JavaScript origins*: your Vercel URL (e.g. `https://our-place-xyz.vercel.app`)
     and `http://localhost:5173` for local dev. No redirect URIs are needed.
   - Copy the **Client ID** and **Client secret** into Vercel's env vars:
     ```
     VITE_GOOGLE_CLIENT_ID=1234-abc.apps.googleusercontent.com
     GOOGLE_CLIENT_SECRET=GOCSPX-...      # server-only, never prefix with VITE_
     ```
     The secret is used only by the small serverless function in `api/google-token.js`,
     which Vercel deploys automatically. It lets each device keep a long-lived sign-in, so
     the tablet stays connected without anyone tapping it.
3. Redeploy, then on each device open **⚙ Settings → Connect Google Calendar**, approve,
   and pick *Derek's calendar*, *Irene's calendar* and (optionally) *Together calendar* from
   the dropdowns. The mapping syncs to every device. Each device only has to click Connect.

How it behaves: events refresh every 5 minutes and whenever the screen wakes. The "+"
on Today and on the Calendar screen writes to the matching calendar: you → yours,
Irene → hers, Together → the "Us" calendar (or yours with Irene invited).

The first time, Google shows a "Google hasn't verified this app" screen. Click
*Advanced → Go to Our place*. That's expected for a private app.

On Netlify or Cloudflare (no `/api` function), or if the secret isn't set, the app falls
back to browser-only sign-in. That works, but it lasts about an hour unless the browser
renews it silently, so expect occasional "Reconnect" taps. Vercel is recommended for that reason.

> **Notes / Keep:** Google Keep has no API for personal Gmail accounts, so the sticky-note wall
> lives in Supabase with everything else.

## 4. Set up the Surface as a wall display

1. Open your URL in **Edge** → `…` menu → **Apps → Install this site as an app**. It opens
   full-screen with no browser chrome.
2. Windows **Settings → System → Power**: screen never turns off while plugged in. The app
   also requests a screen wake-lock.
3. Optional kiosk: *Settings → Accounts → Other users → Set up a kiosk*, choose Edge, and
   enter the URL in "digital sign / interactive display" mode.
4. Tap the **D&I** avatar in the bottom-right so the tablet shows everything.

On Android phones: open the URL in Chrome → ⋮ → **Add to Home screen / Install app**, then
tap your own avatar (D or I) so it shows your personal view.

---

## Project map

```
src/
  App.tsx           app shell, derived state, theming, chore points/streaks
  store.ts          Supabase realtime store (falls back to localStorage + demo seed)
  gcal.ts           Google Identity Services sign-in + Calendar API read/write
api/google-token.js Vercel function: swaps Google sign-in codes / refresh tokens (holds the secret)
  weather.ts        Open-Meteo current conditions
  theme.ts          design tokens (colours, rooms, cadences, tints)
  derive.ts         "up next" + per-day event helpers
  screens/          Home (Glance), Calendar, Todos, Chores, Groceries, Sheet, Settings, Nav, SignIn
supabase.sql        table + security + realtime
```

Design notes vs. the handoff:
- **Aeonik** isn't included (it's licensed to Pave). Headings use DM Sans. Drop an
  Aeonik `@font-face` into `styles.css` if you buy a licence, and it will be used automatically.
- Added: ⚙ Settings (names, colours, calendar mapping, weather location), prev/next arrows on
  Week and Month (not only Day), a "Today" jump button, a day picker in the Add Event sheet,
  and "Clear done" on To-dos.
- Only the chosen 2a layout is built (bottom nav, Glance home, agenda week, chores grouped by room).

Later ideas from the handoff: push reminders for overdue chores (needs a Supabase Edge
Function + Web Push), and a native Android build reusing this backend.
