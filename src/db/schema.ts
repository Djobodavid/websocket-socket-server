import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  pgEnum,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ---------- ENUMS ----------
export const roomTypeEnum = pgEnum("room_type", ["direct", "group"]);

// ---------- USERS ----------
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- ROOMS ----------
export const rooms = pgTable("rooms", {
  id: uuid("id").defaultRandom().primaryKey(),
  type: roomTypeEnum("type").notNull(),
  name: varchar("name", { length: 150 }), // null si type = 'direct'
  createdBy: uuid("created_by")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- ROOM MEMBERS ----------
export const roomMembers = pgTable(
  "room_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    roomId: uuid("room_id")
      .references(() => rooms.id, { onDelete: "cascade" })
      .notNull(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    joinedAt: timestamp("joined_at").defaultNow().notNull(),
    lastReadAt: timestamp("last_read_at").defaultNow().notNull(), // ← nouveau
  },
  (table) => ({
    uniqueMembership: uniqueIndex("unique_room_member").on(
      table.roomId,
      table.userId
    ),
  })
);

// ---------- MESSAGES ----------
export const messages = pgTable("messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  roomId: uuid("room_id")
    .references(() => rooms.id, { onDelete: "cascade" })
    .notNull(),
  senderId: uuid("sender_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  content: text("content").notNull(),
  editedAt: timestamp("edited_at"), // ← nouveau
  deletedAt: timestamp("deleted_at"), // ← nouveau
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- RELATIONS (pour drizzleDb.query.xxx.findFirst / findMany) ----------
export const usersRelations = relations(users, ({ many }) => ({
  roomMemberships: many(roomMembers),
  messages: many(messages),
}));

export const roomsRelations = relations(rooms, ({ many, one }) => ({
  members: many(roomMembers),
  messages: many(messages),
  creator: one(users, {
    fields: [rooms.createdBy],
    references: [users.id],
  }),
}));

export const roomMembersRelations = relations(roomMembers, ({ one }) => ({
  room: one(rooms, {
    fields: [roomMembers.roomId],
    references: [rooms.id],
  }),
  user: one(users, {
    fields: [roomMembers.userId],
    references: [users.id],
  }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  room: one(rooms, {
    fields: [messages.roomId],
    references: [rooms.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));