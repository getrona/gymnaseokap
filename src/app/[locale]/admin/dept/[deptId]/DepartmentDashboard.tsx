"use client";

import { Users, DollarSign, Calendar, TrendingUp } from "lucide-react";
import Button from "@/components/ui/Button";
import Link from "next/link";

interface DepartmentStats {
  totalMembers: number;
  activeMembers: number;
  inactiveMembers: number;
  suspendedMembers: number;
  currentYearDues: {
    totalExpected: number;
    totalCollected: number;
    currency: string;
    paid: number;
    partial: number;
    unpaid: number;
    overdue: number;
    exempt: number;
  };
  upcomingEvents: Array<{
    id: string;
    title: { fr: string; ht: string; en: string };
    date: Date;
  }>;
}

interface Department {
  id: string;
  name: { fr: string; ht: string; en: string };
  colorAccent: string | null;
}

interface DepartmentDashboardProps {
  department: Department;
  stats: DepartmentStats;
  locale: string;
  userRole: string;
}

export default function DepartmentDashboard({
  department,
  stats,
  locale,
  userRole,
}: DepartmentDashboardProps) {
  const duesPercent =
    stats.currentYearDues.totalExpected > 0
      ? Math.round(
          (stats.currentYearDues.totalCollected /
            stats.currentYearDues.totalExpected) *
            100
        )
      : 0;

  const formatCurrency = (amountMinor: number, currency: string) => {
    const amount = amountMinor / 100;
    if (currency === "HTG") {
      return `${amount.toLocaleString("fr-FR")} HTG`;
    }
    return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-chalk">
            {department.name.fr}
          </h1>
          <p className="text-chalk/60 mt-1">Tableau de bord du département</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Link href={`/${locale}/admin/dept/${department.id}/members/new`}>
          <Button className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Ajouter un membre
          </Button>
        </Link>
        <Link href={`/${locale}/admin/dept/${department.id}/payments/new`}>
          <Button variant="outline" className="flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            Enregistrer un paiement
          </Button>
        </Link>
        <Link href={`/${locale}/admin/dept/${department.id}/events/new`}>
          <Button variant="ghost" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Publier un événement
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Members */}
        <div className="bg-court rounded-xl border border-line p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-chalk/60">
              Membres actifs
            </h3>
            <Users className="w-5 h-5 text-gold" />
          </div>
          <p className="text-3xl font-bold text-chalk">
            {stats.activeMembers}
          </p>
          <p className="text-sm text-chalk/60 mt-1">
            sur {stats.totalMembers} membres
          </p>
        </div>

        {/* Inactive Members */}
        <div className="bg-court rounded-xl border border-line p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-chalk/60">Inactifs</h3>
            <Users className="w-5 h-5 text-chalk/40" />
          </div>
          <p className="text-3xl font-bold text-chalk">
            {stats.inactiveMembers}
          </p>
          {stats.suspendedMembers > 0 && (
            <p className="text-sm text-haiti-red mt-1">
              {stats.suspendedMembers} suspendus
            </p>
          )}
        </div>

        {/* Dues Collection */}
        <div className="bg-court rounded-xl border border-line p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-chalk/60">
              Cotisations {new Date().getFullYear()}
            </h3>
            <TrendingUp className="w-5 h-5 text-gold" />
          </div>
          <p className="text-2xl font-bold text-chalk">
            {formatCurrency(
              stats.currentYearDues.totalCollected,
              stats.currentYearDues.currency
            )}
          </p>
          <div className="mt-2">
            <div className="flex items-center justify-between text-xs text-chalk/60 mb-1">
              <span>{duesPercent}%</span>
              <span>
                {formatCurrency(
                  stats.currentYearDues.totalExpected,
                  stats.currentYearDues.currency
                )}
              </span>
            </div>
            <div className="w-full h-2 bg-line rounded-full overflow-hidden">
              <div
                className="h-full bg-gold"
                style={{ width: `${Math.min(duesPercent, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Dues Status Breakdown */}
        <div className="bg-court rounded-xl border border-line p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-chalk/60">
              Statut paiements
            </h3>
            <DollarSign className="w-5 h-5 text-gold" />
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-chalk/60">Payé</span>
              <span className="font-semibold text-green-500">
                {stats.currentYearDues.paid}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-chalk/60">Partiel</span>
              <span className="font-semibold text-gold">
                {stats.currentYearDues.partial}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-chalk/60">Impayé</span>
              <span className="font-semibold text-chalk/80">
                {stats.currentYearDues.unpaid}
              </span>
            </div>
            {stats.currentYearDues.overdue > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-chalk/60">En retard</span>
                <span className="font-semibold text-haiti-red">
                  {stats.currentYearDues.overdue}
                </span>
              </div>
            )}
            {stats.currentYearDues.exempt > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-chalk/60">Exempté</span>
                <span className="font-semibold text-blue-400">
                  {stats.currentYearDues.exempt}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Events */}
      {stats.upcomingEvents.length > 0 && (
        <div className="bg-court rounded-xl border border-line p-6">
          <h3 className="text-lg font-semibold text-chalk mb-4">
            Événements à venir
          </h3>
          <div className="space-y-3">
            {stats.upcomingEvents.map((event) => (
              <div
                key={event.id}
                className="flex items-center justify-between p-3 bg-night/50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-chalk">{event.title.fr}</p>
                  <p className="text-sm text-chalk/60">
                    {new Date(event.date).toLocaleDateString("fr-FR", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })}
                  </p>
                </div>
                <Calendar className="w-5 h-5 text-gold" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Members Link */}
      <div className="bg-court rounded-xl border border-line p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-chalk">
              Gérer les membres
            </h3>
            <p className="text-sm text-chalk/60 mt-1">
              Voir la liste complète, ajouter, modifier, importer
            </p>
          </div>
          <Link href={`/${locale}/admin/dept/${department.id}/members`}>
            <Button>Voir tous les membres</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
