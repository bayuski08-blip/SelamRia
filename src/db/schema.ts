import {
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/**
 * Parent accounts (privacy-first: only parent email, never child PII).
 */
export const parents = sqliteTable("parents", {
  id: text("id").primaryKey(),
  username: text("username").unique(),
  email: text("email").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Curriculum dive levels: Pantai Dangkal (PAUD), Taman Karang (TK A), Laut Biru (TK B).
 */
export const levels = sqliteTable("levels", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  ageGroup: text("age_group").notNull(),
  ageRange: text("age_range").notNull(),
  placeTitle: text("place_title").notNull(),
  placeSummary: text("place_summary").notNull(),
  depthLabel: text("depth_label").notNull(),
  sceneTheme: text("scene_theme").notNull(),
  voiceText: text("voice_text").notNull(),
  sortOrder: integer("sort_order").notNull(),
});

/**
 * Sea-animal chapters per curriculum level (Plan 3: 9 chapters per level = 27 chapters total).
 */
export const chapters = sqliteTable("chapters", {
  id: text("id").primaryKey(),
  levelId: text("level_id")
    .notNull()
    .references(() => levels.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  themeKey: text("theme_key"),
  characterName: text("character_name"),
  animalName: text("animal_name").notNull(),
  animalKind: text("animal_kind").notNull(),
  habitatNote: text("habitat_note").notNull(),
  voiceText: text("voice_text").notNull(),
  stickerLabel: text("sticker_label").notNull(),
  isFreeTrial: integer("is_free_trial", { mode: "boolean" })
    .notNull()
    .default(false),
  sortOrder: integer("sort_order").notNull(),
  statusTerbit: text("status_terbit").notNull().default("terbit"), // 'draf' | 'ditinjau' | 'terbit'
  versiNaskah: integer("versi_naskah").notNull().default(1),
  terbitPada: integer("terbit_pada", { mode: "timestamp" }),
});

/**
 * Four large entry parts per chapter: intip, utak-atik, bantu, jurnal.
 */
export const chapterParts = sqliteTable(
  "chapter_parts",
  {
    id: text("id").primaryKey(),
    chapterId: text("chapter_id")
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(), // 'intip' | 'utak-atik' | 'bantu' | 'jurnal'
    title: text("title").notNull(),
    objectName: text("object_name").notNull(),
    subtitle: text("subtitle").notNull(),
    audioUrl: text("audio_url"),
    voiceText: text("voice_text").notNull(),
    sortOrder: integer("sort_order").notNull(),
  },
  (table) => [
    uniqueIndex("chapter_parts_chapter_kind_idx").on(
      table.chapterId,
      table.kind
    ),
  ]
);

/**
 * Completed chapter & sticker milestones (no scores, no penalties, no child PII).
 */
export const childProgress = sqliteTable(
  "child_progress",
  {
    id: text("id").primaryKey(),
    parentId: text("parent_id").references(() => parents.id, {
      onDelete: "cascade",
    }),
    sessionKey: text("session_key").notNull(),
    levelId: text("level_id")
      .notNull()
      .references(() => levels.id, { onDelete: "cascade" }),
    chapterId: text("chapter_id")
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    completedAt: integer("completed_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
    sticker: text("sticker").notNull(),
  },
  (table) => [
    uniqueIndex("child_progress_session_chapter_idx").on(
      table.sessionKey,
      table.chapterId
    ),
  ]
);

/**
 * Individual part completion markers (so each of the 4 objects lights up on the map).
 */
export const chapterPartProgress = sqliteTable(
  "chapter_part_progress",
  {
    id: text("id").primaryKey(),
    parentId: text("parent_id").references(() => parents.id, {
      onDelete: "cascade",
    }),
    sessionKey: text("session_key").notNull(),
    chapterId: text("chapter_id")
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    partKind: text("part_kind").notNull(), // 'intip' | 'utak-atik' | 'bantu' | 'jurnal'
    completedAt: integer("completed_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("chapter_part_progress_session_chapter_kind_idx").on(
      table.sessionKey,
      table.chapterId,
      table.partKind
    ),
  ]
);

/**
 * Intro lesson slides for Intip part per chapter (gentle visual + Indonesian narration).
 */
export const intipLessons = sqliteTable(
  "intip_lessons",
  {
    id: text("id").primaryKey(),
    chapterId: text("chapter_id")
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull(),
    settingKey: text("setting_key"),
    title: text("title").notNull(),
    shortLine: text("short_line").notNull(),
    narration: text("narration").notNull(),
    audioUrl: text("audio_url"),
    badge: text("badge").notNull(),
    animalKind: text("animal_kind").notNull(),
    accentColor: text("accent_color").notNull(),
    backdropGradient: text("backdrop_gradient").notNull(),
  },
  (table) => [
    uniqueIndex("intip_lessons_chapter_sort_idx").on(
      table.chapterId,
      table.sortOrder
    ),
  ]
);

/**
 * Chapter-specific Utak-atik grouping sandbox sets (Plan 3: unique per chapter).
 */
export const utakAtikSets = sqliteTable("utak_atik_sets", {
  id: text("id").primaryKey(),
  chapterId: text("chapter_id")
    .notNull()
    .unique()
    .references(() => chapters.id, { onDelete: "cascade" }),
  introNarration: text("intro_narration").notNull(),
  shortPrompt: text("short_prompt").notNull(),
  zonesJson: text("zones_json").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Chapter-specific sea items inside an Utak-atik grouping sandbox.
 */
export const utakAtikItems = sqliteTable("utak_atik_items", {
  id: text("id").primaryKey(),
  setId: text("set_id")
    .notNull()
    .references(() => utakAtikSets.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  kind: text("kind").notNull(),
  colorTag: text("color_tag").notNull(),
  groupLabel: text("group_label"),
  sizeScale: text("size_scale").notNull().default("1"),
  pitchOffset: integer("pitch_offset").notNull().default(1),
  voiceReaction: text("voice_reaction").notNull(),
  initialZoneId: text("initial_zone_id").notNull().default("tray"),
  sortOrder: integer("sort_order").notNull(),
});

/**
 * Bank of voice-guided questions per chapter for the Bantu section (active + backup pool).
 */
export const questions = sqliteTable(
  "questions",
  {
    id: text("id").primaryKey(),
    chapterId: text("chapter_id")
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull(),
    type: text("type").notNull(), // pilih_gambar | ketuk_hitung | pilih_jawaban | urutkan | ambil_sejumlah | susun_suku_kata
    topic: text("topic"),
    difficulty: integer("difficulty").notNull().default(1), // 1..3 balanced difficulty tier
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    isBackup: integer("is_backup", { mode: "boolean" })
      .notNull()
      .default(false),
    variantGroup: text("variant_group"),
    helpedAnimal: text("helped_animal").notNull(),
    helpedAnimalName: text("helped_animal_name").notNull(),
    shortPrompt: text("short_prompt").notNull(),
    voicePrompt: text("voice_prompt").notNull(),
    promptAudioUrl: text("prompt_audio_url"),
    praiseFeedback: text("praise_feedback").notNull(),
    gentleRetryFeedback: text("gentle_retry_feedback").notNull(),
    targetCount: integer("target_count"),
    targetSyllablesJson: text("target_syllables_json"),
    targetOrderIdsJson: text("target_order_ids_json"),
  },
  (table) => [
    uniqueIndex("questions_chapter_sort_idx").on(
      table.chapterId,
      table.sortOrder
    ),
  ]
);

/**
 * Question serving history per device/session key (without child PII) used by the question picker
 * to avoid serving identical questions consecutively when backup questions exist.
 */
export const questionServings = sqliteTable("question_servings", {
  id: text("id").primaryKey(),
  sessionKey: text("session_key").notNull(),
  chapterId: text("chapter_id")
    .notNull()
    .references(() => chapters.id, { onDelete: "cascade" }),
  questionId: text("question_id")
    .notNull()
    .references(() => questions.id, { onDelete: "cascade" }),
  servedAt: integer("served_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Options for each Bantu question (visual sea items, syllables, or size-scaled choices).
 */
export const questionOptions = sqliteTable("question_options", {
  id: text("id").primaryKey(),
  questionId: text("question_id")
    .notNull()
    .references(() => questions.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  animalKind: text("animal_kind").notNull(),
  imageUrl: text("image_url"),
  sizeScale: text("size_scale"),
  syllable: text("syllable"),
  sortOrder: integer("sort_order").notNull(),
  isCorrect: integer("is_correct", { mode: "boolean" })
    .notNull()
    .default(false),
});

/**
 * Penalty-free Bantu question completion progress (no lives, no scores, no penalties).
 */
export const questionProgress = sqliteTable(
  "question_progress",
  {
    id: text("id").primaryKey(),
    parentId: text("parent_id").references(() => parents.id, {
      onDelete: "cascade",
    }),
    sessionKey: text("session_key").notNull(),
    chapterId: text("chapter_id")
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    completedAt: integer("completed_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("question_progress_session_question_idx").on(
      table.sessionKey,
      table.questionId
    ),
  ]
);

/**
 * Jurnal celebration entries (Buku Kerang): Duma praise, sea-animal memory, and collectible sticker per chapter.
 */
export const jurnalEntries = sqliteTable("jurnal_entries", {
  id: text("id").primaryKey(),
  chapterId: text("chapter_id")
    .notNull()
    .unique()
    .references(() => chapters.id, { onDelete: "cascade" }),
  stickerTitle: text("sticker_title").notNull(),
  stickerNote: text("sticker_note").notNull(),
  stickerVoice: text("sticker_voice").notNull(),
  animalKind: text("animal_kind").notNull(),
  animalName: text("animal_name").notNull(),
  animalMemory: text("animal_memory").notNull(),
  animalVoice: text("animal_voice").notNull(),
  animalAudioUrl: text("animal_audio_url"),
  dumaPraiseTitle: text("duma_praise_title").notNull(),
  dumaPraiseText: text("duma_praise_text").notNull(),
  dumaPraiseVoice: text("duma_praise_voice").notNull(),
  praiseAudioUrl: text("praise_audio_url"),
  accentColor: text("accent_color").notNull(),
  softBg: text("soft_bg").notNull(),
});

/**
 * Parent/device accessibility & comfort settings (no child PII: sound, reduced motion, avatar, level preference).
 */
export const parentSettings = sqliteTable(
  "parent_settings",
  {
    id: text("id").primaryKey(),
    parentId: text("parent_id").references(() => parents.id, {
      onDelete: "cascade",
    }),
    sessionKey: text("session_key").notNull(),
    reducedMotion: integer("reduced_motion", { mode: "boolean" })
      .notNull()
      .default(false),
    soundEnabled: integer("sound_enabled", { mode: "boolean" })
      .notNull()
      .default(true),
    selectedLevelId: text("selected_level_id")
      .references(() => levels.id, { onDelete: "set null" })
      .default("paud"),
    selectedAvatarId: text("selected_avatar_id").default("dugong-duma"),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("parent_settings_session_idx").on(table.sessionKey),
  ]
);

/**
 * Versioned legal & privacy documents shown publicly before purchase.
 */
export const legalDocuments = sqliteTable("legal_documents", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(), // 'privasi' | 'syarat' | 'pembayaran' | 'kontak'
  title: text("title").notNull(),
  version: text("version").notNull(),
  bodyMarkdown: text("body_markdown").notNull(),
  effectiveAt: integer("effective_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  status: text("status").notNull().default("berlaku"), // 'draf' | 'berlaku'
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Parent legal/policy consents (e.g., no-refund policy acknowledgement, parent privacy consent).
 */
export const consents = sqliteTable("consents", {
  id: text("id").primaryKey(),
  parentId: text("parent_id")
    .notNull()
    .references(() => parents.id, { onDelete: "cascade" }),
  legalDocumentId: text("legal_document_id").references(
    () => legalDocuments.id,
    { onDelete: "set null" }
  ),
  type: text("type").notNull(), // 'no_refund_policy' | 'privasi' | 'syarat'
  version: text("version").notNull(),
  givenAt: integer("given_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Subscription/access plans: Coba (Rp0), Bulanan (30d, Rp29k), Semester (180d, Rp129k), Tahunan (365d, Rp219k).
 */
export const plans = sqliteTable("plans", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  durationDays: integer("duration_days").notNull(),
  durationLabel: text("duration_label").notNull(),
  priceIdr: integer("price_idr").notNull(),
  priceLabel: text("price_label").notNull(),
  coverageLabel: text("coverage_label").notNull(),
  badgeText: text("badge_text"),
  highlightsJson: text("highlights_json").notNull(),
  isFreeTrial: integer("is_free_trial", { mode: "boolean" })
    .notNull()
    .default(false),
  sortOrder: integer("sort_order").notNull(),
});

/**
 * Parent purchase orders processed via Midtrans.
 * Status uses fixed 6 Indonesian terms: menunggu | lunas | gagal | kedaluwarsa | dibatalkan | dikembalikan.
 */
export const orders = sqliteTable("orders", {
  id: text("id").primaryKey(),
  parentId: text("parent_id")
    .notNull()
    .references(() => parents.id, { onDelete: "cascade" }),
  planId: text("plan_id")
    .notNull()
    .references(() => plans.id, { onDelete: "restrict" }),
  sessionKey: text("session_key"),
  midtransOrderId: text("midtrans_order_id").notNull().unique(),
  midtransTransactionId: text("midtrans_transaction_id"),
  snapToken: text("snap_token"),
  redirectUrl: text("redirect_url"),
  paymentChannel: text("payment_channel"),
  status: text("status").notNull().default("menunggu"),
  rawMidtransStatus: text("raw_midtrans_status"),
  amountIdr: integer("amount_idr").notNull(),
  paymentMode: text("payment_mode").notNull().default("produksi"),
  eligibleRefundReason: text("eligible_refund_reason"), // 'pembayaran_ganda' | 'akses_gagal_aktif' | null
  supportNotesJson: text("support_notes_json"),
  paymentDeadlineAt: integer("payment_deadline_at", { mode: "timestamp" }),
  paidAt: integer("paid_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Active family access grants unlocked upon paid orders.
 */
export const accessGrants = sqliteTable("access_grants", {
  id: text("id").primaryKey(),
  parentId: text("parent_id")
    .notNull()
    .references(() => parents.id, { onDelete: "cascade" }),
  orderId: text("order_id")
    .notNull()
    .unique()
    .references(() => orders.id, { onDelete: "cascade" }),
  startsAt: integer("starts_at", { mode: "timestamp" }).notNull(),
  endsAt: integer("ends_at", { mode: "timestamp" }).notNull(),
  status: text("status").notNull().default("aktif"), // 'aktif' | 'berakhir' | 'dicabut'
  lastReminderTag: text("last_reminder_tag"), // 'h7' | 'h1' | 'expired'
});

/**
 * Hashed family access codes (single-active per parent; old codes get revokedAt on resend).
 */
export const accessCodes = sqliteTable("access_codes", {
  id: text("id").primaryKey(),
  parentId: text("parent_id")
    .notNull()
    .references(() => parents.id, { onDelete: "cascade" }),
  orderId: text("order_id").references(() => orders.id, {
    onDelete: "set null",
  }),
  codeHash: text("code_hash").notNull().unique(),
  codeHint: text("code_hint"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  revokedAt: integer("revoked_at", { mode: "timestamp" }),
});

/**
 * Transactional email delivery queue with retry and provider tracking.
 */
export const emailJobs = sqliteTable("email_jobs", {
  id: text("id").primaryKey(),
  parentId: text("parent_id")
    .notNull()
    .references(() => parents.id, { onDelete: "cascade" }),
  orderId: text("order_id").references(() => orders.id, {
    onDelete: "set null",
  }),
  kind: text("kind").notNull(), // 'konfirmasi' | 'kode_akses' | 'pengingat' | 'kadaluwarsa' | 'kirim_ulang'
  toEmail: text("to_email").notNull(),
  subject: text("subject").notNull(),
  htmlBody: text("html_body").notNull(),
  textBody: text("text_body").notNull(),
  status: text("status").notNull().default("antre"), // 'antre' | 'terkirim' | 'gagal'
  attempts: integer("attempts").notNull().default(0),
  providerMessageId: text("provider_message_id"),
  scheduledAt: integer("scheduled_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  sentAt: integer("sent_at", { mode: "timestamp" }),
  error: text("error"),
});

/**
 * Transactional email delivery logs to parents (confirmation / access_code / resend / reminder).
 */
export const emailLogs = sqliteTable("email_logs", {
  id: text("id").primaryKey(),
  parentId: text("parent_id")
    .notNull()
    .references(() => parents.id, { onDelete: "cascade" }),
  orderId: text("order_id").references(() => orders.id, {
    onDelete: "set null",
  }),
  emailJobId: text("email_job_id").references(() => emailJobs.id, {
    onDelete: "set null",
  }),
  recipientEmail: text("recipient_email").notNull(),
  kind: text("kind").notNull(), // 'konfirmasi' | 'kode_akses' | 'kirim_ulang_kode' | 'pengingat_masa_akses' | 'masa_akses_berakhir'
  subject: text("subject").notNull(),
  previewText: text("preview_text").notNull(),
  deliveryStatus: text("delivery_status").notNull().default("terkirim"),
  sentAt: integer("sent_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Raw Midtrans webhook / redirect / manual payment event audit trail for idempotent settlement.
 */
export const paymentEvents = sqliteTable("payment_events", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  source: text("source").notNull().default("webhook"), // 'webhook' | 'redirect' | 'manual'
  transactionStatus: text("transaction_status").notNull(),
  grossAmount: integer("gross_amount").notNull(),
  signatureValid: integer("signature_valid", { mode: "boolean" })
    .notNull()
    .default(false),
  rawPayload: text("raw_payload").notNull(),
  receivedAt: integer("received_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Admin staff accounts with strict least-privilege role boundaries:
 * 'pemilik' | 'editor_materi' | 'dukungan'.
 */
export const adminUsers = sqliteTable("admin_users", {
  id: text("id").primaryKey(),
  username: text("username").unique(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull(), // 'pemilik' | 'editor_materi' | 'dukungan'
  passwordHash: text("password_hash").notNull(),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  failedLoginAttempts: integer("failed_login_attempts").notNull().default(0),
  lockedUntil: integer("locked_until", { mode: "timestamp" }),
  lastLoginAt: integer("last_login_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Versioned audio & illustration media asset metadata per chapter (K2, K3, K5).
 */
export const mediaAssets = sqliteTable("media_assets", {
  id: text("id").primaryKey(),
  chapterId: text("chapter_id")
    .notNull()
    .references(() => chapters.id, { onDelete: "cascade" }),
  jenis: text("jenis").notNull(), // 'audio' | 'gambar'
  bagian: text("bagian").notNull(), // 'intip' | 'utak-atik' | 'bantu' | 'jurnal' | 'umum'
  role: text("role"), // 'ilustrasi_intip' | 'stiker' | 'narasi_duma' | 'audio_bantu'
  kunci: text("kunci").notNull(),
  url: text("url").notNull(),
  durasiMs: integer("durasi_ms"),
  ukuranBytes: integer("ukuran_bytes"),
  checksum: text("checksum").notNull(),
  isOriginal: integer("is_original", { mode: "boolean" })
    .notNull()
    .default(true),
  status: text("status").notNull().default("final"), // 'draf' | 'final'
  versi: integer("versi").notNull().default(1),
  uploadedByAdminId: text("uploaded_by_admin_id").references(
    () => adminUsers.id,
    { onDelete: "set null" }
  ),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Computed readiness snapshot per chapter for the Admin 27-chapter dashboard (C2).
 */
export const chapterReadinessChecks = sqliteTable("chapter_readiness_checks", {
  id: text("id").primaryKey(),
  chapterId: text("chapter_id")
    .notNull()
    .unique()
    .references(() => chapters.id, { onDelete: "cascade" }),
  hasIntip: integer("has_intip", { mode: "boolean" }).notNull().default(false),
  hasUtakAtik: integer("has_utak_atik", { mode: "boolean" })
    .notNull()
    .default(false),
  activeQuestionCount: integer("active_question_count").notNull().default(0),
  backupQuestionCount: integer("backup_question_count").notNull().default(0),
  hasIllustration: integer("has_illustration", { mode: "boolean" })
    .notNull()
    .default(false),
  hasAudio: integer("has_audio", { mode: "boolean" }).notNull().default(false),
  hasJurnal: integer("has_jurnal", { mode: "boolean" }).notNull().default(false),
  isReady: integer("is_ready", { mode: "boolean" }).notNull().default(false),
  checkedAt: integer("checked_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Hashed admin session tokens stored server-side (never exposing child PII).
 */
export const adminSessions = sqliteTable("admin_sessions", {
  id: text("id").primaryKey(),
  adminUserId: text("admin_user_id")
    .notNull()
    .references(() => adminUsers.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  lastActiveAt: integer("last_active_at", { mode: "timestamp" }),
  userAgent: text("user_agent"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  revokedAt: integer("revoked_at", { mode: "timestamp" }),
});

/**
 * Immutable operational audit log recording who changed curriculum, support actions, or refunds.
 */
export const adminAuditLogs = sqliteTable("admin_audit_logs", {
  id: text("id").primaryKey(),
  adminUserId: text("admin_user_id").references(() => adminUsers.id, {
    onDelete: "set null",
  }),
  actorName: text("actor_name").notNull(),
  actorRole: text("actor_role").notNull(), // 'pemilik' | 'editor_materi' | 'dukungan'
  action: text("action").notNull(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(),
  detailsJson: text("details_json").notNull().default("{}"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Refund decisions (approved only for 'pembayaran_ganda' or 'akses_gagal_aktif').
 */
export const refundRequests = sqliteTable("refund_requests", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  requestedCase: text("requested_case").notNull(), // 'pembayaran_ganda' | 'akses_gagal_aktif' | 'berubah_pikiran' | 'lainnya'
  status: text("status").notNull(), // 'disetujui' | 'ditolak'
  reasonNote: text("reason_note").notNull(),
  rejectionReason: text("rejection_reason"),
  amountIdr: integer("amount_idr").notNull(),
  processedByAdminId: text("processed_by_admin_id").references(
    () => adminUsers.id,
    { onDelete: "set null" }
  ),
  processedByName: text("processed_by_name").notNull(),
  processedAt: integer("processed_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Printable Indonesian coloring & activity sheets for parents to download/print at home.
 */
export const activitySheets = sqliteTable("activity_sheets", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  levelId: text("level_id")
    .notNull()
    .references(() => levels.id, { onDelete: "cascade" }),
  levelLabel: text("level_label").notNull(),
  animalKind: text("animal_kind").notNull(),
  summary: text("summary").notNull(),
  parentTip: text("parent_tip").notNull(),
  promptsJson: text("prompts_json").notNull(),
  downloadUrl: text("download_url").notNull(),
  printUrl: text("print_url").notNull(),
  sortOrder: integer("sort_order").notNull(),
});
