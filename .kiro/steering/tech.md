---
inclusion: always
---

# Tech stack and engineering rules

## Stack (do not swap without asking)
- **Next.js (latest stable, App Router) + React + TypeScript `strict`** (no `any`, no `@ts-ignore`).
- **Tailwind CSS** + **shadcn/ui** (Radix) primitives, restyled to our design system. Framer Motion for animation.
- **PostgreSQL** (Neon via the Vercel Marketplace) with **Drizzle ORM** + `drizzle-kit` SQL migrations.
  Use the pooled `DATABASE_URL`. Use the serverless-friendly driver for the provider.
- **Auth: Better Auth** (email + password, Drizzle adapter). No public sign-up.
- **Files: Vercel Blob** using *client uploads* (browser uploads directly to Blob after an authorized
  token route). Never send files through a server function (Vercel request body limit ≈ 4.5 MB).
- **i18n: next-intl**, locale-prefixed routes `/fr`, `/ht`, `/en`; `fr` default. Messages in `messages/{fr,ht,en}.json`.
  `Intl` may not support `ht` formatting: format dates/numbers/currency with the `fr` locale when the UI locale is `ht`.
- Validation: **zod** shared by client forms and server actions. Forms: react-hook-form.
- PDFs: `@react-pdf/renderer` in Node-runtime route handlers. QR codes: `qrcode`.
- Tests: **Vitest** for permissions, dues calculations and other pure logic.
- Hosting: **Vercel**. All config via env vars; keep `.env.example` up to date
  (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BLOB_READ_WRITE_TOKEN`, `NEXT_PUBLIC_SITE_URL`).

## Project structure
- `src/app/[locale]/(public)/…` public site · `src/app/[locale]/admin/…` admin.
- `src/db/schema.ts` (single source of truth for the schema), `src/db/migrations/`, `src/db/seed.ts`.
- `src/lib/auth/` (Better Auth config, `getSession`, `permissions.ts`).
- `src/lib/dal/` **data-access layer**: the ONLY place that queries the database.
- `src/components/ui` (primitives), `src/components/public`, `src/components/admin`.
- `src/lib/validators/` zod schemas · `src/lib/i18n/` helpers.

## Security rules (non-negotiable)
- Authorization is enforced **on the server, in the data-access layer**, on every read and write:
  `requireUser()`, `requireSuperAdmin()`, `requireDepartmentAccess(departmentId)`.
  A `dept_admin` can only touch rows of departments assigned to them. Never trust IDs from the client.
- Do NOT rely on middleware alone for auth. Check in layouts AND in every server action / route handler.
- Public queries only return published/public rows and never member data.
- Public forms: zod validation, honeypot field, Postgres-backed rate limit (per IP hash, e.g. 5 / 10 min).
- Render user Markdown sanitized. Never expose secrets to the client.
- Every admin create/update/delete writes to `audit_log`.

## Data rules
- Translatable fields are `jsonb` `{ fr, ht, en }`; FR required; public site falls back to FR.
- Money: integer minor units + `currency` (`HTG` | `USD`). Never add different currencies together.
- Times: `timestamptz`; display in `America/Port-au-Prince` (Vercel servers run in UTC).
- Soft-delete / void for financial records — never hard-delete payments.

## Caching
- Public pages are statically rendered / ISR and tagged (e.g. `departments`, `projects`, `posts`, `media`,
  `settings`). Every admin mutation calls `revalidateTag` for what it changed, so the public site updates immediately.
- Admin pages are dynamic and never cached.

## Quality bar
- Every data view has loading (skeleton), empty and error states. Error boundary per route segment.
- `npm run typecheck`, `npm run lint`, `npm run test` and `npm run build` must pass after every task.
- Reuse existing components; never create a duplicate. Keep files focused (< ~300 lines).
- When a task is done, reply briefly: what changed, files touched, anything I must do manually. No long recaps.
