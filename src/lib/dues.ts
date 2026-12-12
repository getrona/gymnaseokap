/**
 * Pure dues calculation logic
 * No database access, no side effects - easy to test
 */

export interface DuesPlan {
  amountMinor: number;
  currency: "HTG" | "USD";
  dueDate: string | null; // ISO date string
  allowsInstallments: boolean;
}

export interface DuesAdjustment {
  type: "discount_percent" | "discount_fixed" | "exempt";
  value: number; // percentage (0-100) or minor units
}

export interface DuesPayment {
  amountMinor: number;
  currency: "HTG" | "USD";
  paidOn: string; // ISO date string
  isVoid: boolean;
}

export interface DuesStatus {
  due: number; // Minor units, after adjustments
  paid: number; // Minor units, sum of valid payments
  remaining: number; // Minor units, can be negative if overpaid
  status: "paid" | "partial" | "unpaid" | "overdue" | "exempt" | "no_plan";
  isOverpaid: boolean;
  currency: "HTG" | "USD";
}

/**
 * Compute dues status for a member
 * 
 * @param plan - Dues plan for the year (null if no plan exists)
 * @param adjustment - Member-specific adjustment (null if none)
 * @param payments - All payments for this member/plan
 * @param today - ISO date string for "today" (for overdue calculation)
 * @returns Dues status with amount due, paid, remaining, and status
 */
export function computeDuesStatus(
  plan: DuesPlan | null,
  adjustment: DuesAdjustment | null,
  payments: DuesPayment[],
  today: string
): DuesStatus {
  // No plan = no dues
  if (!plan) {
    return {
      due: 0,
      paid: 0,
      remaining: 0,
      status: "no_plan",
      isOverpaid: false,
      currency: "HTG",
    };
  }

  // Exempt = no dues owed
  if (adjustment?.type === "exempt") {
    // But still sum payments in case they paid before exemption
    const paidAmount = sumValidPayments(payments, plan.currency);
    return {
      due: 0,
      paid: paidAmount,
      remaining: paidAmount > 0 ? -paidAmount : 0, // Avoid -0
      status: "exempt",
      isOverpaid: paidAmount > 0,
      currency: plan.currency,
    };
  }

  // Calculate amount due after adjustments
  let amountDue = plan.amountMinor;

  if (adjustment) {
    if (adjustment.type === "discount_percent") {
      const discountPercent = Math.max(0, Math.min(100, adjustment.value));
      amountDue = Math.round(amountDue * (1 - discountPercent / 100));
    } else if (adjustment.type === "discount_fixed") {
      amountDue = Math.max(0, amountDue - adjustment.value);
    }
  }

  // Sum valid payments (non-void, matching currency)
  const paidAmount = sumValidPayments(payments, plan.currency);

  // Calculate remaining
  const remaining = amountDue - paidAmount;

  // Determine status
  let status: DuesStatus["status"];
  const isOverpaid = paidAmount > amountDue;

  if (paidAmount >= amountDue) {
    status = "paid";
  } else if (paidAmount > 0) {
    status = "partial";
  } else {
    // Check if overdue
    if (plan.dueDate && today > plan.dueDate) {
      status = "overdue";
    } else {
      status = "unpaid";
    }
  }

  return {
    due: amountDue,
    paid: paidAmount,
    remaining,
    status,
    isOverpaid,
    currency: plan.currency,
  };
}

/**
 * Sum all valid (non-void, matching currency) payments
 */
function sumValidPayments(
  payments: DuesPayment[],
  currency: "HTG" | "USD"
): number {
  return payments
    .filter((p) => !p.isVoid && p.currency === currency)
    .reduce((sum, p) => sum + p.amountMinor, 0);
}

/**
 * Format amount in minor units to display string
 */
export function formatDuesAmount(
  amountMinor: number,
  currency: "HTG" | "USD"
): string {
  const amount = amountMinor / 100;
  
  if (currency === "HTG") {
    return `${amount.toLocaleString("fr-FR")} HTG`;
  }
  
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Parse display amount to minor units
 */
export function parseDuesAmount(displayAmount: string): number {
  // Remove all non-digit and non-decimal characters
  const cleaned = displayAmount.replace(/[^\d.]/g, "");
  const amount = parseFloat(cleaned);
  
  if (isNaN(amount)) {
    return 0;
  }
  
  return Math.round(amount * 100);
}

/**
 * Check if overpayment warning should be shown
 */
export function shouldWarnOverpayment(
  amountDue: number,
  currentPaid: number,
  newPaymentAmount: number
): boolean {
  const totalAfter = currentPaid + newPaymentAmount;
  return totalAfter > amountDue;
}

/**
 * Generate WhatsApp reminder message
 */
export function generateDuesReminderMessage(
  memberName: string,
  departmentName: string,
  amountDue: number,
  currency: "HTG" | "USD",
  locale: "fr" | "ht" | "en"
): string {
  const amount = formatDuesAmount(amountDue, currency);
  
  const messages = {
    fr: `Bonjour ${memberName},\n\nCeci est un rappel amical pour votre cotisation ${new Date().getFullYear()} au département ${departmentName} du Gymnase du Champ de Mars.\n\nMontant dû: ${amount}\n\nMerci de votre participation!\n\nGymnase du Champ de Mars`,
    
    ht: `Bonjou ${memberName},\n\nSa a se yon rapèl zanmitay pou kotizasyon ou ${new Date().getFullYear()} nan depatman ${departmentName} Jimnaz Champ de Mars la.\n\nMontan ou dwe: ${amount}\n\nMèsi pou patisipasyon ou!\n\nJimnaz Champ de Mars`,
    
    en: `Hello ${memberName},\n\nThis is a friendly reminder about your ${new Date().getFullYear()} membership dues for the ${departmentName} department at Gymnase du Champ de Mars.\n\nAmount due: ${amount}\n\nThank you for your participation!\n\nGymnase du Champ de Mars`,
  };
  
  return messages[locale];
}
