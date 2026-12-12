"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DataTable, { Column, Filter } from "@/components/admin/ui/DataTable";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import { useToast } from "@/components/admin/ui/ToastProvider";
import Button from "@/components/ui/Button";
import {
  Plus,
  Edit2,
  Eye,
  Upload,
  UserCheck,
  UserX,
  UserMinus,
  Download,
} from "lucide-react";
import Link from "next/link";
import { updateMemberStatus } from "@/app/actions/members";

interface Member {
  id: string;
  memberCode: string;
  firstName: string;
  lastName: string;
  gender: string | null;
  dateOfBirth: string | null;
  phone: string | null;
  status: "active" | "inactive" | "suspended";
  levelOrBelt: string | null;
  photo: string | null;
  joinDate: string;
}

interface DuesPlan {
  id: string;
  year: number;
  amountMinor: number;
  currency: string;
}

interface Department {
  id: string;
  name: { fr: string; ht: string; en: string };
}

interface DuesStatus {
  status: "paid" | "partial" | "unpaid" | "overdue" | "exempt";
  amountPaid: number;
  amountDue: number;
}

interface MembersClientProps {
  department: Department;
  initialMembers: (Member & { duesStatus?: DuesStatus })[];
  duesPlan: DuesPlan | null;
  locale: string;
  userRole: string;
}

export default function MembersClient({
  department,
  initialMembers,
  duesPlan,
  locale,
  userRole,
}: MembersClientProps) {
  const router = useRouter();
  const toast = useToast();
  const [members, setMembers] = useState(initialMembers);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<
    "activate" | "deactivate" | "suspend" | null
  >(null);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);

  const calculateAge = (dateOfBirth: string | null) => {
    if (!dateOfBirth) return null;
    const today = new Date();
    const birth = new Date(dateOfBirth);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const getDuesStatusBadge = (status?: DuesStatus) => {
    if (!status) return null;

    const badges = {
      paid: { label: "Payé", color: "bg-green-500/20 text-green-500 border-green-500/30" },
      partial: { label: "Partiel", color: "bg-gold/20 text-gold border-gold/30" },
      unpaid: { label: "Impayé", color: "bg-chalk/20 text-chalk/80 border-line" },
      overdue: { label: "En retard", color: "bg-haiti-red/20 text-haiti-red border-haiti-red/30" },
      exempt: { label: "Exempté", color: "bg-blue-500/20 text-blue-500 border-blue-500/30" },
    };

    const badge = badges[status.status];
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded border ${badge.color}`}>
        {badge.label}
      </span>
    );
  };

  const columns: Column<Member & { duesStatus?: DuesStatus }>[] = [
    {
      key: "photo",
      label: "",
      render: (row) => (
        <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center overflow-hidden">
          {row.photo ? (
            <img src={row.photo} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-gold font-semibold">
              {row.firstName.charAt(0)}
              {row.lastName.charAt(0)}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "memberCode",
      label: "Code",
      sortable: true,
      render: (row) => <span className="font-mono text-sm">{row.memberCode}</span>,
    },
    {
      key: "fullName",
      label: "Nom",
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-medium text-chalk">
            {row.firstName} {row.lastName}
          </p>
          {row.phone && (
            <p className="text-xs text-chalk/60">{row.phone}</p>
          )}
        </div>
      ),
    },
    {
      key: "age",
      label: "Âge",
      sortable: true,
      render: (row) => {
        const age = calculateAge(row.dateOfBirth);
        return age !== null ? <span>{age} ans</span> : <span className="text-chalk/40">—</span>;
      },
    },
    {
      key: "gender",
      label: "Genre",
      render: (row) => {
        const labels = { male: "M", female: "F", other: "Autre" };
        return row.gender ? labels[row.gender as keyof typeof labels] : "—";
      },
    },
    {
      key: "levelOrBelt",
      label: "Niveau",
      sortable: true,
      render: (row) => row.levelOrBelt || <span className="text-chalk/40">—</span>,
    },
    {
      key: "status",
      label: "Statut",
      sortable: true,
      render: (row) => {
        const badges = {
          active: { label: "Actif", color: "bg-green-500/20 text-green-500" },
          inactive: { label: "Inactif", color: "bg-chalk/20 text-chalk/60" },
          suspended: { label: "Suspendu", color: "bg-haiti-red/20 text-haiti-red" },
        };
        const badge = badges[row.status];
        return (
          <span className={`px-2 py-1 text-xs font-medium rounded ${badge.color}`}>
            {badge.label}
          </span>
        );
      },
    },
    {
      key: "duesStatus",
      label: `Cotisation ${duesPlan?.year || new Date().getFullYear()}`,
      render: (row) => getDuesStatusBadge(row.duesStatus),
    },
  ];

  const filters: Filter[] = [
    {
      key: "status",
      label: "Statut",
      options: [
        { value: "active", label: "Actif" },
        { value: "inactive", label: "Inactif" },
        { value: "suspended", label: "Suspendu" },
      ],
    },
    ...(duesPlan
      ? [
          {
            key: "duesStatus.status",
            label: "Cotisation",
            options: [
              { value: "paid", label: "Payé" },
              { value: "partial", label: "Partiel" },
              { value: "unpaid", label: "Impayé" },
              { value: "overdue", label: "En retard" },
              { value: "exempt", label: "Exempté" },
            ],
          },
        ]
      : []),
    {
      key: "gender",
      label: "Genre",
      options: [
        { value: "male", label: "Masculin" },
        { value: "female", label: "Féminin" },
        { value: "other", label: "Autre" },
      ],
    },
  ];

  const handleBulkStatusChange = async () => {
    if (!bulkAction || selectedMembers.length === 0) return;

    setIsBulkProcessing(true);
    try {
      const statusMap = {
        activate: "active" as const,
        deactivate: "inactive" as const,
        suspend: "suspended" as const,
      };

      const newStatus = statusMap[bulkAction];

      // Update all selected members
      const results = await Promise.all(
        selectedMembers.map((id) => updateMemberStatus(id, newStatus))
      );

      const successCount = results.filter((r) => r.success).length;
      const failCount = results.length - successCount;

      if (successCount > 0) {
        setMembers((prev) =>
          prev.map((m) =>
            selectedMembers.includes(m.id) ? { ...m, status: newStatus } : m
          )
        );
        toast.success(
          "Statuts mis à jour",
          `${successCount} membre${successCount > 1 ? "s" : ""} mis à jour${
            failCount > 0 ? `, ${failCount} échec${failCount > 1 ? "s" : ""}` : ""
          }`
        );
      } else {
        toast.error("Erreur", "Échec de la mise à jour des statuts");
      }

      setSelectedMembers([]);
      setBulkAction(null);
    } catch (error) {
      toast.error("Erreur", "Une erreur est survenue");
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleDownloadTemplate = () => {
    const csv = [
      "firstName,lastName,gender,dateOfBirth,phone,whatsapp,email,neighborhood,guardianName,guardianPhone,emergencyContact,levelOrBelt,notes",
      '"Jean","Dupont","male","2010-05-15","+50937123456","+50937123456","jean@example.com","Centre-ville","Marie Dupont","+50937654321","+50937654321","Débutant","Notes optionnelles"',
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `modele-import-${department.name.fr.toLowerCase().replace(/\s+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <Link
              href={`/${locale}/admin/dept/${department.id}`}
              className="text-chalk/60 hover:text-chalk transition-colors"
            >
              {department.name.fr}
            </Link>
            <span className="text-chalk/40">/</span>
            <h1 className="text-3xl font-bold text-chalk">Membres</h1>
          </div>
          <p className="text-chalk/60 mt-1">
            {members.length} membre{members.length > 1 ? "s" : ""}
          </p>
        </div>

        <div className="flex gap-3">
          <Button
            variant="ghost"
            onClick={handleDownloadTemplate}
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Modèle CSV
          </Button>
          <Link href={`/${locale}/admin/dept/${department.id}/members/import`}>
            <Button variant="outline" className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              Importer CSV
            </Button>
          </Link>
          <Link href={`/${locale}/admin/dept/${department.id}/members/new`}>
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Nouveau membre
            </Button>
          </Link>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedMembers.length > 0 && (
        <div className="bg-gold/10 border border-gold/30 rounded-lg p-4 flex items-center justify-between">
          <p className="text-chalk font-medium">
            {selectedMembers.length} membre{selectedMembers.length > 1 ? "s" : ""}{" "}
            sélectionné{selectedMembers.length > 1 ? "s" : ""}
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setBulkAction("activate")}
              className="flex items-center gap-2"
            >
              <UserCheck className="w-4 h-4" />
              Activer
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setBulkAction("deactivate")}
              className="flex items-center gap-2"
            >
              <UserX className="w-4 h-4" />
              Désactiver
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setBulkAction("suspend")}
              className="flex items-center gap-2 text-haiti-red"
            >
              <UserMinus className="w-4 h-4" />
              Suspendre
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      <DataTable
        columns={columns}
        data={members}
        searchable
        searchKeys={["firstName", "lastName", "memberCode", "phone"]}
        searchPlaceholder="Rechercher par nom, code ou téléphone..."
        filters={filters}
        exportFileName={`membres-${department.name.fr.toLowerCase()}`}
        onRowClick={(row) =>
          router.push(`/${locale}/admin/dept/${department.id}/members/${row.id}`)
        }
        actions={(row) => (
          <>
            <Link href={`/${locale}/admin/dept/${department.id}/members/${row.id}`}>
              <button
                className="p-2 text-chalk/60 hover:text-gold transition-colors"
                title="Voir"
              >
                <Eye className="w-4 h-4" />
              </button>
            </Link>
            <Link href={`/${locale}/admin/dept/${department.id}/members/${row.id}/edit`}>
              <button
                className="p-2 text-chalk/60 hover:text-gold transition-colors"
                title="Modifier"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </Link>
          </>
        )}
      />

      {/* Bulk Action Confirmation */}
      <ConfirmDialog
        isOpen={!!bulkAction}
        onClose={() => !isBulkProcessing && setBulkAction(null)}
        onConfirm={handleBulkStatusChange}
        title={
          bulkAction === "activate"
            ? "Activer les membres sélectionnés ?"
            : bulkAction === "deactivate"
            ? "Désactiver les membres sélectionnés ?"
            : "Suspendre les membres sélectionnés ?"
        }
        description={`Cette action modifiera le statut de ${selectedMembers.length} membre${
          selectedMembers.length > 1 ? "s" : ""
        }.`}
        confirmLabel="Confirmer"
        variant={bulkAction === "suspend" ? "danger" : "default"}
        isLoading={isBulkProcessing}
      />
    </div>
  );
}
