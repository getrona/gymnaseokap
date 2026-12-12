"use server";

import { db } from "@/db";
import { contactMessages, rateLimits } from "@/db/schema";
import { z } from "zod";
import { headers } from "next/headers";
import crypto from "crypto";
import { eq, and, gte } from "drizzle-orm";

const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  subject: z.string().min(3),
  message: z.string().min(10),
  honeypot: z.string().max(0),
});

function hashIp(ip: string): string {
  return crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

async function getClientIp(): Promise<string> {
  const headersList = await headers();
  const forwarded = headersList.get("x-forwarded-for");
  const realIp = headersList.get("x-real-ip");
  return forwarded?.split(",")[0] || realIp || "unknown";
}

async function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMinutes: number
): Promise<boolean> {
  const now = new Date();
  const windowStart = new Date(now.getTime() - windowMinutes * 60 * 1000);

  const existing = await db.query.rateLimits.findFirst({
    where: eq(rateLimits.key, key),
  });

  if (!existing) {
    await db.insert(rateLimits).values({
      key,
      windowStart: now,
      count: 1,
    });
    return true;
  }

  if (new Date(existing.windowStart) < windowStart) {
    await db
      .update(rateLimits)
      .set({ windowStart: now, count: 1 })
      .where(eq(rateLimits.key, key));
    return true;
  }

  if (existing.count >= maxAttempts) {
    return false;
  }

  await db
    .update(rateLimits)
    .set({ count: existing.count + 1 })
    .where(eq(rateLimits.key, key));

  return true;
}

export async function submitContactMessage(data: unknown) {
  try {
    const result = contactSchema.safeParse(data);

    if (!result.success) {
      return {
        success: false,
        error: "Données invalides",
      };
    }

    // Honeypot check
    if (result.data.honeypot) {
      return { success: false, error: "Spam détecté" };
    }

    // Rate limiting
    const ip = await getClientIp();
    const ipHash = hashIp(ip);
    const canProceed = await checkRateLimit(`contact:${ipHash}`, 3, 10);

    if (!canProceed) {
      return {
        success: false,
        error: "Trop de tentatives. Réessayez dans quelques minutes.",
      };
    }

    // Store message
    await db.insert(contactMessages).values({
      name: result.data.name,
      email: result.data.email,
      phone: result.data.phone || null,
      subject: result.data.subject,
      message: result.data.message,
      status: "new",
    });

    return {
      success: true,
    };
  } catch (error) {
    console.error("Contact form error:", error);
    return {
      success: false,
      error: "Échec de l'envoi du message",
    };
  }
}
