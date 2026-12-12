"use client";

import { useState } from "react";
import { useToast } from "@/components/admin/ui/ToastProvider";
import Button from "@/components/ui/Button";
import FormDrawer from "@/components/admin/ui/FormDrawer";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import I18nField from "@/components/admin/ui/I18nField";
import { Plus, Edit2, Trash2, AlertTriangle, ExternalLink, Eye } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  createSchedule,
  updateSchedule,
  deleteSchedule,
} from "@/app/actions/schedules";

const scheduleSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Format HH:MM requis"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Format HH:MM requis"),
  groupLabel: z.object({
    fr: z.string(),
    ht: z.string(),
    en: z.string(),
  }).optional(),
}).refine((data) => data.startTime < data.endTime, {
  message: "L'heure de fin doit être après l'heure de début",
  path: ["endTime"],
});

type ScheduleFormData = z.infer<typeof scheduleSchema>;

interface Schedule {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  groupLabel: { fr: string; ht: string; en: string } | null;
}

interface Department {
  id: string;
  slug: string;
  name: { fr: string; ht: string; en: string };
}

interface SchedulesClientProps {
  department: Department;
  initialSchedules: Schedule[];
  locale: string;
}

const daysOfWeek = [
  { value: 0, label: "Dimanche" },
  { value: 1, label: "Lundi" },
  { value: 2, label: "Mardi" },
  { value: 3, label: "Mercredi" },
  { value: 4, label: "Jeudi" },
  { value: 5, label: "Vendredi" },
  { value: 6, label: "Samedi" },
];

export default function SchedulesClient({
  department,
  initialSchedules,
  locale,
}: SchedulesClientProps) {
  const toast = useToast();
  const [schedules, setSchedules] = useState(initialSchedules);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [deletingSchedule, setDeletingSchedule] = useState<Schedule | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [overlapWarning, setOverlapWarning] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ScheduleFormData>({
    resolver: zodResolver(scheduleSchema),
  });

  const handleCreate = () => {
    setEditingSchedule(null);
    reset({
      dayOfWeek: 1,
      startTime: "09:00",
      endTime: "10:00",
      groupLabel: { fr: "", ht: "", en: "" },
    });
    setOverlapWarning(null);
    setIsFormOpen(true);
  };

  const handleEdit = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    reset({
      dayOfWeek: schedule.dayOfWeek,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      groupLabel: schedule.groupLabel || { fr: "", ht: "", en: "" },
    });
    setOverlapWarning(null);
    setIsFormOpen(true);
  };

  const checkOverlap = (data: ScheduleFormData, excludeId?: string) => {
    const overlapping = schedules.find((s) => {
      if (s.id === excludeId) return false;
      if (s.dayOfWeek !== data.dayOfWeek) return false;

      // Check if time ranges overlap
      const existingStart = s.startTime;
      const existingEnd = s.endTime;
      const newStart = data.startTime;
      const newEnd = data.endTime;

      return !(newEnd <= existingStart || newStart >= existingEnd);
    });

    if (overlapping) {
      const day = daysOfWeek.find((d) => d.value === data.dayOfWeek)?.label;
      return `Conflit détecté: ${day} ${overlapping.startTime}-${overlapping.endTime}${
        overlapping.groupLabel?.fr ? ` (${overlapping.groupLabel.fr})` : ""
      }`;
    }

    return null;
  };

  const onSubmit = async (data: ScheduleFormData) => {
    // Check for overlaps
    const overlap = checkOverlap(data, editingSchedule?.id);
    if (overlap) {
      setOverlapWarning(overlap);
      return;
    }

    try {
      if (editingSchedule) {
        // Update
        const result = await updateSchedule(editingSchedule.id, data);
        if (result.success && result.data) {
          setSchedules((prev) =>
            prev.map((s) => (s.id === editingSchedule.id ? result.data! : s))
          );
          toast.success("Horaire mis à jour", "Les modifications ont été enregistrées");
          setIsFormOpen(false);
        } else {
          toast.error("Erreur", result.error || "Échec de la mise à jour");
        }
      } else {
        // Create
        const result = await createSchedule(department.id, data);
        if (result.success && result.data) {
          setSchedules((prev) => [...prev, result.data!]);
          toast.success("Horaire ajouté", "Le nouvel horaire a été créé");
          setIsFormOpen(false);
        } else {
          toast.error("Erreur", result.error || "Échec de la création");
        }
      }
    } catch (error) {
      toast.error("Erreur", "Une erreur est survenue");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingSchedule) return;

    setIsDeleting(true);
    try {
      const result = await deleteSchedule(deletingSchedule.id);
      if (result.success) {
        setSchedules((prev) => prev.filter((s) => s.id !== deletingSchedule.id));
        toast.success("Horaire supprimé", "L'horaire a été retiré");
        setDeletingSchedule(null);
      } else {
        toast.error("Erreur", result.error || "Échec de la suppression");
      }
    } catch (error) {
      toast.error("Erreur", "Une erreur est survenue");
    } finally {
      setIsDeleting(false);
    }
  };

  // Group schedules by day
  const schedulesByDay = daysOfWeek.map((day) => ({
    ...day,
    schedules: schedules
      .filter((s) => s.dayOfWeek === day.value)
      .sort((a, b) => a.startTime.localeCompare(b.startTime)),
  }));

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
            <h1 className="text-3xl font-bold text-chalk">Horaires</h1>
          </div>
          <p className="text-chalk/60 mt-1">
            Gérer les créneaux d&apos;entraînement hebdomadaires
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            href={`/${locale}/sports/${department.slug}`}
            target="_blank"
            className="inline-flex"
          >
            <Button variant="ghost" className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Voir la page publique
              <ExternalLink className="w-3 h-3" />
            </Button>
          </Link>
          <Button onClick={handleCreate} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Ajouter un horaire
          </Button>
        </div>
      </div>

      {/* Schedule Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {schedulesByDay.map((day) => (
          <div key={day.value} className="bg-court rounded-xl border border-line p-4">
            <h3 className="font-semibold text-chalk mb-3">{day.label}</h3>

            {day.schedules.length === 0 ? (
              <p className="text-chalk/40 text-sm italic">Aucun horaire</p>
            ) : (
              <div className="space-y-2">
                {day.schedules.map((schedule) => (
                  <div
                    key={schedule.id}
                    className="bg-night/50 rounded-lg p-3 group hover:bg-night transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-chalk">
                          {schedule.startTime} - {schedule.endTime}
                        </p>
                        {schedule.groupLabel?.fr && (
                          <p className="text-sm text-chalk/60 truncate">
                            {schedule.groupLabel.fr}
                          </p>
                        )}
                      </div>

                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEdit(schedule)}
                          className="p-1.5 text-chalk/60 hover:text-gold transition-colors"
                          title="Modifier"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeletingSchedule(schedule)}
                          className="p-1.5 text-chalk/60 hover:text-haiti-red transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Form Drawer */}
      <FormDrawer
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setOverlapWarning(null);
        }}
        title={editingSchedule ? "Modifier l'horaire" : "Ajouter un horaire"}
        size="md"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Overlap Warning */}
          {overlapWarning && (
            <div className="p-4 bg-gold/10 border border-gold/30 rounded-lg flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-chalk">Conflit d&apos;horaire</p>
                <p className="text-sm text-chalk/80 mt-1">{overlapWarning}</p>
              </div>
            </div>
          )}

          {/* Day of Week */}
          <div>
            <label className="block text-chalk font-medium mb-2">
              Jour de la semaine <span className="text-gold">*</span>
            </label>
            <select
              {...register("dayOfWeek", { valueAsNumber: true })}
              className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
            >
              {daysOfWeek.map((day) => (
                <option key={day.value} value={day.value}>
                  {day.label}
                </option>
              ))}
            </select>
            {errors.dayOfWeek && (
              <p className="mt-1 text-sm text-haiti-red">
                {errors.dayOfWeek.message}
              </p>
            )}
          </div>

          {/* Time Range */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-chalk font-medium mb-2">
                Heure de début <span className="text-gold">*</span>
              </label>
              <input
                type="time"
                {...register("startTime")}
                className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
              />
              {errors.startTime && (
                <p className="mt-1 text-sm text-haiti-red">
                  {errors.startTime.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-chalk font-medium mb-2">
                Heure de fin <span className="text-gold">*</span>
              </label>
              <input
                type="time"
                {...register("endTime")}
                className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
              />
              {errors.endTime && (
                <p className="mt-1 text-sm text-haiti-red">
                  {errors.endTime.message}
                </p>
              )}
            </div>
          </div>

          {/* Group Label */}
          <I18nField
            label="Étiquette de groupe"
            name="groupLabel"
            register={register}
            errors={errors}
            type="text"
            placeholder="Ex: Enfants, Débutants, Avancés..."
            description="Facultatif • Affiché sur la page publique pour distinguer les groupes"
          />

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t border-line">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setIsFormOpen(false);
                setOverlapWarning(null);
              }}
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Enregistrement..."
                : editingSchedule
                ? "Mettre à jour"
                : "Ajouter"}
            </Button>
          </div>
        </form>
      </FormDrawer>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingSchedule}
        onClose={() => !isDeleting && setDeletingSchedule(null)}
        onConfirm={handleDeleteConfirm}
        title="Supprimer cet horaire ?"
        description={
          deletingSchedule
            ? `${daysOfWeek[deletingSchedule.dayOfWeek].label} ${deletingSchedule.startTime}-${deletingSchedule.endTime}${
                deletingSchedule.groupLabel?.fr
                  ? ` (${deletingSchedule.groupLabel.fr})`
                  : ""
              }`
            : ""
        }
        confirmLabel="Supprimer"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
