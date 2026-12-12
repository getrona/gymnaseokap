import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  integer,
  boolean,
  date,
  time,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ============================================================================
// BETTER AUTH TABLES
// ============================================================================

export const user = pgTable(
  "user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    role: text("role", { enum: ["super_admin", "dept_admin"] })
      .notNull()
      .default("dept_admin"),
    isActive: boolean("is_active").notNull().default(true),
    mustChangePassword: boolean("must_change_password")
      .notNull()
      .default(false),
  },
  (table) => [index("user_email_idx").on(table.email)]
);

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [
    index("session_user_id_idx").on(table.userId),
    index("session_token_idx").on(table.token),
  ]
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", {
      withTimezone: true,
    }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
      withTimezone: true,
    }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("account_user_id_idx").on(table.userId),
    uniqueIndex("account_provider_account_idx").on(
      table.providerId,
      table.accountId
    ),
  ]
);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ============================================================================
// DEPARTMENTS & COACHES
// ============================================================================

export const departments = pgTable(
  "departments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    name: jsonb("name").$type<{ fr: string; ht: string; en: string }>().notNull(),
    shortDescription: jsonb("short_description")
      .$type<{ fr: string; ht: string; en: string }>()
      .notNull(),
    description: jsonb("description").$type<{ fr: string; ht: string; en: string }>(),
    category: text("category", {
      enum: ["raquette", "ballon", "combat", "autre"],
    }).notNull(),
    coverImage: text("cover_image"),
    icon: text("icon"),
    colorAccent: text("color_accent"),
    ageGroups: jsonb("age_groups").$type<{ fr: string; ht: string; en: string }>(),
    contactWhatsapp: text("contact_whatsapp"),
    contactPhone: text("contact_phone"),
    isPublic: boolean("is_public").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("departments_slug_idx").on(table.slug),
    index("departments_category_idx").on(table.category),
    index("departments_is_public_idx").on(table.isPublic),
  ]
);

export const departmentAdmins = pgTable(
  "department_admins",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.departmentId] }),
    index("department_admins_user_id_idx").on(table.userId),
    index("department_admins_department_id_idx").on(table.departmentId),
  ]
);

export const departmentSchedules = pgTable(
  "department_schedules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
    dayOfWeek: integer("day_of_week").notNull(), // 0-6, 0=Sunday
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    groupLabel: jsonb("group_label").$type<{ fr: string; ht: string; en: string }>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("department_schedules_department_id_idx").on(table.departmentId),
    index("department_schedules_day_idx").on(table.dayOfWeek),
  ]
);

export const coaches = pgTable(
  "coaches",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    role: jsonb("role").$type<{ fr: string; ht: string; en: string }>().notNull(),
    bio: jsonb("bio").$type<{ fr: string; ht: string; en: string }>(),
    photo: text("photo"),
    isPublic: boolean("is_public").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("coaches_department_id_idx").on(table.departmentId),
    index("coaches_is_public_idx").on(table.isPublic),
  ]
);

// ============================================================================
// MEMBERS & DUES
// ============================================================================

export const members = pgTable(
  "members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
    memberCode: text("member_code").notNull().unique(), // e.g. TKD-2026-0001
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    gender: text("gender", { enum: ["male", "female", "other"] }),
    dateOfBirth: date("date_of_birth"),
    phone: text("phone"),
    whatsapp: text("whatsapp"),
    email: text("email"),
    neighborhood: text("neighborhood"),
    guardianName: text("guardian_name"),
    guardianPhone: text("guardian_phone"),
    emergencyContact: text("emergency_contact"),
    levelOrBelt: text("level_or_belt"),
    joinDate: date("join_date").notNull().defaultNow(),
    status: text("status", {
      enum: ["active", "inactive", "suspended"],
    })
      .notNull()
      .default("active"),
    photo: text("photo"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("members_department_id_idx").on(table.departmentId),
    index("members_member_code_idx").on(table.memberCode),
    index("members_status_idx").on(table.status),
  ]
);

export const duesPlans = pgTable(
  "dues_plans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id, { onDelete: "cascade" }),
    year: integer("year").notNull(),
    amountMinor: integer("amount_minor").notNull(), // cents/minor units
    currency: text("currency", { enum: ["HTG", "USD"] })
      .notNull()
      .default("HTG"),
    dueDate: date("due_date"),
    allowsInstallments: boolean("allows_installments")
      .notNull()
      .default(false),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("dues_plans_department_id_idx").on(table.departmentId),
    uniqueIndex("dues_plans_department_year_idx").on(
      table.departmentId,
      table.year
    ),
  ]
);

export const duesAdjustments = pgTable(
  "dues_adjustments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    duesPlanId: uuid("dues_plan_id")
      .notNull()
      .references(() => duesPlans.id, { onDelete: "cascade" }),
    type: text("type", {
      enum: ["discount_percent", "discount_fixed", "exempt"],
    }).notNull(),
    value: integer("value").notNull(), // percentage or minor units
    reason: text("reason").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("dues_adjustments_member_id_idx").on(table.memberId),
    index("dues_adjustments_dues_plan_id_idx").on(table.duesPlanId),
  ]
);

export const duesPayments = pgTable(
  "dues_payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    duesPlanId: uuid("dues_plan_id")
      .notNull()
      .references(() => duesPlans.id, { onDelete: "cascade" }),
    amountMinor: integer("amount_minor").notNull(),
    currency: text("currency", { enum: ["HTG", "USD"] })
      .notNull()
      .default("HTG"),
    paidOn: date("paid_on").notNull(),
    method: text("method", {
      enum: ["cash", "moncash", "natcash", "bank", "other"],
    }).notNull(),
    reference: text("reference"),
    receiptNumber: text("receipt_number").notNull().unique(), // sequential per year
    recordedBy: text("recorded_by")
      .notNull()
      .references(() => user.id),
    isVoid: boolean("is_void").notNull().default(false),
    voidReason: text("void_reason"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("dues_payments_member_id_idx").on(table.memberId),
    index("dues_payments_dues_plan_id_idx").on(table.duesPlanId),
    index("dues_payments_receipt_number_idx").on(table.receiptNumber),
    index("dues_payments_is_void_idx").on(table.isVoid),
  ]
);

// ============================================================================
// PROJECTS
// ============================================================================

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: jsonb("title").$type<{ fr: string; ht: string; en: string }>().notNull(),
    summary: jsonb("summary").$type<{ fr: string; ht: string; en: string }>().notNull(),
    body: jsonb("body").$type<{ fr: string; ht: string; en: string }>().notNull(),
    status: text("status", {
      enum: ["planned", "fundraising", "in_progress", "completed"],
    })
      .notNull()
      .default("planned"),
    goalMinor: integer("goal_minor").notNull().default(0),
    raisedMinor: integer("raised_minor").notNull().default(0),
    currency: text("currency", { enum: ["HTG", "USD"] })
      .notNull()
      .default("HTG"),
    coverImage: text("cover_image"),
    isFeatured: boolean("is_featured").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    raisedUpdatedAt: timestamp("raised_updated_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("projects_slug_idx").on(table.slug),
    index("projects_status_idx").on(table.status),
    index("projects_is_featured_idx").on(table.isFeatured),
  ]
);

export const projectNeeds = pgTable(
  "project_needs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    item: jsonb("item").$type<{ fr: string; ht: string; en: string }>().notNull(),
    quantityNeeded: integer("quantity_needed").notNull(),
    quantityPledged: integer("quantity_pledged").notNull().default(0),
    unitCostMinor: integer("unit_cost_minor"),
    currency: text("currency", { enum: ["HTG", "USD"] }).default("HTG"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("project_needs_project_id_idx").on(table.projectId)]
);

export const projectPhases = pgTable(
  "project_phases",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    title: jsonb("title").$type<{ fr: string; ht: string; en: string }>().notNull(),
    description: jsonb("description").$type<{ fr: string; ht: string; en: string }>(),
    status: text("status", {
      enum: ["pending", "in_progress", "completed"],
    })
      .notNull()
      .default("pending"),
    targetDate: date("target_date"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("project_phases_project_id_idx").on(table.projectId),
    index("project_phases_status_idx").on(table.status),
  ]
);

export const projectUpdates = pgTable(
  "project_updates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    title: jsonb("title").$type<{ fr: string; ht: string; en: string }>().notNull(),
    body: jsonb("body").$type<{ fr: string; ht: string; en: string }>().notNull(),
    images: text("images").array(),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("project_updates_project_id_idx").on(table.projectId),
    index("project_updates_published_at_idx").on(table.publishedAt),
  ]
);

export const projectExpenses = pgTable(
  "project_expenses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    description: jsonb("description").$type<{ fr: string; ht: string; en: string }>().notNull(),
    amountMinor: integer("amount_minor").notNull(),
    currency: text("currency", { enum: ["HTG", "USD"] })
      .notNull()
      .default("HTG"),
    spentOn: date("spent_on").notNull(),
    receiptUrl: text("receipt_url"),
    isPublic: boolean("is_public").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("project_expenses_project_id_idx").on(table.projectId),
    index("project_expenses_is_public_idx").on(table.isPublic),
  ]
);

export const pledges = pgTable(
  "pledges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id").references(() => projects.id, {
      onDelete: "cascade",
    }),
    needId: uuid("need_id").references(() => projectNeeds.id, {
      onDelete: "set null",
    }),
    type: text("type", {
      enum: ["money", "equipment", "labor", "expertise", "partnership"],
    }).notNull(),
    name: text("name").notNull(),
    email: text("email"),
    phone: text("phone"),
    country: text("country"),
    organization: text("organization"),
    description: text("description"),
    quantity: integer("quantity"),
    status: text("status", {
      enum: ["new", "contacted", "confirmed", "received", "declined"],
    })
      .notNull()
      .default("new"),
    isAnonymous: boolean("is_anonymous").notNull().default(false),
    showPublicly: boolean("show_publicly").notNull().default(true),
    adminNotes: text("admin_notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("pledges_project_id_idx").on(table.projectId),
    index("pledges_need_id_idx").on(table.needId),
    index("pledges_status_idx").on(table.status),
  ]
);

// ============================================================================
// POSTS (NEWS & EVENTS)
// ============================================================================

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: text("type", { enum: ["news", "event"] }).notNull(),
    slug: text("slug").notNull().unique(),
    title: jsonb("title").$type<{ fr: string; ht: string; en: string }>().notNull(),
    excerpt: jsonb("excerpt").$type<{ fr: string; ht: string; en: string }>(),
    body: jsonb("body").$type<{ fr: string; ht: string; en: string }>().notNull(),
    coverImage: text("cover_image"),
    departmentId: uuid("department_id").references(() => departments.id, {
      onDelete: "set null",
    }),
    eventStart: timestamp("event_start", { withTimezone: true }),
    eventEnd: timestamp("event_end", { withTimezone: true }),
    location: jsonb("location").$type<{ fr: string; ht: string; en: string }>(),
    status: text("status", { enum: ["draft", "pending", "published"] })
      .notNull()
      .default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("posts_type_idx").on(table.type),
    index("posts_slug_idx").on(table.slug),
    index("posts_status_idx").on(table.status),
    index("posts_department_id_idx").on(table.departmentId),
    index("posts_published_at_idx").on(table.publishedAt),
  ]
);

// ============================================================================
// MEDIA
// ============================================================================

export const media = pgTable(
  "media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: text("type", { enum: ["photo", "video"] }).notNull(),
    url: text("url").notNull(),
    thumbnailUrl: text("thumbnail_url"),
    externalUrl: text("external_url"),
    caption: jsonb("caption").$type<{ fr: string; ht: string; en: string }>(),
    album: text("album"),
    departmentId: uuid("department_id").references(() => departments.id, {
      onDelete: "set null",
    }),
    projectId: uuid("project_id").references(() => projects.id, {
      onDelete: "set null",
    }),
    sortOrder: integer("sort_order").notNull().default(0),
    isPublished: boolean("is_published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("media_type_idx").on(table.type),
    index("media_department_id_idx").on(table.departmentId),
    index("media_project_id_idx").on(table.projectId),
    index("media_is_published_idx").on(table.isPublished),
  ]
);

// ============================================================================
// ABOUT & CONTENT
// ============================================================================

export const partners = pgTable("partners", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  logo: text("logo"),
  website: text("website"),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const timelineEvents = pgTable(
  "timeline_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    year: integer("year").notNull(),
    title: jsonb("title").$type<{ fr: string; ht: string; en: string }>().notNull(),
    body: jsonb("body").$type<{ fr: string; ht: string; en: string }>().notNull(),
    image: text("image"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("timeline_events_year_idx").on(table.year)]
);

export const testimonials = pgTable(
  "testimonials",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    role: jsonb("role").$type<{ fr: string; ht: string; en: string }>(),
    quote: jsonb("quote").$type<{ fr: string; ht: string; en: string }>().notNull(),
    photo: text("photo"),
    isPublic: boolean("is_public").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("testimonials_is_public_idx").on(table.isPublic)]
);

export const teamMembers = pgTable("team_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  role: jsonb("role").$type<{ fr: string; ht: string; en: string }>().notNull(),
  bio: jsonb("bio").$type<{ fr: string; ht: string; en: string }>(),
  photo: text("photo"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const faqs = pgTable("faqs", {
  id: uuid("id").primaryKey().defaultRandom(),
  question: jsonb("question").$type<{ fr: string; ht: string; en: string }>().notNull(),
  answer: jsonb("answer").$type<{ fr: string; ht: string; en: string }>().notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ============================================================================
// SITE SETTINGS
// ============================================================================

export const siteSettings = pgTable("site_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  heroTitle: jsonb("hero_title").$type<{ fr: string; ht: string; en: string }>(),
  heroSubtitle: jsonb("hero_subtitle").$type<{ fr: string; ht: string; en: string }>(),
  missionStatement: jsonb("mission_statement").$type<{ fr: string; ht: string; en: string }>(),
  yearsServing: integer("years_serving"),
  sportsCount: integer("sports_count"),
  athletesCount: integer("athletes_count"),
  volunteersCount: integer("volunteers_count"),
  donationPaypal: text("donation_paypal"),
  donationGofundme: text("donation_gofundme"),
  donationZeffy: text("donation_zeffy"),
  donationCardLink: text("donation_card_link"),
  donationMoncashNumber: text("donation_moncash_number"),
  donationNatcashNumber: text("donation_natcash_number"),
  donationBankDetails: jsonb("donation_bank_details").$type<{ fr: string; ht: string; en: string }>(),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  contactWhatsapp: text("contact_whatsapp"),
  contactAddress: text("contact_address"),
  socialFacebook: text("social_facebook"),
  socialInstagram: text("social_instagram"),
  socialTwitter: text("social_twitter"),
  socialYoutube: text("social_youtube"),
  announcementBanner: jsonb("announcement_banner").$type<{ fr: string; ht: string; en: string }>(),
  requirePostApproval: boolean("require_post_approval")
    .notNull()
    .default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ============================================================================
// SYSTEM TABLES
// ============================================================================

export const contactMessages = pgTable(
  "contact_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    subject: text("subject"),
    message: text("message").notNull(),
    ipAddress: text("ip_address"),
    status: text("status", { enum: ["new", "read", "replied", "archived"] })
      .notNull()
      .default("new"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("contact_messages_status_idx").on(table.status),
    index("contact_messages_created_at_idx").on(table.createdAt),
  ]
);

export const rateLimits = pgTable(
  "rate_limits",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull().unique(), // e.g. "contact:192.168.1.1"
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    count: integer("count").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("rate_limits_key_idx").on(table.key),
    index("rate_limits_window_start_idx").on(table.windowStart),
  ]
);

export const auditLog = pgTable(
  "audit_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    action: text("action").notNull(), // e.g. "create", "update", "delete"
    tableName: text("table_name").notNull(),
    recordId: text("record_id").notNull(),
    diff: jsonb("diff").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("audit_log_user_id_idx").on(table.userId),
    index("audit_log_table_name_idx").on(table.tableName),
    index("audit_log_record_id_idx").on(table.recordId),
    index("audit_log_created_at_idx").on(table.createdAt),
  ]
);

// ============================================================================
// RELATIONS
// ============================================================================

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  departmentAdmins: many(departmentAdmins),
}));

export const departmentRelations = relations(departments, ({ many }) => ({
  departmentAdmins: many(departmentAdmins),
  schedules: many(departmentSchedules),
  coaches: many(coaches),
  members: many(members),
  duesPlans: many(duesPlans),
  posts: many(posts),
  media: many(media),
}));

export const departmentAdminsRelations = relations(
  departmentAdmins,
  ({ one }) => ({
    user: one(user, {
      fields: [departmentAdmins.userId],
      references: [user.id],
    }),
    department: one(departments, {
      fields: [departmentAdmins.departmentId],
      references: [departments.id],
    }),
  })
);

export const memberRelations = relations(members, ({ one, many }) => ({
  department: one(departments, {
    fields: [members.departmentId],
    references: [departments.id],
  }),
  duesAdjustments: many(duesAdjustments),
  duesPayments: many(duesPayments),
}));

export const projectRelations = relations(projects, ({ many }) => ({
  needs: many(projectNeeds),
  phases: many(projectPhases),
  updates: many(projectUpdates),
  expenses: many(projectExpenses),
  pledges: many(pledges),
  media: many(media),
}));
