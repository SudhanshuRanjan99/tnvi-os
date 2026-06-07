import { pgTable, text, timestamp, pgEnum, json } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';

export const planEnum = pgEnum('plan', ['FREE', 'BUSINESS', 'ENTERPRISE']);

export const organizations = pgTable('organizations', {
  id: text('id').primaryKey().$defaultFn(createId),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  logoUrl: text('logo_url'),
  // Array of enabled module keys e.g. ['CRM', 'INVENTORY']
  modules: text('modules').array().notNull().default([]),
  plan: planEnum('plan').notNull().default('FREE'),
  // JSON settings object for org-level config
  settings: json('settings').default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});