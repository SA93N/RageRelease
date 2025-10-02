import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  level: integer("level").default(1).notNull(),
  totalPunches: integer("total_punches").default(0).notNull(),
  streak: integer("streak").default(0).notNull(),
  achievements: integer("achievements").default(0).notNull(),
  subscription: text("subscription").default("free").notNull(), // free, rage_pass, corporate
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const targets = pgTable("targets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  originalImageUrl: text("original_image_url").notNull(),
  processedImageUrl: text("processed_image_url").notNull(),
  isAnonymous: boolean("is_anonymous").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const gameSession = pgTable("game_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  targetId: varchar("target_id").references(() => targets.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  punches: integer("punches").default(0).notNull(),
  satisfaction: integer("satisfaction").default(0).notNull(), // 0-100
  currentWeapon: text("current_weapon").default("pillow").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const multiplayerSessions = pgTable("multiplayer_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hostUserId: varchar("host_user_id").references(() => users.id).notNull(),
  targetId: varchar("target_id").references(() => targets.id).notNull(),
  name: text("name").notNull(),
  maxPlayers: integer("max_players").default(4).notNull(),
  isPublic: boolean("is_public").default(false).notNull(),
  inviteCode: varchar("invite_code", { length: 8 }).notNull().unique(),
  combinedSatisfaction: integer("combined_satisfaction").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const multiplayerParticipants = pgTable("multiplayer_participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => multiplayerSessions.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  punches: integer("punches").default(0).notNull(),
  isHost: boolean("is_host").default(false).notNull(),
  isOnline: boolean("is_online").default(true).notNull(),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

export const screenshots = pgTable("screenshots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => gameSession.id).notNull(),
  imageUrl: text("image_url").notNull(),
  caption: text("caption"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertTargetSchema = createInsertSchema(targets).omit({
  id: true,
  createdAt: true,
});

export const insertGameSessionSchema = createInsertSchema(gameSession).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMultiplayerSessionSchema = createInsertSchema(multiplayerSessions).omit({
  id: true,
  createdAt: true,
});

export const insertMultiplayerParticipantSchema = createInsertSchema(multiplayerParticipants).omit({
  id: true,
  joinedAt: true,
});

export const insertScreenshotSchema = createInsertSchema(screenshots).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Target = typeof targets.$inferSelect;
export type InsertTarget = z.infer<typeof insertTargetSchema>;

export type GameSession = typeof gameSession.$inferSelect;
export type InsertGameSession = z.infer<typeof insertGameSessionSchema>;

export type MultiplayerSession = typeof multiplayerSessions.$inferSelect;
export type InsertMultiplayerSession = z.infer<typeof insertMultiplayerSessionSchema>;

export type MultiplayerParticipant = typeof multiplayerParticipants.$inferSelect;
export type InsertMultiplayerParticipant = z.infer<typeof insertMultiplayerParticipantSchema>;

export type Screenshot = typeof screenshots.$inferSelect;
export type InsertScreenshot = z.infer<typeof insertScreenshotSchema>;

// Weapon types
export const WEAPONS = {
  pillow: { name: "Подушка", emoji: "🛏️", unlockLevel: 1, isPremium: false },
  tomato: { name: "Помидор", emoji: "🍅", unlockLevel: 1, isPremium: false },
  papers: { name: "Бумаги", emoji: "📄", unlockLevel: 1, isPremium: false },
  sticker: { name: "Стикер", emoji: "📌", unlockLevel: 2, isPremium: false },
  meteor: { name: "Метеорит", emoji: "☄️", unlockLevel: 4, isPremium: true },
  freeze: { name: "Заморозка", emoji: "❄️", unlockLevel: 4, isPremium: true },
  fireball: { name: "Огненный шар", emoji: "🔥", unlockLevel: 4, isPremium: true },
  nuclear: { name: "Ядерный взрыв", emoji: "💥", unlockLevel: 4, isPremium: true },
} as const;

export type WeaponType = keyof typeof WEAPONS;
