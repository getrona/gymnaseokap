"use client";

import { useState } from "react";
import { LogOut, User, ChevronDown } from "lucide-react";
import { signOut } from "@/lib/auth/client";
import { useRouter } from "next/navigation";

interface AdminHeaderProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
  locale: string;
}

export default function AdminHeader({ user, locale }: AdminHeaderProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      router.push(`/${locale}/admin/login`);
    } catch (error) {
      console.error("Sign out error:", error);
      setIsSigningOut(false);
    }
  };

  const roleLabels: Record<string, string> = {
    super_admin: "Super Admin",
    dept_admin: "Administrateur",
  };

  return (
    <header className="h-16 border-b border-line bg-court flex items-center justify-between px-6">
      {/* Logo / Title */}
      <div>
        <h1 className="text-lg font-semibold text-chalk">
          Gymnase du Champ de Mars
        </h1>
        <p className="text-xs text-chalk/60">Administration</p>
      </div>

      {/* User Menu */}
      <div className="relative">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-night/50 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center">
            <User className="w-4 h-4 text-gold" />
          </div>
          <div className="text-left hidden sm:block">
            <p className="text-sm font-medium text-chalk">{user.name}</p>
            <p className="text-xs text-chalk/60">{roleLabels[user.role] || user.role}</p>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-chalk/60 transition-transform ${
              menuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Dropdown */}
        {menuOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setMenuOpen(false)}
            />

            {/* Menu */}
            <div className="absolute right-0 top-full mt-2 w-64 bg-court border border-line rounded-lg shadow-xl z-20 overflow-hidden">
              {/* User info on mobile */}
              <div className="sm:hidden px-4 py-3 border-b border-line">
                <p className="text-sm font-medium text-chalk">{user.name}</p>
                <p className="text-xs text-chalk/60">{user.email}</p>
                <p className="text-xs text-gold mt-1">{roleLabels[user.role] || user.role}</p>
              </div>

              {/* Sign out */}
              <button
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="w-full px-4 py-3 flex items-center gap-3 hover:bg-night/50 transition-colors text-left disabled:opacity-50"
              >
                <LogOut className="w-4 h-4 text-chalk/60" />
                <span className="text-sm text-chalk">
                  {isSigningOut ? "Déconnexion..." : "Se déconnecter"}
                </span>
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
