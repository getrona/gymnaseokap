# Data Layer Documentation

## Overview

The data layer follows a strict security model where **authorization is enforced at the DAL level** on every read and write operation. No direct database queries should bypass the DAL.

## Schema Structure

### Authentication (Better Auth)

- **user** - Better Auth user table with extensions:
  - `role`: `super_admin` | `dept_admin`
  - `isActive`: boolean (inactive users cannot log in)
  - `mustChangePassword`: boolean (force password change on next login)
- **session** - Better Auth session management
- **account** - Better Auth account/credential storage
- **verification** - Better Auth email verification tokens
- **department_admins** - Join table: which users manage which departments

### Core Data

- **departments** - Sport departments (Tennis, Basketball, etc.)
- **department_schedules** - Training schedules by day/time
- **coaches** - Coach profiles per department
- **members** - Athlete/member records (ALWAYS PRIVATE)
- **dues_plans** - Annual membership dues by department
- **dues_adjustments** - Discounts/exemptions for specific members
- **dues_payments** - Payment records with audit trail

### Projects & Fundraising

- **projects** - Modernization projects (e.g., Projet Lumière)
- **project_needs** - Required equipment/resources
- **project_phases** - Project milestones
- **project_updates** - Progress updates
- **project_expenses** - Spending records
- **pledges** - Donation pledges (money/equipment/labor)

### Content

- **posts** - News articles and events
- **media** - Photos and videos
- **partners** - Partner organizations
- **timeline_events** - Historical timeline
- **testimonials** - User testimonials
- **team_members** - Volunteer committee members
- **faqs** - Frequently asked questions

### System

- **site_settings** - Single-row settings table
- **contact_messages** - Contact form submissions
- **rate_limits** - Rate limiting for public forms
- **audit_log** - Change tracking for admin actions

## Internationalization (i18n)

All text fields marked with `*` in the requirements are stored as `jsonb` with this structure:

```typescript
{
  fr: "Texte en français",
  ht: "Tèks an kreyòl",
  en: "Text in English"
}
```

French (`fr`) is **required** and serves as the fallback.

## Timestamps & IDs

Every table has:
- `id` - UUID primary key (auto-generated)
- `created_at` - Timestamp with timezone
- `updated_at` - Timestamp with timezone (auto-updated)

## Money Fields

All amounts are stored as **minor units** (cents) with an integer type:
- `amount_minor` - Integer (e.g., 10000 = $100.00 or 10000 HTG)
- `currency` - Enum (`HTG` | `USD`)

**Never add amounts in different currencies without conversion.**

## Member Codes

Auto-generated format: `{DEPT}-{YEAR}-{NUMBER}`
- Example: `TKD-2026-0001` (Taekwondo, 2026, member #1)
- Department code = first 3 letters of slug in uppercase
- Unique across the entire database

## Receipt Numbers

Sequential format per year: `{YEAR}-{NUMBER}`
- Example: `2026-00123`
- Unique across all departments and payment types

## Authorization Model

### Roles

**Super Admin:**
- Full access to all data
- Can create/modify/delete any record
- Can manage users and assign department admins
- Can modify global settings

**Department Admin:**
- Can only access data for assigned departments
- Can manage members, dues, schedules, and coaches for their departments
- Can create/modify department-specific posts
- **Cannot** access other departments' data
- **Cannot** manage global settings or projects

### Permission Functions

Located in `src/lib/auth/permissions.ts`:

```typescript
// Require any authenticated, active user
await requireUser();

// Require super admin role
await requireSuperAdmin();

// Require access to a specific department
await requireDepartmentAccess(departmentId);

// Get all department IDs the current user can access
const deptIds = await getAllowedDepartmentIds(); // ["*"] for super_admin

// Check access without throwing
const canAccess = await canAccessDepartment(departmentId);

// Filter list to accessible departments only
const filtered = await filterAccessibleDepartments(allDeptIds);
```

### DAL Structure

Data Access Layer modules in `src/lib/dal/`:

- `departments.ts` - Department CRUD with access control
- `members.ts` - Member management (PRIVATE, dept-scoped)
- `posts.ts` - News/events with public vs admin queries
- `projects.ts` - Project management (super admin only)

Each DAL function:
1. **Checks authorization** using permission functions
2. Performs the database operation
3. Returns typed results

**Example:**

```typescript
// Public function - no auth, only published data
export async function getPublicPosts() {
  return await db.query.posts.findMany({
    where: and(
      eq(posts.status, "published"),
      lte(posts.publishedAt, new Date())
    ),
  });
}

// Admin function - requires auth and access check
export async function updatePost(id: string, data: Partial<Post>) {
  const post = await getPostByIdForAdmin(id);
  
  if (post.departmentId) {
    await requireDepartmentAccess(post.departmentId);
  } else {
    await requireSuperAdmin();
  }
  
  return await db.update(posts)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(posts.id, id))
    .returning();
}
```

## Database Migrations

Migrations are managed by Drizzle Kit and stored in `src/db/migrations/`.

```bash
# Generate new migration after schema changes
npm run db:generate

# Apply migrations to database
npm run db:migrate
```

**Migration files are SQL** and committed to version control.

## Seeding

The seed script (`src/db/seed.ts`) creates initial data:

- 7 departments (Tennis, Basketball, Volleyball, Football, Boxe, Kickboxing, Taekwondo)
- Projet Lumière with needs and phases
- Sample FAQs
- Default site settings

```bash
npm run db:seed
```

**Run only once per environment.** The script is **not idempotent** and will fail if data already exists.

## Creating the First Admin

```bash
npm run create-admin -- admin@example.com "Admin Name"
```

This generates a super admin with:
- Random temporary password (printed to console)
- `mustChangePassword: true` (forced password change on first login)
- `role: super_admin`
- `isActive: true`

**Save the temporary password immediately** - it is not stored anywhere.

## Testing

Permission tests in `src/lib/auth/permissions.test.ts` verify:

✅ Super admin can access any department  
✅ Dept admin can access assigned departments  
✅ Dept admin **cannot** access other departments  
✅ Inactive users are denied  

```bash
npm run test
```

All tests must pass before committing schema or DAL changes.

## Audit Trail

Every admin create/update/delete should write to `audit_log`:

```typescript
await db.insert(auditLog).values({
  userId: user.id,
  action: "update",
  tableName: "members",
  recordId: member.id,
  diff: { before: oldData, after: newData },
});
```

This is currently **manual** - implement in DAL functions as needed.

## Public vs Private Data

### Always Public (when `is_public = true`)
- Departments
- Coaches
- Schedules
- Posts (when `status = 'published'` and `published_at <= now()`)
- Projects
- Media (when `is_published = true`)
- FAQs, Timeline, Testimonials, Partners

### Always Private
- **Members** (all fields)
- Dues plans, adjustments, payments
- Pledges (unless `show_publicly = true` and not `is_anonymous`)
- Audit log
- Contact messages
- Rate limits

### Admin-Only
- Unpublished posts
- Project expenses (unless `is_public = true`)
- Site settings
- User management

## Rate Limiting

Public forms (contact, pledge) should be rate-limited using `rate_limits` table:

```typescript
const key = `contact:${ipHash}`;
const window = 10 * 60 * 1000; // 10 minutes
const limit = 5;

// Check and increment
const record = await db.query.rateLimits.findFirst({
  where: and(
    eq(rateLimits.key, key),
    gte(rateLimits.windowStart, new Date(Date.now() - window))
  ),
});

if (record && record.count >= limit) {
  throw new Error("Rate limit exceeded");
}
```

Implement in public form handlers.

## Next Steps

- [ ] Implement audit logging in all DAL mutations
- [ ] Add rate limiting to contact and pledge forms
- [ ] Create admin UI for user/department assignment
- [ ] Build member management interface
- [ ] Implement dues payment recording
- [ ] Add receipt generation (PDF)
- [ ] Create project update publishing workflow
- [ ] Build media gallery with upload
- [ ] Implement post approval workflow if `require_post_approval = true`
