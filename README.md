# Gymnase du Champ de Mars - Official Website

Site officiel du Gymnase du Champ de Mars à Cap-Haïtien, Haïti.

## Stack

- **Next.js 15** (App Router) with TypeScript strict mode
- **Tailwind CSS** + custom design system
- **shadcn/ui** (Radix primitives)
- **next-intl** for i18n (FR, HT, EN)
- **Framer Motion** for animations
- **Drizzle ORM** with PostgreSQL (Neon)
- **Better Auth** for authentication
- **Vercel Blob** for file storage
- **Vitest** for testing

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Copy `.env.example` to `.env.local` and fill in the values:
   ```bash
   cp .env.example .env.local
   ```

   Required variables:
   - `DATABASE_URL` - Neon PostgreSQL connection string (pooled)
   - `BETTER_AUTH_SECRET` - Random secret (min 32 chars)
   - `BETTER_AUTH_URL` - Your app URL (`http://localhost:3000` for local)
   - `BLOB_READ_WRITE_TOKEN` - Vercel Blob token
   - `NEXT_PUBLIC_SITE_URL` - Public site URL

3. **Run database migrations:**
   ```bash
   npm run db:migrate
   ```

4. **Seed the database (optional):**
   ```bash
   npm run db:seed
   ```

5. **Start the development server:**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking
- `npm run test` - Run tests with Vitest
- `npm run db:generate` - Generate Drizzle migrations
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed the database
- `npm run create-admin -- <email> <name>` - Create a super admin user

## Data Layer

The project uses a **strict security model** where authorization is enforced at the Data Access Layer (DAL). See [DATA_LAYER.md](./DATA_LAYER.md) for complete documentation.

### Key Concepts

- **29 tables** covering departments, members, dues, projects, posts, media, and system data
- **Better Auth** with email/password (no public signup)
- **Role-based access:** `super_admin` (full access) and `dept_admin` (assigned departments only)
- **i18n fields** stored as `jsonb` with `{fr, ht, en}` structure
- **Money fields** as integer minor units (cents) + currency
- **Member codes** auto-generated: `TKD-2026-0001`
- **Private by default:** Members data is NEVER public

### Authorization

```typescript
import { requireUser, requireSuperAdmin, requireDepartmentAccess } from '@/lib/auth/permissions';

// Every DAL function enforces authorization
export async function updateMember(id: string, data: Partial<Member>) {
  const member = await getMemberById(id);
  await requireDepartmentAccess(member.departmentId); // Throws if unauthorized
  
  return await db.update(members).set(data).where(eq(members.id, id));
}
```

### Database Setup

1. **Create Neon database** (via Vercel Marketplace or directly)
2. **Add `DATABASE_URL`** to `.env.local` (use the **pooled** connection string)
3. **Run migrations:**
   ```bash
   npm run db:migrate
   ```
4. **Seed initial data:**
   ```bash
   npm run db:seed
   ```
5. **Create first admin:**
   ```bash
   npm run create-admin -- admin@example.com "Admin Name"
   ```
   Save the temporary password printed to the console.

### Permission Tests

```bash
npm run test
```

Tests verify:
- ✅ Super admin can access any department
- ✅ Dept admin can access assigned departments
- ✅ Dept admin **cannot** access other departments
- ✅ Inactive users are denied

All 10 tests pass.

## Project Structure

```
src/
├── app/
│   ├── [locale]/          # Localized routes
│   │   ├── (public)/      # Public pages
│   │   └── admin/         # Admin pages
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Global styles
├── components/
│   ├── ui/                # Reusable UI primitives
│   ├── public/            # Public site components
│   └── admin/             # Admin components
├── db/
│   ├── schema.ts          # Database schema
│   ├── migrations/        # Migration files
│   └── seed.ts            # Seed script
├── lib/
│   ├── auth/              # Authentication config
│   ├── dal/               # Data access layer
│   ├── validators/        # Zod schemas
│   └── i18n/              # i18n helpers
└── i18n/
    ├── routing.ts         # i18n routing config
    └── request.ts         # Request config

messages/                  # Translation files
├── fr.json
├── ht.json
└── en.json
```

## Vercel Deployment

1. **Push to GitHub**

2. **Connect to Vercel:**
   - Import your repository
   - Vercel will auto-detect Next.js

3. **Add environment variables:**
   Add all variables from `.env.example` to Vercel project settings

4. **Deploy:**
   ```bash
   git push origin main
   ```

   Vercel will automatically deploy on push.

## Database Setup (Neon)

1. Create a Neon project via Vercel Marketplace
2. Copy the **pooled** connection string
3. Add to `DATABASE_URL` in environment variables
4. Run migrations in Vercel (or locally pointing to production DB)

## Authentication

Authentication uses Better Auth with email + password. No public sign-up - members are added by department admins.

## Content Guidelines

- Use `[À COMPLÉTER]` for placeholder content that needs real data
- Never invent historical facts, dates, names, or statistics
- Respect that the gym belongs to the community/government
- Financial contributions: link to external payment providers only

## Languages

- **French (fr):** Default, required for all content
- **Haitian Creole (ht):** To be reviewed by native speaker
- **English (en):** For diaspora and international visitors

## Design System

See `tailwind.config.ts` for the complete design token system:
- Colors: night, court, line, gold, glow, chalk, haiti-blue, haiti-red
- Typography: Barlow Condensed (display), Inter (body)
- Spacing, borders, shadows follow the "darkness to light" theme

## License

Private project for Gymnase du Champ de Mars.
# gymnaseokap
# gymnaseokap
# gymnaseokap
