import { pgTable, text, timestamp, boolean, json, pgEnum } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';
import { organizations } from './organizations';

export const workflowRunStatusEnum = pgEnum('workflow_run_status', ['PENDING', 'RUNNING', 'SUCCESS', 'FAILED']);

export const workflows = pgTable('workflows', {
  id: text('id').primaryKey().$defaultFn(createId),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  name: text('name').notNull(),
  trigger: json('trigger').notNull(),
  conditions: json('conditions').notNull().default([]),
  actions: json('actions').notNull().default([]),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const workflowRuns = pgTable('workflow_runs', {
  id: text('id').primaryKey().$defaultFn(createId),
  workflowId: text('workflow_id').notNull().references(() => workflows.id, { onDelete: 'cascade' }),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  triggeredBy: json('triggered_by').notNull(),
  status: workflowRunStatusEnum('status').notNull().default('PENDING'),
  result: json('result'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});