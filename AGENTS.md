<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# WedPlan

Next.js 16 App Router marketplace for wedding services. Plain JavaScript (`.js`/`.jsx`, no TypeScript), npm (`package-lock.json`).

## Commands

- `npm run dev` / `npm run build` / `npm run start`
- `npm run lint` runs ESLint (`eslint.config.mjs`, flat config). This is the only configured check — there is no test runner or typecheck script.

## Structure & Stack

- `src/app` — App Router. Route groups: `(main)` wraps pages with `Navbar`/`Footer`, `(auth)` hosts `sign-in` and `sign-up`. Path alias `@/*` → `src/*` (`jsconfig.json`).
- `src/components/ui` — shadcn-generated primitives; `src/components/shared` and `src/components/auth` hand-written components.
- shadcn is configured with `style: "base-nova"`, `tsx: false`, RSC enabled; primitives are built on `@base-ui/react`, not Radix. Add components with `npx shadcn@latest add <name>` instead of hand-writing or switching to Radix. `cn` comes from the `cn` package (also re-exported by `src/lib/utils.js`).
- Tailwind v4: no `tailwind.config.*`/PostCSS config. Theme tokens and fonts live in `src/app/globals.css` (`@theme inline`); Turbopack loads CSS through the `@tailwindcss/turbopack` rule in `next.config.mjs`. Prefer the semantic tokens defined there (`primary`, `gold`, `muted-foreground`, etc.).
- `next.config.mjs` enables `cacheComponents` and `partialPrefetching`; follow the Next.js 16 docs in `node_modules/next/dist/docs/` for dynamic/caching APIs.

## Auth & Database

- Better Auth server config `src/lib/auth.js`; browser client `src/lib/auth-client.js`; all `/api/auth/*` requests go through `src/app/api/auth/[...all]/route.js` (`toNextJsHandler`). Use `auth` / `authClient` rather than adding custom session endpoints.
- MongoDB via `mongodb` driver with database hardcoded to `"wedplan"` and Better Auth user collection `"users"`. `src/lib/auth.js` creates the `MongoClient` at module load, so `MONGODB_URI` must be set for the server/auth routes to work.
- Roles: public sign-up is forced to `customer` or `vendor`; `admin` cannot be self-assigned, and role cannot be changed through Better Auth user updates (hook throws `FORBIDDEN`) — update `users.role` directly in MongoDB. Email sign-up also requires a password with both uppercase and lowercase letters (min 6 chars). JWT plugin expires in 1h with `id`, `email`, `role` claims.
- Required env vars in `.env.local` (gitignored): `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_SERVER_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
