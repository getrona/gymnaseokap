"use client";

import { useState } from "react";
import DataTable, { Column } from "@/components/admin/ui/DataTable";
import FormDrawer from "@/components/admin/ui/FormDrawer";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import { useToast } from "@/components/admin/ui/ToastProvider";
import Button from "@/components/ui/Button";
import { Plus, Edit2, Trash2 } from "lucide-react";
import DepartmentForm from "./DepartmentForm";
import {
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "@/app/actions/departments";

interface Department {
  id: string;
  name: { fr: string; ht: string; en: string };
  description: { fr: string; ht: string; en: string } | null;
  colorAccent: string | null;
  createdAt: Date;
}

interface DepartmentsClientProps {
  initialDepartments: Department[];
}

export default function DepartmentsClient({
  initialDepartments,
}: DepartmentsClientProps) {
  const toast = useToast();
  const [departments, setDepartments] = useState(initialDepartments);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] =
    useState<Department | null>(null);
  const [deletingDepartment, setDeletingDepartment] =
    useState<Department | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const columns: Column<Department>[] = [
    {
      key: "name.fr",
      label: "Nom",
      sortable: true,
      render: (row) => row.name.fr,
    },
    {
      key: "colorAccent",
      label: "Couleur",
      render: (row) => (
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded border border-line"
            style={{ backgroundColor: row.colorAccent || "#F5B700" }}
          />
          <span className="text-xs text-chalk/60">
            {row.colorAccent || "#F5B700"}
          </span>
        </div>
      ),
    },
    {
      key: "createdAt",
      label: "Créé le",
      sortable: true,
      render: (row) =>
        new Date(row.createdAt).toLocaleDateString("fr-FR", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
    },
  ];

  const handleCreate = () => {
    setEditingDepartment(null);
    setIsFormOpen(true);
  };

  const handleEdit = (department: Department) => {
    setEditingDepartment(department);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (editingDepartment) {
        // Update
        const result = await updateDepartment(editingDepartment.id, data);
        if (result.success && result.data) {
          setDepartments((prev) =>
            prev.map((dept) =>
              dept.id === editingDepartment.id ? result.data! : dept
            )
          );
          toast.success("Département mis à jour", "Les modifications ont été enregistrées");
        } else {
          toast.error("Erreur", result.error || "Échec de la mise à jour");
        }
      } else {
        // Create
        const result = await createDepartment(data);
        if (result.success && result.data) {
          setDepartments((prev) => [result.data!, ...prev]);
          toast.success("Département créé", "Le nouveau département a été ajouté");
        } else {
          toast.error("Erreur", result.error || "Échec de la création");
        }
      }
      setIsFormOpen(false);
    } catch (error) {
      toast.error("Erreur", "Une erreur est survenue");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingDepartment) return;

    setIsDeleting(true);
    try {
      const result = await deleteDepartment(deletingDepartment.id);
      if (result.success) {
        setDepartments((prev) =>
          prev.filter((dept) => dept.id !== deletingDepartment.id)
        );
        toast.success("Département supprimé", "Le département a été supprimé avec succès");
        setDeletingDepartment(null);
      } else {
        toast.error("Erreur", result.error || "Échec de la suppression");
      }
    } catch (error) {
      toast.error("Erreur", "Une erreur est survenue");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-chalk">Départements</h1>
          <p className="text-chalk/60 mt-1">
            Gérer les sports et activités du gymnase
          </p>
        </div>
        <Button onClick={handleCreate} className="flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Nouveau département
        </Button>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={departments}
        searchable
        searchKeys={["name.fr", "name.ht", "name.en"]}
        searchPlaceholder="Rechercher un département..."
        exportFileName="departements"
        actions={(row) => (
          <>
            <button
              onClick={() => handleEdit(row)}
              className="p-2 text-chalk/60 hover:text-gold transition-colors"
              title="Modifier"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setDeletingDepartment(row)}
              className="p-2 text-chalk/60 hover:text-haiti-red transition-colors"
              title="Supprimer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </>
        )}
      />

      {/* Form Drawer */}
      <FormDrawer
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingDepartment ? "Modifier le département" : "Nouveau département"}
        description={
          editingDepartment
            ? "Modifier les informations du département"
            : "Créer un nouveau département sportif"
        }
        size="md"
      >
        <DepartmentForm
          department={editingDepartment}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsFormOpen(false)}
        />
      </FormDrawer>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingDepartment}
        onClose={() => !isDeleting && setDeletingDepartment(null)}
        onConfirm={handleDeleteConfirm}
        title="Supprimer ce département ?"
        description={`Êtes-vous sûr de vouloir supprimer "${deletingDepartment?.name.fr}" ? Cette action est irréversible et supprimera également tous les membres, horaires et données associés.`}
        confirmLabel="Supprimer"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
