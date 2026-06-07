import { pgTable, text, timestamp, real, integer, pgEnum, index } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';
import { organizations } from './organizations';
import { users } from './users';

export const contactStatusEnum = pgEnum('contact_status', ['LEAD', 'PROSPECT', 'CUSTOMER', 'CHURNED']);
export const activityTypeEnum = pgEnum('activity_type', ['CALL', 'EMAIL', 'MEETING', 'NOTE', 'TASK']);
export const dealStatusEnum = pgEnum('deal_status', ['OPEN', 'WON', 'LOST']);

export const contacts = pgTable('contacts', {
  id: text('id').primaryKey().$defaultFn(createId),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  email: text('email'),
  phone: text('phone'),
  company: text('company'),
  status: contactStatusEnum('status').notNull().default('LEAD'),
  ownerId: text('owner_id').references(() => users.id),
  tags: text('tags').array().default('{}' as any),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});

export const pipelineStages = pgTable('pipeline_stages', {
  id: text('id').primaryKey().$defaultFn(createId),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  name: text('name').notNull(),
  order: integer('order').notNull(),
  color: text('color').notNull().default('#6366f1'),
  probability: real('probability').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const deals = pgTable('deals', {
  id: text('id').primaryKey().$defaultFn(createId),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  title: text('title').notNull(),
  contactId: text('contact_id').references(() => contacts.id),
  stageId: text('stage_id').references(() => pipelineStages.id),
  value: real('value').default(0),
  currency: text('currency').notNull().default('USD'),
  ownerId: text('owner_id').references(() => users.id),
  status: dealStatusEnum('status').notNull().default('OPEN'),
  closedAt: timestamp('closed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});

export const activities = pgTable('activities', {
  id: text('id').primaryKey().$defaultFn(createId),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  type: activityTypeEnum('type').notNull(),
  contactId: text('contact_id').references(() => contacts.id),
  dealId: text('deal_id').references(() => deals.id),
  userId: text('user_id').references(() => users.id),
  title: text('title').notNull(),
  notes: text('notes'),
  dueAt: timestamp('due_at', { withTimezone: true }),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});