"use server";

import { z } from "zod";
import { db } from "@/db";
import { user, account } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { hash, compare } from "bcryptjs";
import { revalidatePath } from "next/cache";

const changePasswordSchema = z.object({
  userId: z.string(),
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

export async function changePassword(input: z.infer<typeof changePasswordSchema>) {
  try {
    const validated = changePasswordSchema.parse(input);

    // Get user
    const foundUser = await db.query.user.findFirst({
      where: eq(user.id, validated.userId),
    });

    if (!foundUser) {
      return { success: false, error: "Utilisateur non trouvé" };
    }

    // Get account with password (Better Auth stores password in account table)
    const userAccount = await db.query.account.findFirst({
      where: and(
        eq(account.userId, validated.userId),
        eq(account.providerId, "credential")
      ),
    });

    if (!userAccount || !userAccount.password) {
      return { success: false, error: "Compte non trouvé" };
    }

    // Verify current password
    const isValidPassword = await compare(
      validated.currentPassword,
      userAccount.password
    );

    if (!isValidPassword) {
      return { success: false, error: "Mot de passe actuel incorrect" };
    }

    // Hash new password
    const hashedPassword = await hash(validated.newPassword, 10);

    // Update password in account table
    await db
      .update(account)
      .set({
        password: hashedPassword,
        updatedAt: new Date(),
      })
      .where(eq(account.id, userAccount.id));

    // Clear mustChangePassword flag in user table
    await db
      .update(user)
      .set({
        mustChangePassword: false,
        updatedAt: new Date(),
      })
      .where(eq(user.id, validated.userId));

    revalidatePath("/", "layout");

    return { success: true };
  } catch (error) {
    console.error("Change password error:", error);
    return { success: false, error: "Erreur lors du changement de mot de passe" };
  }
}
