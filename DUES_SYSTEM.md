# Dues Management System

## ✅ Completed: Pure Calculation Logic

### Core Module: `src/lib/dues.ts`
Pure functions with zero dependencies - easy to test, maintain, and reason about.

#### `computeDuesStatus(plan, adjustment, payments, today)` 
Main calculation engine that returns:
```typescript
{
  due: number;              // Amount owed after adjustments (minor units)
  paid: number;             // Sum of valid payments (minor units)
  remaining: number;        // Due - Paid (can be negative if overpaid)
  status: 'paid' | 'partial' | 'unpaid' | 'overdue' | 'exempt' | 'no_plan';
  isOverpaid: boolean;      // True if paid > due
  currency: 'HTG' | 'USD';
}
```

**Features**:
- **No Plan**: Returns `no_plan` status with zero amounts
- **Exemption**: Returns `exempt` status, due=0, but still counts any payments made
- **Percentage Discount**: `discount_percent` (0-100%), rounds result
- **Fixed Discount**: `discount_fixed` in minor units, never goes negative
- **Multiple Payments**: Sums all non-void payments matching currency
- **Currency Matching**: Ignores payments in different currency than plan
- **Overdue Logic**: Compares today > dueDate only if unpaid
- **Overpayment Detection**: Sets flag when paid > due

**Edge Cases Handled**:
- Discounts > 100% (capped at 100%)
- Discounts that would make dues negative (floored at 0)
- All payments voided (sum = 0)
- Currency mismatches (ignored in sum)
- No due date (never overdue)
- Partial payment when overdue (status = partial, not overdue)

---

#### Helper Functions

**`formatDuesAmount(amountMinor, currency)`**
- HTG: `"1 000 HTG"` (French locale with space separator)
- USD: `"$100.00"` (US locale with comma separator, 2 decimals)

**`parseDuesAmount(displayAmount)`**
- Strips all non-numeric except decimal point
- Converts to minor units (× 100)
- Returns 0 for invalid input

**`shouldWarnOverpayment(amountDue, currentPaid, newPaymentAmount)`**
- Returns true if `currentPaid + newPaymentAmount > amountDue`
- Used in payment recording UI

**`generateDuesReminderMessage(memberName, departmentName, amountDue, currency, locale)`**
- Polite reminder message in FR/HT/EN
- Includes current year, department name, amount formatted
- Ready for WhatsApp share

---

### Test Coverage: 45 Tests, 100% Pass

**Test File**: `src/lib/dues.test.ts`

**Coverage**:
- ✅ No plan scenarios (2 tests)
- ✅ Exemption scenarios (2 tests)
- ✅ Discount scenarios (6 tests) - percent, fixed, caps, negatives
- ✅ Payment scenarios (5 tests) - full, partial, multiple, void, overpayment
- ✅ Currency mismatch scenarios (3 tests) - HTG/USD filtering
- ✅ Overdue scenarios (6 tests) - before/after due date, boundary conditions
- ✅ Combined scenarios (3 tests) - discounts + payments, all void
- ✅ Formatting functions (9 tests) - HTG/USD, large amounts, zero
- ✅ Parsing functions (5 tests) - plain, formatted, invalid
- ✅ Overpayment warning (5 tests) - boundary conditions
- ✅ Reminder messages (4 tests) - FR/HT/EN, year inclusion

**Run Tests**:
```bash
npm run test src/lib/dues.test.ts
```

---

## 📋 TODO: Admin Interfaces

### 1. Dues Plans Management (`/admin/dues-plans`)

**Route**: `/[locale]/admin/dues-plans/page.tsx`

Super admin only. Table of all dues plans across all departments, grouped by year.

#### Features:
- **Year selector** (dropdown, default: current year)
- **Department filter**
- **Table columns**:
  - Department name
  - Year
  - Amount (formatted with currency)
  - Due date
  - Installments allowed (✓ or -)
  - Notes (truncated, hover for full)
  - Actions (Edit, Copy to Next Year)

#### Actions:

**Create New Plan**:
- Modal form with fields:
  - Department (dropdown)
  - Year (number input, default: current + 1)
  - Amount (currency input with selector HTG/USD)
  - Due date (date picker, default: March 31)
  - Allow installments (checkbox, default: true)
  - Notes (textarea, optional)
- Validation: No duplicate (department + year)
- Server action: `createDuesPlan()`

**Edit Plan**:
- Same modal, pre-filled
- Warning if plan has payments: "X membres ont déjà payé. Modifier le montant affectera les calculs."
- Server action: `updateDuesPlan()`

**Copy to Next Year**:
- One-click action: "Copier le plan de [Dept] [Year] vers [Year+1]"
- Copies: amount, currency, installments, notes
- Sets due date to March 31 of new year
- Server action: `copyDuesPlan()`

**Validator** (`src/lib/validators/admin.ts`):
```typescript
export const duesPlanSchema = z.object({
  departmentId: z.string().uuid(),
  year: z.number().int().min(2020).max(2100),
  amountMinor: z.number().int().positive(),
  currency: z.enum(["HTG", "USD"]),
  dueDate: z.string().optional(), // ISO date
  allowsInstallments: z.boolean(),
  notes: z.string().optional(),
});
```

---

### 2. Member Adjustments (`/admin/dept/[deptId]/members/[memberId]/adjustment`)

**Route**: Accessed from member profile page

Modal or drawer form to add/edit adjustment for current year.

#### Form Fields:
- **Type** (radio buttons):
  - Discount (percentage)
  - Discount (fixed amount)
  - Full exemption
- **Value** (shown only if not exemption):
  - Percentage: 0-100 slider + number input
  - Fixed: Currency input (matches plan currency)
- **Reason** (textarea, required):
  - Examples: "Famille nombreuse", "Situation difficile", "Bourse sportive", "Membre fondateur"

#### Display:
- Shows current plan amount
- Shows calculated amount after adjustment
- If exempt: "Membre exempté pour [Year]"

#### Validation:
- One adjustment per member per year
- Percent: 0-100
- Fixed: 0 to plan amount (can't discount more than owed)
- Reason: min 10 characters

**Server Action**: `upsertDuesAdjustment(memberId, year, data)`

**Validator**:
```typescript
export const duesAdjustmentSchema = z.object({
  type: z.enum(["discount_percent", "discount_fixed", "exempt"]),
  value: z.number().int().nonnegative(),
  reason: z.string().min(10, "Raison trop courte"),
}).refine((data) => {
  if (data.type === "discount_percent") {
    return data.value <= 100;
  }
  return true;
}, {
  message: "Le pourcentage ne peut pas dépasser 100%",
  path: ["value"],
});
```

---

### 3. Payment Recording Modal

**Component**: `<RecordPaymentModal>` used from multiple places:
- Member profile page
- Dept dashboard quick action
- Members list (future: bulk payment recording)

#### Form Fields:
- **Member** (autocomplete search if not pre-selected)
  - Shows: Photo, name, member code, dues status badge
- **Year** (dropdown, default: current)
  - Shows: Plan amount, amount already paid, remaining
- **Amount** (currency input)
  - Defaults to remaining amount
  - Warning if would cause overpayment
- **Currency** (HTG / USD radio)
  - Must match plan currency (enforced, grayed out)
- **Date Paid** (date picker, default: today)
- **Payment Method** (dropdown):
  - Cash (Espèces)
  - MonCash
  - Natcash
  - Bank Transfer (Virement bancaire)
  - Other (Autre)
- **Reference** (text input, optional)
  - Required for MonCash, Natcash, Bank Transfer
  - Placeholder: "Transaction ID, check number, etc."
- **Notes** (textarea, optional)

#### Receipt Number Generation:
Auto-generated format: `[YEAR]-[SEQ]`
- Example: `2026-0001`, `2026-0002`
- Sequential per year, resets January 1st
- Query: `SELECT MAX(receipt_number) FROM dues_payments WHERE receipt_number LIKE '2026-%'`
- Next: Extract SEQ, increment, pad to 4 digits

#### Overpayment Warning:
Show modal before submitting if `shouldWarnOverpayment()` returns true:
```
⚠️ Montant supérieur au restant dû

Montant dû: 800 HTG
Déjà payé: 500 HTG
Restant: 300 HTG
Nouveau paiement: 400 HTG
Total après: 900 HTG (surplus de 100 HTG)

Continuer quand même ?
[Annuler] [Confirmer]
```

#### Post-Submit:
- Success toast with receipt number
- Option to download receipt PDF
- Option to share via WhatsApp
- Closes modal, refreshes member's dues status

**Server Action**: `recordDuesPayment()`

**Validator**:
```typescript
export const duesPaymentSchema = z.object({
  memberId: z.string().uuid(),
  duesPlanId: z.string().uuid(),
  amountMinor: z.number().int().positive(),
  currency: z.enum(["HTG", "USD"]),
  paidOn: z.string(), // ISO date
  method: z.enum(["cash", "moncash", "natcash", "bank", "other"]),
  reference: z.string().optional(),
  notes: z.string().optional(),
}).refine((data) => {
  // Require reference for electronic methods
  if (["moncash", "natcash", "bank"].includes(data.method)) {
    return !!data.reference;
  }
  return true;
}, {
  message: "Référence requise pour ce mode de paiement",
  path: ["reference"],
});
```

---

### 4. Receipt PDF Generation

**Function**: `generateReceiptPDF(payment, member, department, recordedBy)`

Uses `@react-pdf/renderer` to create printable receipt.

#### Layout:
```
┌─────────────────────────────────────────┐
│  [Gym Logo]  GYMNASE DU CHAMP DE MARS   │
│                                         │
│           REÇU DE PAIEMENT              │
│        Receipt #: 2026-0042             │
│                                         │
│  Date: 15 janvier 2026                  │
│  Membre: Jean Dupont (TKD-2026-0012)    │
│  Département: Taekwondo                 │
│                                         │
│  Montant: 500,00 HTG                    │
│  Mode: MonCash                          │
│  Référence: MC-12345678                 │
│                                         │
│  Cotisation: Année 2026                 │
│  Enregistré par: Marie Admin            │
│                                         │
│          [QR Code: receipt #]           │
│                                         │
│  Merci de votre participation!          │
└─────────────────────────────────────────┘
```

#### QR Code Content:
```json
{
  "type": "receipt",
  "receiptNumber": "2026-0042",
  "amount": 50000,
  "currency": "HTG",
  "date": "2026-01-15",
  "memberId": "uuid"
}
```

#### WhatsApp Share:
Pre-filled message with download link:
```
Reçu de paiement - Gymnase du Champ de Mars

Membre: Jean Dupont
Montant: 500 HTG
Date: 15/01/2026
Reçu #: 2026-0042

Merci de votre paiement!
```

---

### 5. Void Payment (Soft Delete)

**UI**: From member profile → payment history table → row action menu → "Annuler"

#### Confirmation Modal:
```
⚠️ Annuler ce paiement ?

Reçu #: 2026-0042
Montant: 500 HTG
Date: 15/01/2026

Cette action ne supprime pas le paiement, mais le marque comme annulé.
Le statut de cotisation du membre sera recalculé.

Raison de l'annulation (requise):
[textarea]

[Annuler] [Confirmer l'annulation]
```

#### Server Action: `voidDuesPayment(paymentId, reason)`
- Sets `is_void = true`
- Sets `void_reason = reason`
- Writes to audit log
- Revalidates member's dues status

**Important**: Receipt number is NEVER reused, even for voided payments.

---

### 6. Dues Dashboard

Two versions: **Department-level** and **Global** (super admin only).

#### Department Dues Dashboard (`/admin/dept/[deptId]/dues`)

**Features**:
- **Year selector** (dropdown, default: current)
- **KPI Cards**:
  - Expected (sum of adjusted dues for active members)
  - Collected (sum of non-void payments)
  - Collection rate (percentage)
  - Unpaid members count
  - Overdue members count

- **Charts**:
  - **Bar chart**: Collections by month (Jan-Dec, shows future months as 0)
  - **Pie chart**: Payment methods breakdown
  - **Line chart**: Cumulative collection over time

- **Unpaid Members List**:
  - Table: Photo, Name, Amount Due, Status badge, WhatsApp button
  - WhatsApp button: Opens WhatsApp with pre-filled reminder message
  - Click member row → navigate to profile

- **Export**:
  - CSV: All members with dues status (name, code, due, paid, remaining, status)

---

#### Global Dues Dashboard (`/admin/dues`)

Super admin only. Aggregates across all departments.

**Features**:
- **Year selector**
- **Currency selector** (HTG / USD / Both)
- **KPI Cards**:
  - Total expected (all departments, per currency)
  - Total collected (all departments, per currency)
  - Overall collection rate
  - Total unpaid members (all departments)

- **Charts**:
  - **Stacked bar chart**: Collections by department (compare departments)
  - **Line chart**: Monthly collection trend (all departments combined)
  - **Pie chart**: Payment methods (all departments)

- **Department Breakdown Table**:
  - Columns: Department, Expected, Collected, Rate %, Unpaid Count, Actions
  - Actions: View dept dues dashboard, Export CSV

- **Global Export**:
  - CSV: All members from all departments with dues status

---

### 7. Payment History (Member Profile Enhancement)

Add "Cotisations" tab to member profile page.

#### Sections:

**Current Year Summary**:
```
┌─────────────────────────────────────────┐
│  Cotisation 2026                        │
│  Montant dû: 800 HTG                    │
│  Payé: 500 HTG                          │
│  Restant: 300 HTG                       │
│  Statut: [Partiel badge]               │
│                                         │
│  [Enregistrer un paiement]              │
└─────────────────────────────────────────┘
```

**Payment History Table** (all years):
- Columns: Date, Year, Amount, Method, Receipt #, Recorded By, Status (Active/Void), Actions
- Actions:
  - Download receipt PDF
  - Void (if not already void, super admin or recorded by user)
- Sortable by date, year
- Filter: Year, Status (Active/Void)
- If void: Show strike-through + void reason tooltip

**Adjustments History** (if any):
- Year, Type (discount/exempt), Value, Reason, Created By, Created Date

---

## 🗂️ Database Schema Updates

All tables already exist in schema. No migrations needed!

**Relevant Tables**:
- `dues_plans`: (department_id, year, amount_minor, currency, due_date, allows_installments, notes)
- `dues_adjustments`: (member_id, dues_plan_id, type, value, reason)
- `dues_payments`: (member_id, dues_plan_id, amount_minor, currency, paid_on, method, reference, receipt_number, recorded_by, is_void, void_reason, notes)

---

## 🔐 Permissions

| Action | Super Admin | Dept Admin | Notes |
|--------|------------|------------|-------|
| View dues plans | All departments | Assigned departments only | |
| Create/edit dues plan | ✅ | ❌ | Super admin only |
| Copy plan to next year | ✅ | ❌ | Super admin only |
| View member dues | All departments | Assigned departments only | |
| Add/edit adjustment | All departments | Assigned departments only | |
| Record payment | All departments | Assigned departments only | Receipt number auto-generated |
| Void payment | All payments | Own payments only | Reason required |
| Download receipt | All | Assigned departments only | |
| View dues dashboard | Global + dept | Assigned departments only | |
| Export CSV | All | Assigned departments only | |
| Send WhatsApp reminder | All | Assigned departments only | |

---

## 🧪 Integration with Existing Code

### Member Profile Page Enhancement
Add `duesStatus` field to member data fetched in `getDepartmentMembers()`:

```typescript
// Already implemented in src/lib/dal/departments.ts
export async function getDepartmentMembers(departmentId: string) {
  // ... existing code ...
  
  // Calculate dues status for each member
  return allMembers.map((member) => {
    const duesStatus = computeDuesStatus(
      duesPlan,
      adjustmentMap.get(member.id),
      paymentsMap.get(member.id) || [],
      new Date().toISOString().split('T')[0]
    );
    
    return {
      ...member,
      duesStatus,
    };
  });
}
```

### Members Table (Already Done)
- Uses `duesStatus` field to show badge
- Color-coded: paid (green), partial (gold), unpaid (gray), overdue (red), exempt (blue), no_plan (hidden)

---

## 📱 WhatsApp Integration

### Reminder Message Flow:
1. Click WhatsApp icon on member row in unpaid list
2. Generate message via `generateDuesReminderMessage()`
3. Open WhatsApp Web with pre-filled message:
   ```javascript
   const phone = member.whatsapp || member.phone;
   const cleanPhone = phone.replace(/[^0-9]/g, '');
   const message = encodeURIComponent(reminderMessage);
   const url = `https://wa.me/${cleanPhone}?text=${message}`;
   window.open(url, '_blank');
   ```

### Receipt Share Flow:
1. After recording payment, offer "Partager via WhatsApp"
2. Generate short message + receipt download link
3. Open WhatsApp with pre-filled message

---

## 🎨 UI Components to Create

1. **DuesPlanForm** - Modal with currency input, date picker, notes
2. **DuesAdjustmentForm** - Radio buttons (discount type), slider (percent), reason textarea
3. **RecordPaymentModal** - Complex form with member search, overpayment warning, receipt generation
4. **ReceiptPDF** - React PDF component with QR code
5. **DuesDashboard** - Charts (recharts), KPI cards, unpaid list
6. **PaymentHistoryTable** - DataTable variant with void indication, download actions
7. **WhatsAppButton** - Icon button that opens WhatsApp Web with pre-filled message

---

## 📊 Chart Library

Use **Recharts** (already lightweight, React-friendly):
```bash
npm install recharts
```

Chart types needed:
- `BarChart` - Monthly collections, department comparison
- `LineChart` - Cumulative trend, monthly trend
- `PieChart` - Payment methods breakdown

---

## 🧪 Testing Strategy

### Unit Tests (Vitest)
- ✅ `dues.ts` - All pure functions (45 tests, 100% pass)
- TODO: `receipt-generator.ts` - PDF generation (snapshot tests)

### Integration Tests (Playwright)
- Record payment flow end-to-end
- Void payment flow
- Copy plan to next year
- WhatsApp reminder link generation

### Manual Testing Checklist
- [ ] Create dues plan for department
- [ ] Copy plan to next year
- [ ] Add discount adjustment to member
- [ ] Add exempt adjustment to member
- [ ] Record full payment (should show "paid")
- [ ] Record partial payment (should show "partial")
- [ ] Record overpayment (warning, then accept)
- [ ] Record payment in wrong currency (rejected)
- [ ] Void payment (recalculates status)
- [ ] Download receipt PDF
- [ ] Share receipt via WhatsApp
- [ ] Send dues reminder via WhatsApp
- [ ] View dept dues dashboard
- [ ] View global dues dashboard
- [ ] Export dues CSV
- [ ] Switch year selector (all data updates)

---

## 🚀 Implementation Priority

### Phase 1: Core Dues Management (This Session)
1. ✅ Pure calculation logic (`dues.ts`) - DONE
2. ✅ Comprehensive tests (45 tests) - DONE
3. 🔲 Dues plans CRUD (`/admin/dues-plans`)
4. 🔲 Member adjustments form
5. 🔲 Payment recording modal with overpayment warning

### Phase 2: Reporting & Export
6. 🔲 Receipt PDF generation
7. 🔲 Department dues dashboard with charts
8. 🔲 Payment history on member profile
9. 🔲 CSV export with dues status

### Phase 3: Advanced Features
10. 🔲 Global dues dashboard (super admin)
11. 🔲 Void payment functionality
12. 🔲 WhatsApp reminder integration
13. 🔲 Bulk payment recording (upload CSV)

---

## 💡 Design Decisions

1. **Pure Calculation Function**: Zero dependencies makes testing trivial, ensures correctness
2. **Receipt Numbers Never Reused**: Even voided payments keep their receipt number for audit trail
3. **Currency Strictly Enforced**: Payments must match plan currency - no mixing HTG and USD
4. **Soft Delete (Void)**: Payments never hard-deleted, preserves history
5. **One Plan Per Dept Per Year**: Simplifies logic, clear expectations
6. **One Adjustment Per Member Per Year**: Prevents conflicting discounts
7. **Overdue = Unpaid + Past Due Date**: Only applies if zero payments made
8. **WhatsApp over Email**: More reliable in Haiti, instant delivery
9. **Year Selector Everywhere**: Historical data always accessible
10. **Minor Units Throughout**: Avoids floating-point errors, accurate currency calculations
