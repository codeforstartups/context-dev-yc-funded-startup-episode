# ScrapeFlow — Frontend

The web data API for AI agents. Marketing site + customer dashboard.
Built with **Next.js 14 (App Router, JavaScript)** and **Tailwind CSS**.

## Getting started

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

## Firebase auth setup

Auth (email/password + Google), sessions, and the dashboard guard use Firebase.
Until you add credentials the app still runs — sign-in pages show a
"not configured" notice and the dashboard is previewable.

1. Copy the env template and fill in your Firebase web app keys:
   ```bash
   cp .env.local.example .env.local
   ```
2. In the Firebase console: enable **Email/Password** and **Google** sign-in
   providers (Authentication → Sign-in method).
3. Restart `npm run dev`.

Auth pages: `/login`, `/signup`, `/forgot-password`, `/reset-password`.
Sessions persist in the browser (Firebase local persistence); the dashboard is
protected by `components/auth/RequireAuth.js` and redirects to `/login`.

## Structure

```
frontend/
├── app/
│   ├── layout.js            # root layout + fonts
│   ├── page.js              # landing page
│   ├── pricing/page.js      # pricing tiers (priced under Context.dev)
│   └── dashboard/
│       ├── layout.js        # sidebar shell
│       ├── page.js          # Overview (credits + usage charts)
│       ├── data-apis/       # endpoint playground
│       ├── monitors/        # page-change monitors
│       ├── batches/         # bulk scrape / crawl jobs
│       ├── logo-link/       # one-line logo embed
│       ├── api-keys/        # key management
│       ├── usage/           # usage breakdown
│       └── team/            # members & roles
└── components/
    ├── Logo.js
    ├── landing/             # Navbar, Hero, WebData, ApiShowcase, ...
    └── dashboard/           # Sidebar, StatCard, ChartCard, PageHeader
```

## Notes

- All dashboard data is currently mock/sample data rendered client-side.
  It will be wired to the AWS serverless backend (`../backend`) in the next phase.
- Charts are dependency-free SVG/CSS — no chart library.
