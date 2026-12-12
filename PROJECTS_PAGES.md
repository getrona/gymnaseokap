# Projects Pages Documentation

## Overview
Complete implementation of the projects section with Projet Lumière as the flagship #1 conversion page:
- `/projets` - Projects list with cards showing progress
- `/projets/[slug]` - Full project detail pages with all requested features
- `/projet-lumiere` - Redirects to Projet Lumière detail page

## Features Implemented

### `/projets` - Projects List
- Hero section with eyebrow, title, subtitle
- Grid of project cards (responsive: 1/2/3 columns)
- Each card shows:
  - Cover image with "En vedette" badge for featured projects
  - Title, summary
  - Progress bar (raised vs goal)
  - Percentage completed
  - Money formatted with proper currency symbols
- Empty state when no projects
- ISR with 1-hour revalidation, tagged `["projects"]`

### `/projet-lumiere` Redirect
- Server-side redirect to `/projets/projet-lumiere`
- Works for all locales

### `/projets/[slug]` - Project Detail Page
Full conversion-optimized page with 9 sections:

#### 1. **ProjectHero** - Cinematic Hero
- Full-screen hero (min 80vh) with cover image
- Dark gradient overlay
- Huge title (5xl → 8xl, uppercase, Barlow Condensed)
- Summary text
- **Animated progress ring** (SVG with glow effect)
  - Shows percentage in center
  - Smooth 1s animation on mount
  - Gold ring with drop shadow
- Raised vs Goal stats side-by-side
- Last updated date (Port-au-Prince timezone)
- Primary CTA button to `/soutenir?project={slug}`
- Animated scroll indicator at bottom

#### 2. **ProjectProblem** _(Projet Lumière only)_
- 4 icon cards explaining why light matters:
  - Horaires Limités (Clock icon)
  - Sécurité Réduite (Shield icon)  
  - Événements Impossibles (Users icon)
  - Potentiel Inexploité (Zap icon)
- Each card has stat placeholder `[À COMPLÉTER]`
- Hover effects: ring + icon scale

#### 3. **ProjectSolution** _(Projet Lumière only)_
- **Animated SVG energy-flow diagram**:
  - Sun → Solar Panels → Inverter → Batteries → LED Lights
  - Glowing flow lines with animated dash offset
  - Pulsing LED light at the end
  - Labels in current language
  - Drop shadow glow effect
- "Pourquoi Le Solaire ?" explanation text below

#### 4. **ProjectNeeds** - Material Needs
- Grid of need cards (responsive: 1/2/3 columns)
- Each shows:
  - Item name (i18n)
  - Progress bar: pledged / needed
  - Percentage
  - Unit cost estimate (if set)
  - "Je peux fournir ça" button → `/soutenir?need={id}#materiel`
- Auto-hides if no needs

#### 5. **ProjectPhases** - Timeline
- Vertical timeline with alternating left/right layout (desktop)
- Single column with left-side timeline (mobile)
- Status badges:
  - Pending: gray circle
  - In Progress: gold clock
  - Completed: green checkmark
- Shows title, description, target date
- Phase icons centered on timeline
- Auto-hides if no phases

#### 6. **ProjectTransparency** - Updates & Expenses
- Two-column layout (responsive)
- **Updates feed**:
  - Date with calendar icon
  - Title + body (i18n)
  - Most recent first
- **Public expenses table**:
  - Date, description, amount columns
  - Responsive scrollable table
  - Footer with totals by currency (HTG + USD separate)
  - Hover row highlight
- Auto-hides if no updates/expenses

#### 7. **ProjectSupporters** - Wall of Supporters
- Grid of supporter cards (2/3/4 columns)
- Each shows:
  - Avatar: initials or heart icon (anonymous)
  - Name: masked (`J***e`) or "Anonyme"
  - Organization (if not anonymous)
  - Country flag
- Anonymous pledges show heart icon and "?" initials
- Empty state with heart icon
- Auto-hides if no pledges

#### 8. **ProjectShare** - Social Sharing
- Centered share buttons:
  - **WhatsApp** (priority #1)
  - Facebook
  - X/Twitter
  - Copy Link (shows "Copied!" on click)
- All buttons open in new tab
- Custom SVG icons for Facebook and X
- Copy to clipboard with confirmation

#### 9. **ProjectStickyBar** - Mobile Bottom Bar
- Fixed bottom bar (mobile only, hidden on desktop)
- Shows after scrolling past hero (80vh)
- Project title (truncated)
- "Soutenir" CTA button
- Slide-up animation on visibility
- Backdrop blur + semi-transparent background

## Data Layer

### Updated Files
- **src/lib/dal/projects.ts**
  - Added `getPublicProjectSlugs()` for static generation
  - Updated `getPublicProjectBySlug()` to include:
    - `expenses` (filtered by `isPublic: true`)
    - `pledges` (filtered by `showPublicly: true`, limit 50)

### Schema Notes
- Projects have `goalMinor`, `raisedMinor`, `currency`, `raisedUpdatedAt`
- Needs have `quantityNeeded`, `quantityPledged`, `unitCostMinor`
- Expenses have `isPublic` boolean
- Pledges have `showPublicly`, `isAnonymous` booleans
- All i18n fields are `jsonb` with `{fr, ht, en}`

## Components Created (10 files)

1. `ProjectCard.tsx` - Project card for list page
2. `ProjectHero.tsx` - Hero with animated progress ring
3. `ProjectProblem.tsx` - Problem section (Lumière only)
4. `ProjectSolution.tsx` - Animated SVG energy diagram (Lumière only)
5. `ProjectNeeds.tsx` - Material needs grid
6. `ProjectPhases.tsx` - Timeline with status badges
7. `ProjectTransparency.tsx` - Updates feed + expenses table
8. `ProjectSupporters.tsx` - Supporters wall with masking
9. `ProjectShare.tsx` - Social share buttons
10. `ProjectStickyBar.tsx` - Mobile sticky CTA

## Utilities Added
- `formatMoney()` in `src/lib/utils.ts`
  - Converts minor units to major (÷ 100)
  - Uses Intl.NumberFormat with proper currency
  - Falls back to French locale for Haitian Creole
  - Graceful fallback if Intl fails

## Translations

Added complete translations in FR/HT/EN for:

### `projects` namespace
- hero (eyebrow, title, subtitle)
- meta (title, description)
- noProjects

### `projectPage` namespace
- hero (raised, goal, updated, cta)
- problem (eyebrow, title, subtitle, 4 cards)
- solution (eyebrow, title, diagram labels, whySolar)
- needs (eyebrow, title, subtitle, unitCost, cta)
- phases (eyebrow, title, status.{pending/in_progress/completed}, target)
- transparency (eyebrow, title, subtitle, updates, expenses, table headers)
- supporters (eyebrow, title, subtitle, anonymous, empty)
- share (eyebrow, title, subtitle, copyLink, copied)
- stickyBar (cta)

## ISR & Caching

Both pages use `unstable_cache` with 1-hour revalidation:

### `/projets`
- Tags: `["projects"]`

### `/projets/[slug]`
- Tags: `["projects", "project-{slug}"]`

Call `revalidateTag("projects")` when admins modify project data.

## SEO & Open Graph

- `/projets` has `generateMetadata` with translated title/description
- `/projets/[slug]` has per-project `generateMetadata`:
  - Uses project title + summary in current locale
  - OpenGraph images: cover image if set, else `/[locale]/projets/[slug]/og` for dynamic OG (ready for next/og implementation)
- `generateStaticParams` pre-renders all projects (graceful DB failure handling)

## Responsive Design

- Grid layouts: 1 col mobile → 2 tablet → 3/4 desktop
- Hero: larger text on desktop, smaller on mobile
- Timeline: alternating desktop → single column mobile
- Share buttons: wrap on mobile
- Sticky bar: mobile only
- Tables: horizontal scroll on mobile
- All tap targets ≥ 44px

## Accessibility

- Semantic HTML (section, table, button, time)
- ARIA labels on icon buttons
- Focus rings (gold)
- Reduced motion respected (Framer Motion + CSS transitions)
- Proper heading hierarchy
- Empty alt on decorative images
- Table headers with scope

## Animations

- Progress ring: 1s ease-out fill on mount
- Energy diagram: animated dash offset on flow lines, pulsing LED
- Sticky bar: slide-up transform
- Hover effects: scale, ring, background
- Scroll indicator: bounce animation
- All respect `prefers-reduced-motion`

## Security & Privacy

- Supporter names are masked: `J***e` (first + last char only)
- Anonymous pledges show no identifying info
- Email/phone never exposed
- Only `showPublicly: true` pledges rendered
- Only `isPublic: true` expenses rendered

## Missing/TODO (Mentioned in Request)

- **Before/after draggable comparison slider** - Not implemented yet (needs image comparison component)
- **Dynamic Open Graph image** (next/og) - Route handler placeholder ready, needs implementation

## Build Output

```
├ ● /[locale]/projets                      172 B         120 kB
├ ● /[locale]/projets/[slug]             4.38 kB         135 kB
├ ● /[locale]/projet-lumiere               137 B         103 kB
```

All pages successfully built, typecheck passed, 10 tests passing.

## Usage Examples

### Link to project:
```tsx
<Link href="/fr/projets/projet-lumiere">Projet Lumière</Link>
```

### Link with need pre-selected:
```tsx
<Link href="/fr/soutenir?need={needId}#materiel">Support this need</Link>
```

### Revalidate after admin update:
```tsx
revalidateTag("projects");
revalidateTag("project-projet-lumiere");
```

## Next Steps

1. Add comparison slider for before/after images
2. Implement dynamic Open Graph image route handler
3. Add placeholder images for projects to `public/placeholder/`
4. Test sharing on WhatsApp/Facebook/X
5. Add animation for count-up on stats (optional enhancement)
6. Consider adding donation progress celebration (confetti when goal reached)
