"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  MessageSquare,
  FileText,
  Image as ImageIcon,
  Handshake,
  Calendar,
  MessageCircle,
  Users as TeamIcon,
  HelpCircle,
  Settings,
  Menu,
  X,
  Trophy,
} from "lucide-react";

interface AdminSidebarProps {
  locale: string;
  user: {
    role: string;
    name: string;
  };
}

const navigation = [
  { name: "Tableau de bord", href: "", icon: LayoutDashboard, superAdminOnly: false },
  { name: "Départements", href: "/departments", icon: Trophy, superAdminOnly: false },
  { name: "Utilisateurs", href: "/users", icon: Users, superAdminOnly: true },
  { name: "Projets", href: "/projects", icon: FolderKanban, superAdminOnly: false },
  { name: "Engagements", href: "/pledges", icon: Handshake, superAdminOnly: false },
  { name: "Messages", href: "/messages", icon: MessageSquare, superAdminOnly: false },
  { name: "Articles", href: "/posts", icon: FileText, superAdminOnly: false },
  { name: "Médias", href: "/media", icon: ImageIcon, superAdminOnly: false },
  { name: "Partenaires", href: "/partners", icon: Handshake, superAdminOnly: true },
  { name: "Chronologie", href: "/timeline", icon: Calendar, superAdminOnly: true },
  { name: "Témoignages", href: "/testimonials", icon: MessageCircle, superAdminOnly: true },
  { name: "Équipe", href: "/team", icon: TeamIcon, superAdminOnly: true },
  { name: "FAQ", href: "/faqs", icon: HelpCircle, superAdminOnly: true },
  { name: "Paramètres", href: "/settings", icon: Settings, superAdminOnly: true },
];

export default function AdminSidebar({ locale, user }: AdminSidebarProps) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isSuperAdmin = user.role === "super_admin";
  const filteredNav = navigation.filter(
    (item) => !item.superAdminOnly || isSuperAdmin
  );

  const isActive = (href: string) => {
    const adminPath = `/${locale}/admin${href}`;
    return pathname === adminPath || pathname?.startsWith(adminPath + "/");
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-court rounded-lg border border-line text-chalk"
      >
        {isMobileMenuOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <Menu className="w-6 h-6" />
        )}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-court border-r border-line transform transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-line">
            <Link
              href={`/${locale}/admin`}
              className="text-xl font-bold text-chalk font-barlow uppercase"
            >
              Gymnase Admin
            </Link>
            <p className="text-xs text-chalk/60 mt-1">{user.name}</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            {filteredNav.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={`/${locale}/admin${item.href}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    active
                      ? "bg-gold/20 text-gold"
                      : "text-chalk/80 hover:bg-night hover:text-chalk"
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="font-medium">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-line">
            <Link
              href={`/${locale}`}
              className="flex items-center gap-2 text-chalk/60 hover:text-chalk transition-colors text-sm"
            >
              Retour au site
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-night/80 z-30"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
}
