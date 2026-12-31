# WedPlan — Wedding Services Marketplace

A full-stack wedding-planning marketplace where couples discover wedding services and send booking requests to vendors, while vendors manage their listings and bookings and admins moderate the platform.

## Live Links

- **Live Website:** https://wed-plan-client.vercel.app
- **Client Repository:** https://github.com/Ashik756/wed-plan-client
- **Server Repository:** https://github.com/Ashik756/wed-plan-server

> The client expects the Express API from the server repository. Set `NEXT_PUBLIC_SERVER_URL` to the deployed API URL when deploying.

## Features

### Public

- **Home** — hero with static marketplace stats, featured services, browse-by-category section with live service counts, how-it-works, and benefits.
- **Browse Services** — search, category, location, and sort filters synced with the URL, debounced search, price formatting, pagination, skeleton loading, empty and error states. Only approved + active listings appear.
- **Service Details** *(protected)* — image gallery, pricing, vendor card, and a booking request form for customers (event date, location, message). Unauthenticated visitors are redirected to sign in and returned to the service afterwards.
- **Legal pages** — Privacy Policy and Terms of Service.
- **Auth** — email/password sign up and sign in with role selection (`customer` or `vendor`), optional profile photo, Google OAuth, password rules (min 6 chars, uppercase + lowercase), and Terms/Privacy consent.

### Customer Dashboard

- Overview with booking stats, budget estimate, recent requests, and wedding checklist.
- My Bookings list with status tabs, search, and stats; booking details with cancel action for pending requests.
- Profile settings: personal details, partner name, wedding date/location, photo upload, and notification preferences.

### Vendor Dashboard

- Overview with service slots, listing status, pending/accepted booking stats, plan card, and recent requests.
- My Services table with status tabs, search, view dialog, availability toggle, edit, and delete.
- Add/Edit Service form with drag-and-drop multi-image uploader (up to 6 images), cover image selection, reordering, and category/price/location validation. New services start as `pending`; free vendors are limited to 3 active services; editing approved or rejected content resubmits it for approval.
- Booking Requests with accept/reject confirmation dialog and details page.
- Subscription Plans — Free ($0, max 3 active services) and Premium ($49/month, unlimited services) via Stripe Checkout, plus cancel flow.
- Profile settings with business name, bio, location, and contact details.

### Admin Dashboard

- Overview with platform stats, pending approval queue, vendor plan mix, recent transactions, and quick links.
- Manage Users with role tabs, search, pagination, user details, and block/unblock (admins cannot be blocked).
- Manage Services moderation with tabs, search, pagination, review screen, approve/reject, and delete with confirmation.
- Transactions — subscription revenue summary, verified Stripe transaction list, search and status filters.
- Profile settings.

### Payment & Account States

- `/payment/success` polls the server session status until the Stripe webhook marks the subscription completed.
- `/payment/cancel` explains that checkout was cancelled with a retry link.
- `/blocked` informs blocked accounts and prevents dashboard access.
- Sonner toasts for all feedback (no `alert()`); dialogs are used for destructive actions.

### Explicitly Out of Scope

No service reviews/ratings, guest count, booking deposits, platform fees, or forgot-password flow.

## Tech Stack

- **Next.js 16.5** App Router (plain JavaScript / JSX, no TypeScript)
- **React 19** with `cacheComponents` / partial prefetching enabled
- **Tailwind CSS v4** with semantic design tokens in `src/app/globals.css`
- **shadcn/ui** (`base-nova` style) built on **@base-ui/react** primitives
- **Better Auth** with MongoDB adapter, email/password, Google OAuth, and JWT plugin (`1h` expiry, JWKS verified by the Express API)
- **MongoDB** driver
- **Stripe Checkout** subscriptions (server-created; webhook-driven)
- **ImgBB** image uploads via the server proxy
- **Motion** animations, **react-icons** icon library, **sonner** toasts

## Design System

- Warm ivory background `#FAF8F5`, burgundy primary `#722F45`, gold accent `#C9A96E`
- Playfair Display headings + Inter body text
- `max-w-7xl` public layout; 256px sidebar for dashboards with mobile drawer
- Title Case buttons/headings, sentence-case labels/help text
- Currency formatted with `$` and commas; dates as `MMM D, YYYY`

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB database (local or Atlas) shared with the server
- Running WedPlan server (`npm run dev` on `http://localhost:5000`)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill in the values:

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (database `wedplan`, `users` collection) |
| `BETTER_AUTH_SECRET` | Long random secret used by Better Auth |
| `BETTER_AUTH_URL` | Public origin of this Next.js app (`http://localhost:3000` locally) |
| `NEXT_PUBLIC_SERVER_URL` | Express API base URL (`http://localhost:5000` locally) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID (optional) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret (optional) |

For Google sign-in, add `http://localhost:3000/api/auth/callback/google` (and the production equivalent) as an authorized redirect URI in Google Cloud Console.

### 3. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

- `npm run dev` — start dev server (Turbopack)
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run lint` — ESLint (the configured check; there is no test runner)

## Auth, Roles & Database

- Better Auth server config: `src/lib/auth.js`; browser client: `src/lib/auth-client.js`; routes: `src/app/api/auth/[...all]/route.js`.
- Roles are `customer`, `vendor`, `admin`. Public sign-up is forced to `customer` or `vendor`; `admin` cannot be self-assigned. Role, block status, and subscription fields cannot be changed through Better Auth user updates or the profile API.
- Customer/vendor JWT is requested from `/api/auth/token` and sent as `Authorization: Bearer <token>` to the Express API (`src/lib/api.js`).
- Server-side route guards live in `src/lib/session.js` (`getCurrentUser`, `requireUser`, `requireRole`) and are called from server page components before rendering dashboards, service details, and payment pages. Blocked users are redirected to `/blocked`.

### Creating an Admin

Register a normal account, then update its role directly in MongoDB:

```js
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

## Project Structure

```text
src/
  app/
    (main)/          Public pages: home, services, service details, privacy, terms
    (auth)/          sign-in, sign-up
    dashboard/       customer, vendor, admin dashboards + /dashboard role redirect
    payment/         success, cancel
    blocked/         blocked account page
    api/auth/[...all] Better Auth handler
  components/
    ui/              shadcn/base-ui primitives
    shared/          Navbar, Footer, Logo, ServiceCard, StatusBadge, UserAvatar, ConfirmDialog
    home/            HomePage
    services/        BrowseServices, ServiceDetailsView
    auth/            AuthLayout, AuthForm
    dashboard/       DashboardShell, Shared widgets, role feature folders
    payment/         PaymentSuccessView
  lib/               auth, auth-client, session, mongodb, api, format, utils
```

## Stripe & ImgBB

- The client redirects vendors to the Stripe Checkout URL returned by `POST /api/subscription/checkout`; premium activation is confirmed by the server's verified Stripe webhook, not by the client.
- Image uploads are read as data URLs in the browser and posted with the user's JWT to `POST /api/upload` on the server, which forwards them to ImgBB.

## Deployment

Deploy to Vercel (or any Next.js host) with these environment variables configured:

- `MONGODB_URI`
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL` (deployed client origin)
- `NEXT_PUBLIC_SERVER_URL` (deployed Express API origin)
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (if Google sign-in is enabled)

Ensure the server's `CLIENT_URL` includes the deployed client origin and the server's `BETTER_AUTH_URL` matches this app's origin so JWT/JWKS verification works.
