#!/usr/bin/env tsx

import { db } from "../src/db";
import { user, account } from "../src/db/schema";
import { randomBytes } from "crypto";

async function createAdmin() {
  const email = process.argv[2];
  const name = process.argv[3];

  if (!email || !name) {
    console.error("Usage: npm run create-admin -- <email> <name>");
    console.error('Example: npm run create-admin -- admin@example.com "Admin Name"');
    process.exit(1);
  }

  // Check if user already exists
  const existing = await db.query.user.findFirst({
    where: (users, { eq }) => eq(users.email, email),
  });

  if (existing) {
    console.error(`❌ User with email ${email} already exists`);
    process.exit(1);
  }

  // Generate a temporary password
  const tempPassword = generateTempPassword();

  // Hash password with bcrypt (Better Auth handles this)
  const bcrypt = await import("bcryptjs");
  const hashedPassword = await bcrypt.hash(tempPassword, 10);

  // Create user
  const [newUser] = await db
    .insert(user)
    .values({
      id: randomBytes(16).toString("hex"),
      name,
      email,
      emailVerified: false,
      role: "super_admin",
      isActive: true,
      mustChangePassword: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .returning();

  // Create account with password
  await db.insert(account).values({
    id: randomBytes(16).toString("hex"),
    accountId: newUser.id,
    providerId: "credential",
    userId: newUser.id,
    password: hashedPassword,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  console.log("✅ Super admin created successfully!");
  console.log("");
  console.log("📧 Email:", email);
  console.log("🔑 Temporary password:", tempPassword);
  console.log("");
  console.log("⚠️  IMPORTANT: The user MUST change this password on first login.");
  console.log("");
}

function generateTempPassword(): string {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%^&*";
  let password = "";
  for (let i = 0; i < 16; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

createAdmin()
  .catch((error) => {
    console.error("❌ Failed to create admin:", error);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
