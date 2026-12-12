import { describe, it, expect } from "vitest";
import {
  computeDuesStatus,
  formatDuesAmount,
  parseDuesAmount,
  shouldWarnOverpayment,
  generateDuesReminderMessage,
  type DuesPlan,
  type DuesAdjustment,
  type DuesPayment,
} from "./dues";

describe("computeDuesStatus", () => {
  const basePlan: DuesPlan = {
    amountMinor: 100000, // 1000 HTG
    currency: "HTG",
    dueDate: "2026-03-31",
    allowsInstallments: true,
  };

  describe("no plan scenarios", () => {
    it("returns no_plan status when plan is null", () => {
      const result = computeDuesStatus(null, null, [], "2026-01-15");

      expect(result).toEqual({
        due: 0,
        paid: 0,
        remaining: 0,
        status: "no_plan",
        isOverpaid: false,
        currency: "HTG",
      });
    });

    it("returns no_plan even with payments when plan is null", () => {
      const payments: DuesPayment[] = [
        { amountMinor: 50000, currency: "HTG", paidOn: "2026-01-10", isVoid: false },
      ];

      const result = computeDuesStatus(null, null, payments, "2026-01-15");

      expect(result.status).toBe("no_plan");
      expect(result.paid).toBe(0);
    });
  });

  describe("exemption scenarios", () => {
    it("returns exempt status with no payments", () => {
      const adjustment: DuesAdjustment = { type: "exempt", value: 0 };

      const result = computeDuesStatus(basePlan, adjustment, [], "2026-01-15");

      expect(result.due).toBe(0);
      expect(result.paid).toBe(0);
      expect(result.remaining).toBe(0); // -0 and 0 are equivalent
      expect(result.status).toBe("exempt");
      expect(result.isOverpaid).toBe(false);
      expect(result.currency).toBe("HTG");
    });

    it("returns exempt status with overpaid flag when payments exist", () => {
      const adjustment: DuesAdjustment = { type: "exempt", value: 0 };
      const payments: DuesPayment[] = [
        { amountMinor: 50000, currency: "HTG", paidOn: "2026-01-10", isVoid: false },
      ];

      const result = computeDuesStatus(basePlan, adjustment, payments, "2026-01-15");

      expect(result).toEqual({
        due: 0,
        paid: 50000,
        remaining: -50000,
        status: "exempt",
        isOverpaid: true,
        currency: "HTG",
      });
    });
  });

  describe("discount scenarios", () => {
    it("applies percentage discount correctly", () => {
      const adjustment: DuesAdjustment = { type: "discount_percent", value: 20 };

      const result = computeDuesStatus(basePlan, adjustment, [], "2026-01-15");

      expect(result.due).toBe(80000); // 20% off = 800 HTG
      expect(result.remaining).toBe(80000);
      expect(result.status).toBe("unpaid");
    });

    it("applies fixed discount correctly", () => {
      const adjustment: DuesAdjustment = { type: "discount_fixed", value: 25000 };

      const result = computeDuesStatus(basePlan, adjustment, [], "2026-01-15");

      expect(result.due).toBe(75000); // 1000 - 250 = 750 HTG
      expect(result.remaining).toBe(75000);
      expect(result.status).toBe("unpaid");
    });

    it("caps percentage discount at 100%", () => {
      const adjustment: DuesAdjustment = { type: "discount_percent", value: 150 };

      const result = computeDuesStatus(basePlan, adjustment, [], "2026-01-15");

      expect(result.due).toBe(0);
    });

    it("prevents negative dues from fixed discount", () => {
      const adjustment: DuesAdjustment = { type: "discount_fixed", value: 150000 };

      const result = computeDuesStatus(basePlan, adjustment, [], "2026-01-15");

      expect(result.due).toBe(0);
    });

    it("handles zero discount percentage", () => {
      const adjustment: DuesAdjustment = { type: "discount_percent", value: 0 };

      const result = computeDuesStatus(basePlan, adjustment, [], "2026-01-15");

      expect(result.due).toBe(100000);
    });

    it("handles negative discount value (treats as zero)", () => {
      const adjustment: DuesAdjustment = { type: "discount_percent", value: -10 };

      const result = computeDuesStatus(basePlan, adjustment, [], "2026-01-15");

      expect(result.due).toBe(100000); // No discount
    });
  });

  describe("payment scenarios", () => {
    it("returns paid status when fully paid", () => {
      const payments: DuesPayment[] = [
        { amountMinor: 100000, currency: "HTG", paidOn: "2026-01-10", isVoid: false },
      ];

      const result = computeDuesStatus(basePlan, null, payments, "2026-01-15");

      expect(result).toEqual({
        due: 100000,
        paid: 100000,
        remaining: 0,
        status: "paid",
        isOverpaid: false,
        currency: "HTG",
      });
    });

    it("returns partial status when partially paid", () => {
      const payments: DuesPayment[] = [
        { amountMinor: 50000, currency: "HTG", paidOn: "2026-01-10", isVoid: false },
      ];

      const result = computeDuesStatus(basePlan, null, payments, "2026-01-15");

      expect(result).toEqual({
        due: 100000,
        paid: 50000,
        remaining: 50000,
        status: "partial",
        isOverpaid: false,
        currency: "HTG",
      });
    });

    it("sums multiple payments", () => {
      const payments: DuesPayment[] = [
        { amountMinor: 30000, currency: "HTG", paidOn: "2026-01-10", isVoid: false },
        { amountMinor: 40000, currency: "HTG", paidOn: "2026-02-10", isVoid: false },
        { amountMinor: 30000, currency: "HTG", paidOn: "2026-03-10", isVoid: false },
      ];

      const result = computeDuesStatus(basePlan, null, payments, "2026-01-15");

      expect(result.paid).toBe(100000);
      expect(result.status).toBe("paid");
    });

    it("ignores void payments", () => {
      const payments: DuesPayment[] = [
        { amountMinor: 50000, currency: "HTG", paidOn: "2026-01-10", isVoid: false },
        { amountMinor: 30000, currency: "HTG", paidOn: "2026-01-15", isVoid: true },
      ];

      const result = computeDuesStatus(basePlan, null, payments, "2026-01-20");

      expect(result.paid).toBe(50000);
      expect(result.status).toBe("partial");
    });

    it("handles overpayment correctly", () => {
      const payments: DuesPayment[] = [
        { amountMinor: 120000, currency: "HTG", paidOn: "2026-01-10", isVoid: false },
      ];

      const result = computeDuesStatus(basePlan, null, payments, "2026-01-15");

      expect(result.paid).toBe(120000);
      expect(result.remaining).toBe(-20000);
      expect(result.status).toBe("paid");
      expect(result.isOverpaid).toBe(true);
    });
  });

  describe("currency mismatch scenarios", () => {
    it("ignores payments with different currency", () => {
      const payments: DuesPayment[] = [
        { amountMinor: 50000, currency: "HTG", paidOn: "2026-01-10", isVoid: false },
        { amountMinor: 10000, currency: "USD", paidOn: "2026-01-15", isVoid: false },
      ];

      const result = computeDuesStatus(basePlan, null, payments, "2026-01-20");

      expect(result.paid).toBe(50000); // Only HTG payment counted
      expect(result.status).toBe("partial");
    });

    it("handles USD plan with USD payments", () => {
      const usdPlan: DuesPlan = { ...basePlan, currency: "USD" };
      const payments: DuesPayment[] = [
        { amountMinor: 100000, currency: "USD", paidOn: "2026-01-10", isVoid: false },
      ];

      const result = computeDuesStatus(usdPlan, null, payments, "2026-01-15");

      expect(result.paid).toBe(100000);
      expect(result.status).toBe("paid");
      expect(result.currency).toBe("USD");
    });

    it("ignores HTG payments for USD plan", () => {
      const usdPlan: DuesPlan = { ...basePlan, currency: "USD" };
      const payments: DuesPayment[] = [
        { amountMinor: 100000, currency: "HTG", paidOn: "2026-01-10", isVoid: false },
      ];

      const result = computeDuesStatus(usdPlan, null, payments, "2026-01-15");

      expect(result.paid).toBe(0);
      expect(result.status).toBe("unpaid");
    });
  });

  describe("overdue scenarios", () => {
    it("returns unpaid status before due date", () => {
      const result = computeDuesStatus(basePlan, null, [], "2026-03-01");

      expect(result.status).toBe("unpaid");
    });

    it("returns overdue status after due date", () => {
      const result = computeDuesStatus(basePlan, null, [], "2026-04-01");

      expect(result.status).toBe("overdue");
    });

    it("returns unpaid on exact due date", () => {
      const result = computeDuesStatus(basePlan, null, [], "2026-03-31");

      expect(result.status).toBe("unpaid");
    });

    it("returns overdue one day after due date", () => {
      const result = computeDuesStatus(basePlan, null, [], "2026-04-01");

      expect(result.status).toBe("overdue");
    });

    it("returns unpaid when no due date set", () => {
      const noDueDatePlan: DuesPlan = { ...basePlan, dueDate: null };

      const result = computeDuesStatus(noDueDatePlan, null, [], "2030-12-31");

      expect(result.status).toBe("unpaid");
    });

    it("returns partial when partially paid and overdue", () => {
      const payments: DuesPayment[] = [
        { amountMinor: 50000, currency: "HTG", paidOn: "2026-01-10", isVoid: false },
      ];

      const result = computeDuesStatus(basePlan, null, payments, "2026-04-01");

      expect(result.status).toBe("partial"); // Partial takes precedence over overdue
    });
  });

  describe("combined scenarios", () => {
    it("applies discount and sums payments correctly", () => {
      const adjustment: DuesAdjustment = { type: "discount_percent", value: 20 };
      const payments: DuesPayment[] = [
        { amountMinor: 40000, currency: "HTG", paidOn: "2026-01-10", isVoid: false },
        { amountMinor: 40000, currency: "HTG", paidOn: "2026-02-10", isVoid: false },
      ];

      const result = computeDuesStatus(basePlan, adjustment, payments, "2026-01-15");

      expect(result.due).toBe(80000); // 20% off
      expect(result.paid).toBe(80000);
      expect(result.status).toBe("paid");
    });

    it("handles discount with overpayment", () => {
      const adjustment: DuesAdjustment = { type: "discount_percent", value: 50 };
      const payments: DuesPayment[] = [
        { amountMinor: 100000, currency: "HTG", paidOn: "2026-01-10", isVoid: false },
      ];

      const result = computeDuesStatus(basePlan, adjustment, payments, "2026-01-15");

      expect(result.due).toBe(50000);
      expect(result.paid).toBe(100000);
      expect(result.remaining).toBe(-50000);
      expect(result.isOverpaid).toBe(true);
    });

    it("handles all void payments", () => {
      const payments: DuesPayment[] = [
        { amountMinor: 50000, currency: "HTG", paidOn: "2026-01-10", isVoid: true },
        { amountMinor: 50000, currency: "HTG", paidOn: "2026-02-10", isVoid: true },
      ];

      const result = computeDuesStatus(basePlan, null, payments, "2026-04-01");

      expect(result.paid).toBe(0);
      expect(result.status).toBe("overdue");
    });
  });
});

describe("formatDuesAmount", () => {
  it("formats HTG amounts correctly", () => {
    const formatted1 = formatDuesAmount(100000, "HTG");
    expect(formatted1).toContain("1");
    expect(formatted1).toContain("000");
    expect(formatted1).toContain("HTG");
    
    expect(formatDuesAmount(50000, "HTG")).toBe("500 HTG");
    
    const formatted3 = formatDuesAmount(123456, "HTG");
    expect(formatted3).toContain("1");
    expect(formatted3).toContain("234");
    expect(formatted3).toContain("56");
    expect(formatted3).toContain("HTG");
  });

  it("formats USD amounts correctly", () => {
    expect(formatDuesAmount(10000, "USD")).toBe("$100.00");
    expect(formatDuesAmount(5000, "USD")).toBe("$50.00");
    expect(formatDuesAmount(12345, "USD")).toBe("$123.45");
  });

  it("handles zero amounts", () => {
    expect(formatDuesAmount(0, "HTG")).toBe("0 HTG");
    expect(formatDuesAmount(0, "USD")).toBe("$0.00");
  });

  it("handles large amounts", () => {
    const formatted = formatDuesAmount(1000000, "HTG");
    expect(formatted).toContain("10");
    expect(formatted).toContain("000");
    expect(formatted).toContain("HTG");
    
    expect(formatDuesAmount(1000000, "USD")).toBe("$10,000.00");
  });
});

describe("parseDuesAmount", () => {
  it("parses plain numbers", () => {
    expect(parseDuesAmount("100")).toBe(10000);
    expect(parseDuesAmount("50.50")).toBe(5050);
    expect(parseDuesAmount("1234.56")).toBe(123456);
  });

  it("parses formatted HTG amounts", () => {
    expect(parseDuesAmount("1 000 HTG")).toBe(100000);
    expect(parseDuesAmount("1,234.56 HTG")).toBe(123456);
  });

  it("parses formatted USD amounts", () => {
    expect(parseDuesAmount("$100.00")).toBe(10000);
    expect(parseDuesAmount("$1,234.56")).toBe(123456);
  });

  it("handles invalid input", () => {
    expect(parseDuesAmount("")).toBe(0);
    expect(parseDuesAmount("abc")).toBe(0);
    expect(parseDuesAmount("HTG")).toBe(0);
  });

  it("handles zero", () => {
    expect(parseDuesAmount("0")).toBe(0);
    expect(parseDuesAmount("0.00")).toBe(0);
  });
});

describe("shouldWarnOverpayment", () => {
  it("warns when new payment would cause overpayment", () => {
    expect(shouldWarnOverpayment(100000, 80000, 30000)).toBe(true);
  });

  it("does not warn when payment equals remaining", () => {
    expect(shouldWarnOverpayment(100000, 80000, 20000)).toBe(false);
  });

  it("does not warn when payment is less than remaining", () => {
    expect(shouldWarnOverpayment(100000, 80000, 10000)).toBe(false);
  });

  it("warns when already overpaid", () => {
    expect(shouldWarnOverpayment(100000, 120000, 10000)).toBe(true);
  });

  it("handles zero amounts", () => {
    expect(shouldWarnOverpayment(100000, 0, 0)).toBe(false);
    expect(shouldWarnOverpayment(0, 0, 10000)).toBe(true);
  });
});

describe("generateDuesReminderMessage", () => {
  it("generates French message", () => {
    const message = generateDuesReminderMessage(
      "Jean Dupont",
      "Basketball",
      50000,
      "HTG",
      "fr"
    );

    expect(message).toContain("Bonjour Jean Dupont");
    expect(message).toContain("Basketball");
    expect(message).toContain("500 HTG");
    expect(message).toContain("Gymnase du Champ de Mars");
  });

  it("generates Haitian Creole message", () => {
    const message = generateDuesReminderMessage(
      "Marie Joseph",
      "Volleyball",
      100000,
      "HTG",
      "ht"
    );

    expect(message).toContain("Bonjou Marie Joseph");
    expect(message).toContain("Volleyball");
    expect(message).toContain("1");
    expect(message).toContain("000");
    expect(message).toContain("HTG");
    expect(message).toContain("Jimnaz Champ de Mars");
  });

  it("generates English message", () => {
    const message = generateDuesReminderMessage(
      "John Smith",
      "Tennis",
      10000,
      "USD",
      "en"
    );

    expect(message).toContain("Hello John Smith");
    expect(message).toContain("Tennis");
    expect(message).toContain("$100.00");
    expect(message).toContain("Gymnase du Champ de Mars");
  });

  it("includes current year in all messages", () => {
    const year = new Date().getFullYear();
    
    expect(generateDuesReminderMessage("Test", "Test", 1000, "HTG", "fr")).toContain(
      String(year)
    );
    expect(generateDuesReminderMessage("Test", "Test", 1000, "HTG", "ht")).toContain(
      String(year)
    );
    expect(generateDuesReminderMessage("Test", "Test", 1000, "HTG", "en")).toContain(
      String(year)
    );
  });
});
