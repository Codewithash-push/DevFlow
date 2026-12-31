#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/63b75b185e7afbf1ec22f7c68f9025573ebe065ef526ee47e827c466ea6f54c0/contract';
import endContract from '../../snapshots/63b75b185e7afbf1ec22f7c68f9025573ebe065ef526ee47e827c466ea6f54c0/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/fe798dc912c1d62bc098903af9053f4bcb038c0a93ab5ef9bcefbdf715f969a8/contract';
import startContract from '../../snapshots/fe798dc912c1d62bc098903af9053f4bcb038c0a93ab5ef9bcefbdf715f969a8/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'GitHubIdentity',
        columns: [
          col('createdAt', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('githubAvatarUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('githubUserId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('githubUsername', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updatedAt', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'GitHubIdentity',
        constraint: 'GitHubIdentity_userId_key',
        columns: ['userId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'GitHubIdentity',
        constraint: 'GitHubIdentity_githubUserId_key',
        columns: ['githubUserId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'GitHubIdentity',
        index: 'GitHubIdentity_githubUsername_idx_11c4b46f',
        columns: ['githubUsername'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'GitHubIdentity',
        foreignKey: {
          name: 'GitHubIdentity_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
