import { pgTable, text, timestamp, json } from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';
import { users } from './users';

export const mfaCredentials = pgTable('mfa_credentials', {
  id: text('id').primaryKey().$defaultFn(createId),
  userId: text('user_id').notNull().unique().references(() => users.id, { onDelete: 'cascade' }),
  // AES-256-GCM encrypted TOTP secret
  encryptedSecret: text('encrypted_secret').notNull(),
  // Array of bcrypt-hashed backup codes
  backupCodes: json('backup_codes').notNull(),
  enabledAt: timestamp('enabled_at', { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});