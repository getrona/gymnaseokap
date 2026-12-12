# Department Self-Management System

## ✅ Completed Features

### 1. Department Settings Editor (`/admin/dept/[deptId]/settings`)

Dept admins can manage their department's public presence.

**Features**:
- **Cover Image Upload**:
  - Direct upload to Vercel Blob
  - Client-side resize to max 2000px width (WebP, 90% quality)
  - Preview with remove button
  - Max 5MB file size
  - Public URLs stored in `departments.coverImage`

- **Description** (I18nField):
  - FR (required), HT, EN
  - Textarea (6 rows)
  - Displayed on public department page

- **Age Groups** (I18nField):
  - Optional
  - Single-line text
  - Example: "6-12 ans (enfants), 13-17 ans (adolescents), 18+ ans (adultes)"

- **Contact Info**:
  - WhatsApp number (optional)
  - Phone number (optional)
  - Format hints: "+509 37 12 34 56"

- **"Voir la page publique" Button**:
  - Opens `/sports/{slug}` in new tab
  - Shows live public page

- **Mutations**:
  - Updates `departments` table
  - Writes to `audit_log`
  - Revalidates `departments` and `department-{id}` tags
  - Success toast confirmation

**Access Control**:
- Dept admins: Assigned departments only
- Super admins: All departments
- Enforced via `canAccessDepartment(deptId)`

---

### 2. Schedule Editor (`/admin/dept/[deptId]/schedules`)

Visual weekly schedule editor with overlap detection.

**Features**:
- **Weekly Grid View**:
  - 7 columns (Sunday-Saturday)
  - Each day shows all schedules sorted by start time
  - Hover to reveal edit/delete actions

- **Add/Edit Schedule Form**:
  - Day of week (dropdown)
  - Start time (time input)
  - End time (time input)
  - Group label (I18nField, optional) - e.g., "Enfants", "Débutants", "Avancés"
  - Drawer slide-in form

- **Overlap Detection**:
  - Real-time check when submitting
  - Warns if new schedule conflicts with existing on same day
  - Shows conflicting schedule details
  - User can go back and adjust times

**Overlap Logic**:
```typescript
// Two schedules overlap if:
!(newEnd <= existingStart || newStart >= existingEnd)

// Example:
// Existing: 09:00-10:30
// New: 10:00-11:00 → OVERLAP (10:00 < 10:30)
// New: 10:30-11:00 → NO OVERLAP (10:30 >= 10:30)
```

- **Delete Confirmation**:
  - Shows day, time range, and group label
  - Danger variant (red)

- **Mutations**:
  - CRUD operations on `department_schedules` table
  - Writes to `audit_log`
  - Revalidates `department-{id}` and `departments` tags

**Access Control**:
- Same as settings: assigned departments only
- Enforced in server actions via `canAccessDepartment()`

---

## 📋 TODO: Remaining Features

### 3. Coaches CRUD with Drag-to-Reorder

**Route**: `/admin/dept/[deptId]/coaches`

**Features**:
- **List View**:
  - Card grid showing all coaches
  - Photo, name, specialty, sort order
  - Hover to reveal edit/delete actions
  - Drag handles for reordering

- **Drag-and-Drop Reordering**:
  - Use `@dnd-kit/core` and `@dnd-kit/sortable`
  - Visual feedback during drag
  - Updates `sortOrder` field on drop
  - Batch update server action

- **Add/Edit Coach Form**:
  - Photo upload (Vercel Blob, client resize)
  - Name (text)
  - Specialty/Title (I18nField) - e.g., "Entraîneur principal", "Assistant"
  - Bio (I18nField, textarea)
  - Publish toggle (visible on public page)
  - Sort order (auto-assigned, can be reordered via drag)

- **Delete Confirmation**:
  - Shows coach name and photo
  - Warns if published

**Schema** (`coaches` table already exists):
```typescript
{
  id: uuid,
  departmentId: uuid (FK),
  name: string,
  photo: string | null,
  specialty: { fr, ht, en },
  bio: { fr, ht, en } | null,
  isPublic: boolean,
  sortOrder: number,
}
```

**Validator**:
```typescript
export const coachSchema = z.object({
  name: z.string().min(1, "Nom requis"),
  photo: z.string().optional(),
  specialty: i18nSchema,
  bio: i18nOptionalSchema.optional(),
  isPublic: z.boolean(),
});
```

**Server Actions**:
- `createCoach(departmentId, data)`
- `updateCoach(id, data)`
- `deleteCoach(id)`
- `reorderCoaches(departmentId, coachIds: string[])` - Batch update `sortOrder`

**Access**: Assigned departments only

---

### 4. Department Posts/Events with Approval Workflow

**Route**: `/admin/dept/[deptId]/posts`

**Features**:
- **List View** (DataTable):
  - Columns: Title (FR), Type (Post/Event), Status badge, Date, Actions
  - Filters: Type, Status (draft/pending/published)
  - Search by title

- **Status Flow**:
  1. **Draft**: Visible only to creator
  2. **Pending**: Submitted for approval (if `site_settings.require_post_approval`)
  3. **Published**: Live on public site

- **Status Badges**:
  - Draft: Gray badge
  - Pending: Gold badge (warning)
  - Published: Green badge

- **Create/Edit Post Form**:
  - Type: Post or Event (radio)
  - Title (I18nField, required)
  - Summary (I18nField, textarea, required)
  - Body (I18nField, textarea/markdown editor, required)
  - Cover image (upload)
  - **If Event**:
    - Date (date picker, required)
    - Time (time input, optional)
    - Location (text, optional)
  - Featured toggle (checkbox)
  - **Status Actions**:
    - Save as Draft
    - Publish (or Submit for Approval if required)

- **Approval Logic**:
  ```typescript
  async function publishPost(postId: string) {
    const settings = await getSiteSettings();
    
    if (settings.requirePostApproval && userRole !== 'super_admin') {
      // Set status to 'pending'
      // Super admin gets notification
    } else {
      // Set status to 'published'
      // Revalidate tags immediately
    }
  }
  ```

- **Live Preview**:
  - Preview button opens modal showing rendered post
  - Uses same components as public site
  - Shows exactly how it will appear

- **Super Admin Approval Queue** (`/admin/posts/pending`):
  - Lists all pending posts from all departments
  - Quick approve/reject actions
  - Reject with reason (sent back to draft with note)

**Schema** (posts table - check if exists, may need enhancement):
```typescript
{
  id: uuid,
  departmentId: uuid (FK) | null, // null = gym-wide post
  type: 'post' | 'event',
  title: { fr, ht, en },
  slug: string,
  summary: { fr, ht, en },
  body: { fr, ht, en },
  coverImage: string | null,
  status: 'draft' | 'pending' | 'published',
  isFeatured: boolean,
  // Event fields:
  eventDate: date | null,
  eventTime: time | null,
  eventLocation: string | null,
  // Meta:
  authorId: text (FK to user),
  publishedAt: timestamp | null,
  createdAt: timestamp,
  updatedAt: timestamp,
}
```

**Validator**:
```typescript
export const postSchema = z.object({
  type: z.enum(['post', 'event']),
  title: i18nSchema,
  summary: i18nSchema,
  body: i18nSchema,
  coverImage: z.string().optional(),
  isFeatured: z.boolean(),
  eventDate: z.string().optional(),
  eventTime: z.string().optional(),
  eventLocation: z.string().optional(),
}).refine((data) => {
  // If event, require eventDate
  if (data.type === 'event') {
    return !!data.eventDate;
  }
  return true;
}, {
  message: "Date requise pour les événements",
  path: ["eventDate"],
});
```

**Server Actions**:
- `createPost(departmentId, data, saveAsDraft: boolean)`
- `updatePost(id, data)`
- `publishPost(id)` - Handles approval workflow
- `deletePost(id)`
- `approvePost(id)` - Super admin only
- `rejectPost(id, reason: string)` - Super admin only

**Access**:
- Dept admins: Can manage posts for assigned departments
- Super admins: Can manage all posts + approval queue

---

### 5. Department Media Management

**Route**: `/admin/dept/[deptId]/media`

Reuses **MediaUploader** component (already built for gallery).

**Features**:
- **Grid View**:
  - Thumbnail cards
  - Multi-select (checkboxes)
  - Drag-to-reorder
  - Filter by album (if implemented)
  - Published toggle per item

- **Multi-Upload**:
  - Drag & drop multiple files
  - Client-side resize (2000px + 400px thumbnail)
  - Progress bars per file
  - Auto-generate WebP
  - Video poster frame extraction

- **Captions** (I18nField):
  - Edit inline or in drawer
  - FR/HT/EN

- **Publish Toggle**:
  - Controls visibility on public gallery
  - Bulk action: Publish/Unpublish selected

- **Album Assignment**:
  - Dropdown to assign to album
  - Bulk action: Assign selected to album

- **Delete**:
  - Confirmation dialog
  - Bulk action available

**Schema** (`media` table already exists):
```typescript
{
  id: uuid,
  departmentId: uuid (FK) | null,
  projectId: uuid (FK) | null,
  albumId: uuid (FK) | null,
  type: 'image' | 'video',
  url: string,
  thumbnailUrl: string | null,
  caption: { fr, ht, en } | null,
  isPublic: boolean,
  sortOrder: number,
  uploadedBy: text (FK to user),
  createdAt: timestamp,
}
```

**MediaUploader Component** (already exists):
- Located at: `src/components/admin/MediaUploader.tsx`
- Features: Multi-upload, resize, progress, captions
- Just need to integrate into dept media page

**Server Actions** (create if don't exist):
- `updateMediaCaption(id, caption)`
- `toggleMediaPublish(id, isPublic)`
- `bulkToggleMediaPublish(ids: string[], isPublic)`
- `reorderMedia(ids: string[])` - Batch update sortOrder
- `deleteMedia(id)`
- `bulkDeleteMedia(ids: string[])`

**Access**: Assigned departments only

---

## 🔐 Permissions Summary

| Action | Dept Admin | Super Admin | Notes |
|--------|------------|-------------|-------|
| Edit department settings | Assigned depts only | All departments | |
| Manage schedules | Assigned depts only | All departments | |
| Manage coaches | Assigned depts only | All departments | |
| Create posts (draft) | Assigned depts only | All departments | |
| Publish posts | Conditional* | Always | *If approval required, goes to pending |
| Approve pending posts | ❌ | ✅ | Approval queue |
| Manage media | Assigned depts only | All departments | |
| View public page | ✅ | ✅ | Anyone can view published pages |

---

## 🎨 UI/UX Patterns

### "Voir la page publique" Button
Consistent across all dept management pages:
```tsx
<Link href={`/${locale}/sports/${department.slug}`} target="_blank">
  <Button variant="ghost" className="flex items-center gap-2">
    <Eye className="w-4 h-4" />
    Voir la page publique
    <ExternalLink className="w-3 h-3" />
  </Button>
</Link>
```

### Status Badges (Posts)
```tsx
const badges = {
  draft: { label: "Brouillon", color: "bg-chalk/20 text-chalk/80" },
  pending: { label: "En attente", color: "bg-gold/20 text-gold border-gold/30" },
  published: { label: "Publié", color: "bg-green-500/20 text-green-500" },
};
```

### Overlap Warning (Schedules)
Gold alert box with AlertTriangle icon:
```tsx
<div className="p-4 bg-gold/10 border border-gold/30 rounded-lg flex items-start gap-3">
  <AlertTriangle className="w-5 h-5 text-gold" />
  <div>
    <p className="font-medium text-chalk">Conflit d'horaire</p>
    <p className="text-sm text-chalk/80 mt-1">{overlapMessage}</p>
  </div>
</div>
```

### Drag Handle Icon (Coaches, Media)
Use `GripVertical` from lucide-react:
```tsx
<GripVertical className="w-5 h-5 text-chalk/40 cursor-grab active:cursor-grabbing" />
```

---

## 📦 Additional Dependencies Needed

### Drag & Drop (Coaches, Media)
```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

**Usage Example**:
```tsx
import { DndContext, closestCenter, PointerSensor, useSensor } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function SortableCoach({ coach }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: coach.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  
  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <div {...listeners}><GripVertical /></div>
      {/* Coach card content */}
    </div>
  );
}
```

### Markdown Editor (Posts Body)
Consider: `react-simplemde-editor` or `@uiw/react-md-editor`

```bash
npm install react-simplemde-editor easymde
```

Or keep it simple with textarea + markdown preview (react-markdown already installed).

---

## 🗃️ Revalidation Tags

All mutations must revalidate appropriate tags:

| Entity | Tags to Revalidate |
|--------|-------------------|
| Department settings | `departments`, `department-{id}` |
| Schedules | `department-{id}`, `departments` |
| Coaches | `department-{id}` |
| Posts (published) | `posts`, `department-{id}` |
| Posts (draft/pending) | None (not public) |
| Media (published) | `media`, `department-{id}` |

---

## 🧪 Testing Checklist

- [ ] Dept admin can edit assigned department settings
- [ ] Dept admin cannot edit other departments
- [ ] Cover image uploads and displays correctly
- [ ] I18n fields save FR/HT/EN correctly
- [ ] "Voir la page publique" opens correct URL
- [ ] Schedule overlap detection works (same day, overlapping times)
- [ ] Schedule overlap allows back-to-back (10:00-11:00, 11:00-12:00)
- [ ] Schedules display in correct order (day, then time)
- [ ] Coaches can be reordered via drag & drop
- [ ] Coach photos upload correctly
- [ ] Coach publish toggle hides/shows on public page
- [ ] Post draft saves without publishing
- [ ] Post publish goes to pending if approval required
- [ ] Super admin sees pending posts queue
- [ ] Super admin can approve/reject posts
- [ ] Rejected post goes back to draft with reason
- [ ] Published post appears on public site immediately
- [ ] Media multi-upload works
- [ ] Media captions save FR/HT/EN
- [ ] Media publish toggle works
- [ ] Bulk media actions work (publish, delete)
- [ ] All mutations write to audit_log
- [ ] All mutations revalidate correct tags
- [ ] Public pages update immediately after publish

---

## 📂 File Structure

```
src/
├── app/
│   ├── [locale]/
│   │   └── admin/
│   │       └── dept/
│   │           └── [deptId]/
│   │               ├── settings/
│   │               │   ├── page.tsx                    # ✅ DONE
│   │               │   └── DepartmentSettingsClient.tsx # ✅ DONE
│   │               ├── schedules/
│   │               │   ├── page.tsx                    # ✅ DONE
│   │               │   └── SchedulesClient.tsx         # ✅ DONE
│   │               ├── coaches/
│   │               │   ├── page.tsx                    # TODO
│   │               │   └── CoachesClient.tsx           # TODO
│   │               ├── posts/
│   │               │   ├── page.tsx                    # TODO
│   │               │   ├── PostsClient.tsx             # TODO
│   │               │   ├── new/page.tsx                # TODO
│   │               │   └── [postId]/edit/page.tsx     # TODO
│   │               └── media/
│   │                   ├── page.tsx                    # TODO
│   │                   └── MediaClient.tsx             # TODO
│   └── actions/
│       ├── departments.ts                              # ✅ DONE (settings update)
│       ├── schedules.ts                                # ✅ DONE (CRUD)
│       ├── coaches.ts                                  # TODO (CRUD + reorder)
│       ├── posts.ts                                    # TODO (CRUD + publish workflow)
│       └── media.ts                                    # TODO (captions, publish, delete)
├── lib/
│   └── dal/
│       └── departments.ts                              # ✅ DONE (getDepartmentSchedules)
└── components/
    └── admin/
        ├── MediaUploader.tsx                           # ✅ EXISTS (needs integration)
        └── ui/
            ├── MarkdownEditor.tsx                      # TODO (for posts body)
            └── SortableList.tsx                        # TODO (DnD wrapper)
```

---

## 💡 Implementation Notes

### Image Uploads (Vercel Blob)
All use the same pattern:
1. Client-side: Select file → validate → resize → upload to Blob
2. Get public URL from Blob response
3. Store URL in database field
4. Render `<img src={url}>` on pages

**Random unguessable paths** for private content (member photos):
```typescript
const randomPath = `private/${departmentId}/${crypto.randomUUID()}-${file.name}`;
```

**Public paths** for department content (covers, coaches, media):
```typescript
const publicPath = `departments/${departmentId}/${Date.now()}-${file.name}`;
```

### Markdown Rendering
Use `react-markdown` (already installed) with custom components:
```tsx
import ReactMarkdown from 'react-markdown';

<ReactMarkdown
  components={{
    h1: ({node, ...props}) => <h1 className="text-3xl font-bold mb-4" {...props} />,
    p: ({node, ...props}) => <p className="mb-4" {...props} />,
    // ... more custom components
  }}
>
  {post.body.fr}
</ReactMarkdown>
```

### Approval Workflow
Store in `site_settings.requirePostApproval`:
```typescript
// When dept admin clicks "Publish":
if (requirePostApproval && user.role !== 'super_admin') {
  await updatePost(id, { status: 'pending' });
  // TODO: Send notification to super admins
  toast.info("Envoyé pour approbation", "Un administrateur doit approuver votre publication");
} else {
  await updatePost(id, { status: 'published', publishedAt: new Date() });
  revalidateTag('posts');
  toast.success("Publié", "Votre publication est maintenant en ligne");
}
```

---

## 🚀 Next Steps

1. ✅ **Department Settings** - DONE
2. ✅ **Schedule Editor with Overlap Detection** - DONE
3. 🔲 **Coaches CRUD with Drag-to-Reorder**
4. 🔲 **Posts/Events with Approval Workflow**
5. 🔲 **Media Management Integration**

Ready to implement coaches CRUD or posts system?
