import {
  integer,
  index,
  primaryKey,
  sqliteTable,
  text,
} from 'drizzle-orm/sqlite-core';

export const workspaces = sqliteTable('gobime_workspaces', {
  ownerId: text('owner_id').primaryKey(),
  revision: integer('revision').notNull().default(0),
  state: text('state').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const commands = sqliteTable(
  'gobime_commands',
  {
    ownerId: text('owner_id').notNull(),
    commandId: text('command_id').notNull(),
    revision: integer('revision').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.ownerId, table.commandId] })],
);

export const briefings = sqliteTable(
  'gobime_briefings',
  {
    id: text('id').primaryKey(),
    kind: text('kind').notNull(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    business: text('business').notNull(),
    answers: text('answers').notNull(),
    source: text('source').notNull(),
    status: text('status').notNull().default('Novo'),
    notes: text('notes').notNull().default(''),
    revision: integer('revision').notNull().default(0),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [index('idx_briefings_created_at').on(table.createdAt)],
);

export const admin = sqliteTable('gobime_admin', {
  id: integer('id').primaryKey(),
  email: text('email').notNull(),
  salt: text('salt').notNull(),
  passwordHash: text('password_hash').notNull(),
  workspaceId: text('workspace_id').notNull(),
});
export const sessions = sqliteTable('gobime_sessions', {
  tokenHash: text('token_hash').primaryKey(),
  expires: integer('expires').notNull(),
});
export const limits = sqliteTable('gobime_limits', {
  key: text('key').primaryKey(),
  attempts: integer('attempts').notNull(),
  resetAt: integer('reset_at').notNull(),
});
