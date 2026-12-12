# Sports Pages Documentation

## Overview
Complete implementation of the sports section with:
- `/sports` - Grid view with animated category filter chips
- `/sports/[slug]` - Data-driven department pages with ISR and cache tags

## Features Implemented

### `/sports` Page
- **Hero section** with eyebrow, title, and subtitle
- **Animated filter chips** using Framer Motion `layoutId` for smooth transitions
  - Categories: Tous, Raquette, Ballon, Combat, Autre
  - Spring animation with stiffness: 350, damping: 30
- **Sports grid** with:
  - AnimatePresence for enter/exit animations
  - Hover effects: scale transform + gold glow overlay
  - Category badges
  - Cover images with gradient overlays
  - Responsive: 1 col mobile, 2 cols tablet, 3 cols desktop
- **Dynamic count** showing filtered results
- **Empty state** when no sports match filter

### `/sports/[slug]` Dynamic Page
Complete data-driven template with 8 sections:

1. **DepartmentHero**
   - Full-bleed cinematic hero (60vh, min 400px)
   - Cover image or gradient fallback
   - Optional `colorAccent` tint and text shadow
   - Department name (huge, uppercase, Barlow Condensed)

2. **DepartmentQuickFacts** (bar)
   - Next session (calculated from schedules + current day)
   - Age groups
   - Levels (all levels)
   - Icons: Clock, Users, Award
   - Only renders if data available

3. **DepartmentSchedule**
   - 7-day grid (desktop) or stacked cards (mobile)
   - Today highlighted with gold background
   - Port-au-Prince timezone (UTC-5)
   - Shows day name, sessions with time ranges, group labels (i18n)
   - Empty days show "—"

4. **DepartmentAbout**
   - Prose layout with description (i18n)
   - Only renders if description exists

5. **DepartmentCoaches** (carousel)
   - Photo or initials fallback
   - Name, role (i18n), bio (i18n)
   - Prev/Next buttons + dot indicators
   - Ring decoration on photo
   - Only renders if coaches exist

6. **DepartmentGallery**
   - 2/3/4 column grid (responsive)
   - Thumbnail or full image
   - Click to open lightbox (Modal)
   - Hover zoom effect
   - Only renders if media exists

7. **DepartmentEvents**
   - 3-column grid of upcoming department events
   - Cover image, date, time, title, excerpt
   - Icons: Calendar, Clock
   - Formats dates/times in Port-au-Prince timezone
   - Only renders if events exist

8. **DepartmentJoin**
   - 3-step process (icons + descriptions)
   - WhatsApp button with prefilled message in current language
     - `wa.me/{phone}?text={message}`
     - Message: "Bonjour ! Je suis intéressé(e) par {deptName}..."
   - Call button (tel: link)
   - Note about no online sign-up
   - Always renders

9. **DepartmentNavigation**
   - Previous/Next department links (circular navigation)
   - "All sports" button (center, desktop only)
   - Shows department names

## Data Layer

### New Files
- `src/lib/dal/media.ts`
  - `getPublicMediaForDepartment(departmentId, limit)`
  - `getPublicMediaForProject(projectId, limit)`
  - Full admin CRUD with department access control

### Updated Files
- `src/lib/dal/departments.ts`
  - Added `getPublicDepartmentSlugs()` for `generateStaticParams`
  
- `src/lib/dal/posts.ts`
  - Added `getPublicDepartmentEvents(departmentId, limit)` for department-specific events

## Components

### New Components (10 files)
- `src/components/sports/SportsGrid.tsx` (client, animated filters)
- `src/components/sports/DepartmentHero.tsx`
- `src/components/sports/DepartmentQuickFacts.tsx`
- `src/components/sports/DepartmentSchedule.tsx` (client, timezone calc)
- `src/components/sports/DepartmentAbout.tsx`
- `src/components/sports/DepartmentCoaches.tsx` (client, carousel)
- `src/components/sports/DepartmentGallery.tsx` (client, lightbox)
- `src/components/sports/DepartmentEvents.tsx`
- `src/components/sports/DepartmentJoin.tsx`
- `src/components/sports/DepartmentNavigation.tsx`

### Updated UI Components
- `src/components/ui/Button.tsx`
  - Added `href`, `external`, and `icon` props
  - Renders as `<a>` when `href` provided
  - Both named and default exports for backward compatibility

- `src/components/ui/Container.tsx`
  - Added default export

- `src/components/ui/SectionHeading.tsx`
  - Added `align` prop ("left" | "center")
  - Added `theme` prop ("dark" | "light") for text colors
  - Added default export

- `src/components/ui/Modal.tsx`
  - Renamed `open` prop to `isOpen` for consistency
  - Added text-chalk to title
  - Added default export

## Translations

Added complete translations in FR/HT/EN:

### `sports` namespace
- hero (eyebrow, title, subtitle)
- meta (title, description)
- filters (tous, raquette, ballon, combat, autre)
- count (plural message)
- learnMore, noResults

### `departmentPage` namespace
- quickFacts (nextSession, ageGroups, levels, allLevels)
- schedule (eyebrow, title, today)
- coaches (eyebrow, title)
- gallery (eyebrow, title)
- events (eyebrow, title)
- join (eyebrow, title, subtitle, step1-3, whatsapp, call, note)
- navigation (previous, next, allSports)

## ISR & Caching

Both pages use `unstable_cache` with 1-hour revalidation:

### `/sports`
- Tags: `["departments"]`

### `/sports/[slug]`
- Department: `["departments", "department-{slug}"]`
- Events: `["posts", "department-{departmentId}"]`
- Media: `["media", "department-{departmentId}"]`

Call `revalidateTag("departments")` when admins modify department data.

## SEO

- `/sports` has `generateMetadata` with translated title/description
- `/sports/[slug]` has per-department `generateMetadata` using department name + shortDescription in current locale
- `generateStaticParams` pre-renders all public departments at build time (gracefully handles missing database)

## Responsive Design

- Filter chips wrap on mobile
- Grid: 1 col mobile → 2 tablet → 3/4 desktop
- Schedule: 7-col grid desktop → stacked mobile
- Navigation: hides "All sports" button on mobile
- All tap targets ≥ 44px

## Accessibility

- Semantic HTML (section, button, nav)
- ARIA labels on icon buttons
- Focus rings (gold)
- Reduced motion respected (via Framer Motion)
- Empty alt on decorative images
- Proper heading hierarchy

## Build Output

```
├ ● /[locale]/sports                     1.56 kB         175 kB
├   ├ /fr/sports
├   ├ /ht/sports
├   └ /en/sports
├ ● /[locale]/sports/[slug]              3.07 kB         188 kB
```

All pages successfully built, typecheck passed, 10 tests passing.

## Next Steps

1. Add placeholder images for departments to `public/placeholder/`
2. Seed sample schedules, coaches, and media
3. Test WhatsApp integration with real phone numbers
4. Add department-specific metadata (og:image)
5. Implement department search/filtering on mobile
