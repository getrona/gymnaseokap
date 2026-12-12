"use server";

import { db } from "@/db";
import { pledges, contactMessages, rateLimits } from "@/db/schema";
import {
  materialPledgeSchema,
  volunteerSchema,
  partnershipSchema,
  type MaterialPledgeInput,
  type VolunteerInput,
  type PartnershipInput,
} from "@/lib/validators/support";
import { eq, and, gte } from "drizzle-orm";
import { headers } from "next/headers";
import crypto from "crypto";

// Rate limiting helper
async function checkRateLimit(
  key: string,
  maxAttempts = 5,
  windowMinutes = 10
): Promise<boolean> {
  const windowStart = new Date(Date.now() - windowMinutes * 60 * 1000);

  const existing = await db.query.rateLimits.findFirst({
    where: and(
      eq(rateLimits.key, key),
      gte(rateLimits.windowStart, windowStart)
    ),
  });

  if (existing) {
    if (existing.count >= maxAttempts) {
      return false; // Rate limit exceeded
    }
    // Increment count
    await db
      .update(rateLimits)
      .set({
        count: existing.count + 1,
        updatedAt: new Date(),
      })
      .where(eq(rateLimits.id, existing.id));
  } else {
    // Create new rate limit entry
    await db.insert(rateLimits).values({
      key,
      windowStart: new Date(),
      count: 1,
    });
  }

  return true;
}

function hashIp(ip: string): string {
  return crypto.createHash("sha256").update(ip).digest("hex").substring(0, 16);
}

async function getClientIp(): Promise<string> {
  const headersList = await headers();
  const forwarded = headersList.get("x-forwarded-for");
  const realIp = headersList.get("x-real-ip");
  return forwarded?.split(",")[0] || realIp || "unknown";
}

// Material pledge action
export async function submitMaterialPledge(data: MaterialPledgeInput) {
  // Validate input
  const result = materialPledgeSchema.safeParse(data);
  if (!result.success) {
    return {
      success: false,
      errors: result.error.flatten().fieldErrors,
    };
  }

  // Rate limiting
  const ip = await getClientIp();
  const ipHash = hashIp(ip);
  const canProceed = await checkRateLimit(`material-pledge:${ipHash}`, 3, 10);

  if (!canProceed) {
    return {
      success: false,
      error: "Too many submissions. Please try again in 10 minutes.",
    };
  }

  try {
    // Store pledge
    const [pledge] = await db
      .insert(pledges)
      .values({
        type: "equipment",
        name: result.data.name,
        email: result.data.email,
        phone: result.data.phone,
        country: result.data.country,
        organization: result.data.organization,
        description: `${result.data.itemType}: ${result.data.quantity} unit(s)${
          result.data.message ? ` - ${result.data.message}` : ""
        }`,
        quantity: result.data.quantity,
        projectId: result.data.projectId || null,
        needId: result.data.needId || null,
        isAnonymous: result.data.isAnonymous,
        showPublicly: result.data.showPublicly,
        status: "new",
      })
      .returning();

    return {
      success: true,
      pledgeId: pledge.id,
    };
  } catch (error) {
    console.error("Material pledge error:", error);
    return {
      success: false,
      error: "Failed to submit pledge. Please try again.",
    };
  }
}

// Volunteer action
export async function submitVolunteer(data: VolunteerInput) {
  const result = volunteerSchema.safeParse(data);
  if (!result.success) {
    return {
      success: false,
      errors: result.error.flatten().fieldErrors,
    };
  }

  const ip = await getClientIp();
  const ipHash = hashIp(ip);
  const canProceed = await checkRateLimit(`volunteer:${ipHash}`, 3, 10);

  if (!canProceed) {
    return {
      success: false,
      error: "Too many submissions. Please try again in 10 minutes.",
    };
  }

  try {
    await db.insert(contactMessages).values({
      name: result.data.name,
      email: result.data.email,
      phone: result.data.phone,
      subject: `Volunteer Application - Skills: ${result.data.skills.join(", ")}`,
      message: `
Country: ${result.data.country || "Not specified"}
Organization: ${result.data.organization || "Individual"}
Skills: ${result.data.skills.join(", ")}

Message:
${result.data.message}
      `.trim(),
      ipAddress: ipHash,
      status: "new",
    });

    return { success: true };
  } catch (error) {
    console.error("Volunteer submission error:", error);
    return {
      success: false,
      error: "Failed to submit application. Please try again.",
    };
  }
}

// Partnership action
export async function submitPartnership(data: PartnershipInput) {
  const result = partnershipSchema.safeParse(data);
  if (!result.success) {
    return {
      success: false,
      errors: result.error.flatten().fieldErrors,
    };
  }

  const ip = await getClientIp();
  const ipHash = hashIp(ip);
  const canProceed = await checkRateLimit(`partnership:${ipHash}`, 3, 10);

  if (!canProceed) {
    return {
      success: false,
      error: "Too many submissions. Please try again in 10 minutes.",
    };
  }

  try {
    await db.insert(contactMessages).values({
      name: result.data.name,
      email: result.data.email,
      phone: result.data.phone,
      subject: `Partnership Inquiry - ${result.data.organization}${
        result.data.tier ? ` (${result.data.tier} tier)` : ""
      }`,
      message: `
Organization: ${result.data.organization}
Tier Interest: ${result.data.tier || "Custom"}

Message:
${result.data.message}
      `.trim(),
      ipAddress: ipHash,
      status: "new",
    });

    return { success: true };
  } catch (error) {
    console.error("Partnership submission error:", error);
    return {
      success: false,
      error: "Failed to submit inquiry. Please try again.",
    };
  }
}
