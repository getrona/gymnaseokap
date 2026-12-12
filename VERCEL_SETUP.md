# Vercel Production Setup Guide

## Current Status
✅ Site deployed to: https://gymnaseokap.vercel.app/
✅ Middleware configured (redirects / → /fr)
✅ Icon files generated
⚠️  Server errors due to missing database

## Step 1: Create Neon Postgres Database

1. Go to https://vercel.com/getrona/gymnaseokap/stores
2. Click **"Create"** → **"Neon Postgres"**
3. Choose:
   - **Region**: US East (closest to Haiti) or US West
   - **Database name**: `gymnaseokap` (or leave default)
4. Click **"Create & Continue"**
5. Vercel will automatically:
   - Create the database in Neon
   - Add `DATABASE_URL` to your environment variables
   - Add `POSTGRES_*` connection variables

## Step 2: Add Other Environment Variables

Go to https://vercel.com/getrona/gymnaseokap/settings/environment-variables

Add these variables for **Production** environment:

### Required Variables

```bash
# Already added by Neon (verify it exists)
DATABASE_URL=postgresql://...

# Auth Secret (generate new one)
BETTER_AUTH_SECRET=<run: openssl rand -base64 32>

# Auth URL (your production domain)
BETTER_AUTH_URL=https://gymnaseokap.vercel.app

# Site URL (same as above)
NEXT_PUBLIC_SITE_URL=https://gymnaseokap.vercel.app
```

### Generate BETTER_AUTH_SECRET

Run this locally:
```bash
openssl rand -base64 32
```

Copy the output and paste it as the value for `BETTER_AUTH_SECRET`.

### Optional: Vercel Blob Storage (for image uploads)

If you want to enable image uploads in admin:

1. Go to https://vercel.com/getrona/gymnaseokap/stores
2. Click **"Create"** → **"Blob"**
3. Vercel adds `BLOB_READ_WRITE_TOKEN` automatically

For now, you can skip this - the site works without uploads.

## Step 3: Run Database Migrations

After adding environment variables, you need to run migrations to create tables.

### Option A: Run locally with production DATABASE_URL

1. Copy the `DATABASE_URL` from Vercel environment variables
2. Run migrations:

```bash
DATABASE_URL="postgresql://..." npm run db:migrate
```

### Option B: Add migration script to Vercel build (not recommended for first deploy)

We intentionally skip migrations during build to avoid issues. Run manually.

## Step 4: Seed the Database

Create the first super admin user and sample data:

```bash
DATABASE_URL="postgresql://..." npm run db:seed
```

This creates:
- First admin user: `admin@gymnase.ht` / password: `Admin123!` (change immediately)
- Sample departments (Tennis, Basketball, etc.)
- Site settings
- Sample content

## Step 5: Trigger Redeployment

After adding environment variables:

1. Go to https://vercel.com/getrona/gymnaseokap/deployments
2. Click the latest deployment
3. Click **"Redeploy"** → **"Use existing Build Cache"** → **"Redeploy"**

OR simply push a small change:

```bash
git commit --allow-empty -m "Trigger redeploy with env vars"
git push origin main
```

## Step 6: Verify Production Site

Once redeployed, test:

✅ https://gymnaseokap.vercel.app/ → redirects to /fr
✅ https://gymnaseokap.vercel.app/fr → French homepage loads
✅ https://gymnaseokap.vercel.app/fr/sports → Sports page loads
✅ https://gymnaseokap.vercel.app/fr/admin → Admin login page

Login with:
- Email: `admin@gymnase.ht`
- Password: `Admin123!`

**IMPORTANT**: Change the password immediately after first login!

## Step 7: Post-Launch Checklist

- [ ] Database created and migrated
- [ ] Environment variables added
- [ ] Database seeded with first admin
- [ ] Admin login tested
- [ ] Admin password changed from default
- [ ] Public pages loading correctly
- [ ] Contact form tested (optional: add rate limiting)
- [ ] GitHub repository made private (if needed)
- [ ] Custom domain configured (optional)
- [ ] Real icon files uploaded to replace placeholders

## Troubleshooting

### "An error occurred in the Server Components render"

**Cause**: Missing DATABASE_URL or database not migrated.

**Fix**: 
1. Verify DATABASE_URL exists in Vercel env vars
2. Run migrations: `DATABASE_URL="..." npm run db:migrate`
3. Redeploy

### "Failed to connect to database"

**Cause**: DATABASE_URL is incorrect or database doesn't exist.

**Fix**:
1. Check DATABASE_URL format: `postgresql://user:pass@host/db?sslmode=require`
2. Test connection locally: `DATABASE_URL="..." npm run db:seed`
3. Verify Neon database is created and running

### "No admin user found"

**Cause**: Database not seeded.

**Fix**: Run `DATABASE_URL="..." npm run db:seed`

### Pages still showing 500 errors after deployment

**Cause**: Build cache might be using old code.

**Fix**:
1. Go to Vercel deployment
2. Redeploy **without** cache
3. Or change a file and push again

## Development vs Production

**Local Development** (port 3003):
- Uses `.env.local` for DATABASE_URL
- Hot reload enabled
- Detailed error messages

**Production** (Vercel):
- Uses Vercel environment variables
- Error messages hidden (security)
- ISR caching enabled
- Must redeploy for code changes

## Next Steps After Launch

1. **Replace placeholder icons** with professional images
2. **Add real content** via admin dashboard:
   - Upload gym photos to gallery
   - Write history content
   - Add news posts
   - Configure donation links
3. **Add department admins** (not just super admin)
4. **Set up Vercel Blob** for image uploads
5. **Configure custom domain** (optional)
6. **Set up monitoring** (Vercel Analytics, Sentry, etc.)
7. **Add remaining features**:
   - Member management
   - Dues plans CRUD
   - Payment recording
   - Schedule management
   - Coaches CRUD
   - Posts/events approval

## Support

If you encounter issues:
1. Check Vercel deployment logs
2. Check database connection in Neon dashboard
3. Verify all environment variables are set
4. Try redeploying without cache
