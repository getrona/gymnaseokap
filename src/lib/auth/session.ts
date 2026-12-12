import { headers } from "next/headers";
import { auth, User } from "./config";
import { cache } from "react";

export const getSession = cache(async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  
  // Cast user to our extended User type
  if (session?.user) {
    return {
      ...session,
      user: session.user as unknown as User,
    };
  }
  
  return session;
});

export async function requireUser() {
  const session = await getSession();
  if (!session?.user || !session.session) {
    throw new Error("Unauthorized");
  }

  if (!session.user.isActive) {
    throw new Error("Account inactive");
  }

  return { user: session.user, session: session.session };
}

export async function requireSuperAdmin() {
  const { user } = await requireUser();

  if (user.role !== "super_admin") {
    throw new Error("Forbidden: super admin required");
  }

  return user;
}
