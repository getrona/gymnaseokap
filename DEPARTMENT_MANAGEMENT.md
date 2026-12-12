# Department & Member Management System

## ✅ Completed Features

### Department Dashboard (`/admin/dept/[deptId]`)
**Route**: `/[locale]/admin/dept/[deptId]/page.tsx`

Comprehensive department-level dashboard showing:

#### Statistics Cards
- **Active Members**: Count of active members vs total
- **Inactive Members**: Count with suspended members highlighted  
- **Dues Collection**: Current year collection progress with percentage bar
  - Shows: Collected / Expected in HTG or USD
  - Visual progress bar
- **Dues Status Breakdown**: Count by status
  - Payé (green)
  - Partiel (gold)
  - Impayé (gray)
  - En retard (red) - shown after March 31st deadline
  - Exempté (blue) - members with exemption adjustments

#### Quick Actions
- **Ajouter un membre**: Navigate to member creation form
- **Enregistrer un paiement**: Navigate to payment recording form
- **Publier un événement**: Navigate to event creation form

#### Access Control
- **Super admins**: Can access any department
- **Dept admins**: Can only access departments assigned to them via `department_admins` table
- Access enforced at page load via `canAccessDepartment()` DAL guard

---

### Members List (`/admin/dept/[deptId]/members`)
**Route**: `/[locale]/admin/dept/[deptId]/members/page.tsx`

Full-featured member management interface using the reusable `DataTable` component.

#### Table Columns
1. **Photo**: Avatar (uploaded photo or initials in gold circle)
2. **Code**: Member code (font-mono, e.g., `TKD-2026-0001`)
3. **Nom**: First + Last name with phone number below
4. **Âge**: Computed from `dateOfBirth` (shows "—" if null)
5. **Genre**: M / F / Autre
6. **Niveau**: Level or belt rank (shows "—" if null)
7. **Statut**: Active / Inactive / Suspended badge
8. **Cotisation [Year]**: Dues status badge (only for active members)

#### Dues Status Calculation
Real-time calculation per member considering:
- **Base amount**: From `dues_plans` table for current year
- **Adjustments**: 
  - `discount_percent`: Reduces by percentage
  - `discount_fixed`: Reduces by fixed amount
  - `exempt`: Member doesn't owe any dues
- **Payments**: Sum of non-void payments for current year

**Status Logic**:
- **Payé** (green): `paid >= expected`
- **Partiel** (gold): `0 < paid < expected`
- **Impayé** (gray): `paid === 0` and before March 31
- **En retard** (red): `paid === 0` and after March 31
- **Exempté** (blue): Adjustment type is `exempt`

#### Filters
- **Statut**: Active / Inactive / Suspended
- **Cotisation**: Payé / Partiel / Impayé / En retard / Exempté (only if dues plan exists)
- **Genre**: Masculin / Féminin / Autre

#### Search
Real-time search across:
- First name
- Last name
- Member code
- Phone number

#### Actions
Per-row actions:
- **Voir** (Eye icon): Navigate to member profile
- **Modifier** (Edit2 icon): Navigate to edit form

Top bar actions:
- **Modèle CSV** (Download): Downloads CSV template with correct headers
- **Importer CSV** (Upload): Navigate to import page
- **Nouveau membre** (Plus): Navigate to member creation form

#### Bulk Status Change
- Select multiple members (checkboxes - to be implemented in DataTable enhancement)
- Bulk actions appear in gold bar when members selected:
  - **Activer** (UserCheck): Set all to active
  - **Désactiver** (UserX): Set all to inactive
  - **Suspendre** (UserMinus): Set all to suspended (danger variant)
- Confirmation dialog before applying
- Shows success count + fail count in toast

#### CSV Export
- Exports all visible members (after filters/search applied)
- Filename: `membres-[department-name]-[date].csv`
- Includes all columns

---

## 📊 Data Access Layer (DAL)

### New Functions in `src/lib/dal/departments.ts`

#### `getDepartmentById(id: string)`
Returns department by ID after checking access permission.

**Guards**: `requireDepartmentAccess(id)`

---

#### `getDepartmentDashboardStats(departmentId: string)`
Calculates comprehensive stats for department dashboard.

**Returns**:
```typescript
{
  totalMembers: number;
  activeMembers: number;
  inactiveMembers: number;
  suspendedMembers: number;
  currentYearDues: {
    totalExpected: number;      // Sum of expected dues (after adjustments)
    totalCollected: number;     // Sum of payments
    currency: "HTG" | "USD";
    paid: number;               // Count of fully paid members
    partial: number;            // Count of partially paid members
    unpaid: number;             // Count of unpaid members
    overdue: number;            // Count of overdue members (unpaid after March 31)
    exempt: number;             // Count of exempt members
  };
  upcomingEvents: Array<Event>; // TODO: implement when events table exists
}
```

**Algorithm**:
1. Query member counts grouped by status
2. Find current year dues plan for department
3. For each active member:
   - Get adjustment (if any)
   - Calculate expected amount after adjustment
   - Sum payments (non-void only)
   - Determine status (paid/partial/unpaid/overdue/exempt)
   - Aggregate totals

**Guards**: `requireDepartmentAccess(departmentId)`

---

#### `getCurrentYearDuesPlan(departmentId: string)`
Returns the dues plan for current year (or `undefined` if none).

**Guards**: `requireDepartmentAccess(departmentId)`

---

#### `getDepartmentMembers(departmentId: string)`
Returns all members with computed `duesStatus` field.

**Returns**: `Array<Member & { duesStatus?: DuesStatus }>`

Each member gets a `duesStatus` field (only if active):
```typescript
{
  status: "paid" | "partial" | "unpaid" | "overdue" | "exempt";
  amountPaid: number;   // Minor units
  amountDue: number;    // Minor units (after adjustments)
}
```

**Algorithm**:
1. Fetch all members for department
2. If no dues plan, return members without duesStatus
3. Fetch adjustments and payments for current year
4. For each member:
   - If not active, skip dues calculation
   - If exempt adjustment, return status=exempt
   - Apply discount adjustments to expected amount
   - Sum payments
   - Determine status based on amount paid vs expected

**Guards**: `requireDepartmentAccess(departmentId)`

---

## 🛡️ Security & Permissions

### Access Control Flow

1. **Page Load**: `canAccessDepartment(deptId)` check
   - Super admin: Always allowed
   - Dept admin: Check `department_admins` table for assignment

2. **DAL Guards**: Every DAL function calls `requireDepartmentAccess(deptId)`
   - Throws if user doesn't have access
   - Logged in audit log on failure attempt

3. **Server Actions**: Member actions check department access via member lookup
   - Example: `updateMemberStatus()` fetches member, checks `member.departmentId`

### Audit Logging
Every mutation writes to `audit_log`:
- `userId`: Who made the change
- `action`: "create" | "update" | "delete"
- `tableName`: Target table
- `recordId`: Target record ID
- `diff`: JSON with before/after values or change description

---

## 🧮 Dues Calculation Deep Dive

### Base Amount
Defined in `dues_plans` table per department per year:
```sql
departments (id) → dues_plans (department_id, year, amount_minor, currency)
```

### Adjustments
Per-member discounts or exemptions in `dues_adjustments`:
```sql
members (id) → dues_adjustments (member_id, dues_plan_id, type, value, reason)
```

**Types**:
- `discount_percent`: Value is percentage (e.g., 20 = 20% off)
- `discount_fixed`: Value is amount in minor units (e.g., 50000 = 500 HTG off)
- `exempt`: Member pays nothing (value ignored)

**Example Calculation**:
```
Base: 100000 (1000 HTG)
Adjustment: discount_percent, value=20
Expected: 100000 * (1 - 20/100) = 80000 (800 HTG)
```

### Payments
Payments are tracked in `dues_payments`:
```sql
members (id) → dues_payments (member_id, dues_plan_id, amount_minor, paid_on)
```

- Multiple payments allowed (installments)
- Payments are summed per member
- Void payments (`is_void=true`) are excluded
- Each payment has unique `receipt_number` (sequential per year)

### Status Determination
```
IF exempt adjustment:
  status = "exempt"
ELSE:
  expected = base amount (after discounts)
  paid = sum of payments
  
  IF paid >= expected:
    status = "paid"
  ELSE IF paid > 0:
    status = "partial"
  ELSE IF today > March 31 of current year:
    status = "overdue"
  ELSE:
    status = "unpaid"
```

---

## 📋 TODO: Remaining Features

### High Priority

#### 1. Member Add/Edit Form
**Route**: `/[locale]/admin/dept/[deptId]/members/new` and `/[deptId]/members/[memberId]/edit`

**Features**:
- **Auto-generate member code**: `[DEPT_SLUG]-[YEAR]-[SEQ]` (e.g., `TKD-2026-0001`)
- **Guardian fields**: Required when age < 18 (computed from `dateOfBirth`)
- **Phone validation**:
  - Haiti: `+509` followed by 8 digits
  - International: Allow any valid format
- **Duplicate warning**:
  - Check: Same first+last name AND date of birth
  - Check: Same phone number in this department
  - Show warning modal, allow override
- **Photo upload**: Vercel Blob with random unguessable path (never referenced publicly)
- **Status**: Active / Inactive / Suspended (default: Active)
- **Join date**: Defaults to today

**Validator** (`src/lib/validators/admin.ts`):
```typescript
export const memberSchema = z.object({
  firstName: z.string().min(1, "Prénom requis"),
  lastName: z.string().min(1, "Nom requis"),
  gender: z.enum(["male", "female", "other"]).optional(),
  dateOfBirth: z.string().optional(),
  phone: z.string().regex(/^\+509\d{8}$|^\+\d{10,15}$/, "Format invalide").optional(),
  // ... rest of fields
}).refine((data) => {
  // If age < 18, require guardianName and guardianPhone
  if (data.dateOfBirth) {
    const age = calculateAge(data.dateOfBirth);
    if (age < 18) {
      return data.guardianName && data.guardianPhone;
    }
  }
  return true;
}, {
  message: "Informations du tuteur requises pour les mineurs",
  path: ["guardianName"],
});
```

---

#### 2. Member Profile Page
**Route**: `/[locale]/admin/dept/[deptId]/members/[memberId]`

**Sections**:
1. **Header**: Photo, name, member code, status badge, age
2. **Details**: All member fields (read-only)
3. **Notes**: Internal notes (editable inline)
4. **Dues & Payments**: 
   - Current year dues status (amount paid / amount due)
   - Payment history table (date, amount, method, receipt #, recorded by)
   - Quick "Add Payment" button
5. **Actions**:
   - **Modifier** (Edit): Navigate to edit form
   - **Carte de membre** (Download): Generate PDF membership card
   - **Changer de département** (super admin only): Move member modal

**Membership Card PDF** (`@react-pdf/renderer`):
- Department name + logo
- Member photo
- Full name
- Member code (large, bold)
- Current year
- QR code encoding member ID (for future check-in system)
- Border in department's `colorAccent`

---

#### 3. CSV Import
**Route**: `/[locale]/admin/dept/[deptId]/members/import`

**Flow**:
1. **Upload**: Drag & drop or file picker
2. **Preview**: Table showing all rows with validation results
   - Green checkmark: Valid row
   - Red X + error message: Invalid row (hover for details)
3. **Import**: Button to import only valid rows
4. **Results**: Summary (X imported, Y errors) + link to members list

**Validation**:
- Required fields: firstName, lastName
- Phone format (if provided)
- Date format (if provided)
- Duplicate warning (non-blocking)
- Age-based guardian requirement

**Error Handling**:
- Row-level errors stored in state
- User can fix CSV and re-upload
- Or proceed with valid rows only

**Post-Import**:
- Auto-generate member codes
- Set status to "active"
- Set joinDate to today
- Write to audit log (action: "bulk_import", diff: count)

---

#### 4. Super Admin: Move Member to Another Department
**Modal** (opened from member profile if super admin):

**Form**:
- Select new department (dropdown)
- Confirmation message: "Déplacer [Name] de [Old Dept] vers [New Dept] ?"
- Warning: "Les cotisations et paiements resteront liés à l'ancien département"

**Action**:
```typescript
// Server action
export async function moveMemberToDepartment(memberId: string, newDeptId: string) {
  await requireSuperAdmin();
  
  // Update member.departmentId
  // Generate new member code for new department
  // Write to audit log
  // Revalidate both departments
}
```

---

### Medium Priority

#### 5. Payment Recording Form
**Route**: `/[locale]/admin/dept/[deptId]/payments/new`

Quick payment entry:
- Select member (autocomplete search)
- Shows: Current dues status, amount owed
- Amount (minor units), currency (HTG/USD)
- Date paid (defaults to today)
- Payment method (cash, MonCash, Natcash, bank, other)
- Reference (optional, for MonCash/Natcash/bank transactions)
- Notes (optional)
- Auto-generate receipt number (sequential per year)

**Post-Submit**:
- Redirect to member profile with success toast
- Show receipt number

---

#### 6. Receipt PDF Generation
When recording a payment, optionally generate a PDF receipt:
- Gym logo + name
- Receipt # (large, bold)
- Date
- Member: Name, Code
- Amount paid, currency
- Payment method, reference
- Recorded by (admin name)
- "Reçu pour cotisation [Year]"
- QR code encoding receipt # (for verification)

---

#### 7. Department Switcher (Dept Admin with Multiple Departments)
If a dept admin is assigned to multiple departments:
- Show dropdown in top bar next to department name
- Lists all assigned departments
- Current department highlighted
- Click to switch (navigates to that dept's dashboard)

**Super admin**: Can see "All Departments" option, or specific department selector.

---

### Low Priority

#### 8. Bulk Payment Import
Similar to member CSV import, but for payments:
- Template: memberCode, amount, date, method, reference
- Validate member code exists in department
- Preview + import valid rows

---

#### 9. Payment Voiding
Ability to void a payment (soft delete):
- Reason required
- Marks `is_void=true`, stores `void_reason`
- Recalculates member's dues status
- Writes to audit log

---

#### 10. Dues Plan Management
Super admin screen to manage dues plans:
- Create/edit dues plan per department per year
- Set amount, currency, due date, allow installments
- History of past years

---

#### 11. Adjustments Management
Per-member adjustment screen:
- Current year adjustments listed
- Add discount or exemption
- Reason required (free text)
- Shows before/after amount

---

## 🧪 Testing Checklist

- [ ] Dept admin can only see assigned departments
- [ ] Super admin can see all departments
- [ ] Dashboard stats match manual calculation
- [ ] Dues status badges show correct color/label
- [ ] Age calculation is accurate (accounts for month/day)
- [ ] Member search finds by all searchable fields
- [ ] Filters work correctly (status, dues, gender)
- [ ] CSV export includes all visible rows after filtering
- [ ] Bulk status change updates all selected members
- [ ] Duplicate phone warning shows on member form
- [ ] Guardian fields required only when age < 18
- [ ] Member code auto-generated correctly
- [ ] Photo upload stores in Blob with random path
- [ ] Membership card PDF renders correctly
- [ ] Payment recording increments receipt number
- [ ] Payment sums correctly for dues status
- [ ] Overdue status shows only after March 31

---

## 📂 File Structure

```
src/
├── app/
│   ├── [locale]/
│   │   └── admin/
│   │       └── dept/
│   │           └── [deptId]/
│   │               ├── page.tsx                        # Department dashboard
│   │               ├── DepartmentDashboard.tsx         # Client component
│   │               └── members/
│   │                   ├── page.tsx                    # Members list (server)
│   │                   ├── MembersClient.tsx           # Members list (client)
│   │                   ├── new/page.tsx                # TODO: Add member form
│   │                   ├── import/page.tsx             # TODO: CSV import
│   │                   └── [memberId]/
│   │                       ├── page.tsx                # TODO: Member profile
│   │                       └── edit/page.tsx           # TODO: Edit member
│   └── actions/
│       └── members.ts                                  # Member server actions
├── lib/
│   └── dal/
│       └── departments.ts                              # Department + members DAL
└── components/
    └── admin/
        └── ui/
            ├── DataTable.tsx                           # ✅ Reusable table
            ├── FormDrawer.tsx                          # ✅ Reusable drawer
            ├── ConfirmDialog.tsx                       # ✅ Reusable modal
            ├── I18nField.tsx                           # ✅ Reusable i18n input
            ├── Toast.tsx                               # ✅ Toast notifications
            └── ToastProvider.tsx                       # ✅ Toast context
```

---

## 🎯 Key Design Decisions

1. **Dues Calculation is Computed**: Never stored, always calculated on-the-fly from payments + adjustments. This ensures accuracy and simplifies logic.

2. **Member Photos are Private**: Stored in Vercel Blob with random unguessable paths. Never exposed on public pages. Only admins can see.

3. **Soft Delete for Payments**: Payments are voided, never deleted. Receipt numbers never reused. Maintains audit trail.

4. **Member Codes are Immutable**: Once generated, never changed. If member moves departments, a new code is generated.

5. **Dues Plans are Immutable**: Once a dues plan is used (has payments), it cannot be edited. Create new plan for next year.

6. **Adjustments Override Base Amount**: Discounts are applied before status calculation. Exempt overrides everything.

7. **March 31 Deadline Hardcoded**: Can be made configurable per dues plan in future.

8. **Currency Per Payment**: Members can pay in different currencies. Display logic must handle both HTG and USD.

9. **Receipt Numbers are Sequential Per Year**: Format: `[YEAR]-[SEQ]` (e.g., `2026-0001`). Reset every January 1st.

10. **Guardian Fields Required for Minors**: Age computed from `dateOfBirth`. If < 18, `guardianName` and `guardianPhone` are required.
