import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const todos = pgTable("todos", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/**
 * Event store table (PostgreSQL as event store for notification service)
 */
export const domainEvents = pgTable("domain_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  type: varchar("type", { length: 64 }).notNull(),
  aggregateId: varchar("aggregate_id", { length: 255 }).notNull(),
  aggregateType: varchar("aggregate_type", { length: 64 }).notNull(),
  payload: jsonb("payload").notNull(),
  occurredAt: timestamp("occurred_at").notNull().defaultNow(),
  version: varchar("version", { length: 20 }).notNull().default("1"),
  processedAt: timestamp("processed_at"),
});

export type TodoRow = typeof todos.$inferSelect;
export type TodoInsert = typeof todos.$inferInsert;
export type DomainEventRow = typeof domainEvents.$inferSelect;
