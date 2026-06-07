import { pgTable, text, timestamp, boolean, integer, json } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';
import { organizations } from './organizations';

export const webhookEndpoints = pgTable('webhook_endpoints', {
  id: text('id').primaryKey().$defaultFn(createId),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  url: text('url').notNull(),
  secret: text('secret').notNull(),
  events: text('events').array().notNull().default('{}' as any),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const webhookDeliveries = pgTable('webhook_deliveries', {
  id: text('id').primaryKey().$defaultFn(createId),
  endpointId: text('endpoint_id').notNull().references(() => webhookEndpoints.id, { onDelete: 'cascade' }),
  organizationId: text('organization_id').notNull().references(() => organizations.id),
  event: text('event').notNull(),
  payload: json('payload').notNull(),
  statusCode: integer('status_code'),
  responseBody: text('response_body'),
  attemptCount: integer('attempt_count').notNull().default(0),
  deliveredAt: timestamp('delivered_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});