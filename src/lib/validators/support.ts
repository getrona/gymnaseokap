import { z } from "zod";

// Material pledge form
export const materialPledgeSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  country: z.string().optional(),
  organization: z.string().optional(),
  itemType: z.enum([
    "solar_panels",
    "batteries",
    "inverters",
    "lighting",
    "cables",
    "sports_equipment",
    "other",
  ]),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
  message: z.string().optional(),
  needId: z.string().uuid().optional(),
  projectId: z.string().uuid().optional(),
  isAnonymous: z.boolean().default(false),
  showPublicly: z.boolean().default(true),
  honeypot: z.string().max(0, "Bot detected"),
});

export type MaterialPledgeInput = z.infer<typeof materialPledgeSchema>;

// Volunteer form
export const volunteerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  country: z.string().optional(),
  organization: z.string().optional(),
  skills: z.array(z.string()).min(1, "Select at least one skill"),
  message: z.string().min(10, "Please describe your experience and availability"),
  honeypot: z.string().max(0, "Bot detected"),
});

export type VolunteerInput = z.infer<typeof volunteerSchema>;

// Partnership inquiry form
export const partnershipSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  organization: z.string().min(2, "Organization name required"),
  tier: z.enum(["gold", "silver", "bronze", "custom"]).optional(),
  message: z.string().min(20, "Please describe your partnership proposal"),
  honeypot: z.string().max(0, "Bot detected"),
});

export type PartnershipInput = z.infer<typeof partnershipSchema>;
