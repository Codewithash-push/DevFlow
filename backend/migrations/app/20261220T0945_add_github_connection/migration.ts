#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/0bc90e607ec9caab1aeeb509d7982d3c877cd47d055f25baa4c88f038248a8ee/contract';
import startContract from '../../snapshots/0bc90e607ec9caab1aeeb509d7982d3c877cd47d055f25baa4c88f038248a8ee/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/e4cafde60ec0c16d54a3ecdadb6c54ce40a9e66201e7e190aa70ced836fb7557/contract';
import endContract from '../../snapshots/e4cafde60ec0c16d54a3ecdadb6c54ce40a9e66201e7e190aa70ced836fb7557/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'GitHubConnection',
        columns: [
          col('accessTokenEncrypted', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('connectedAt', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('githubAvatarUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('githubUserId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('githubUsername', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('scopes', 'text[]', {
            notNull: true,
            default: lit([]),
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('updatedAt', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'GitHubConnection_scopes_elem_not_null_de6fcc8e',
            'array_position("scopes", NULL) IS NULL',
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'GitHubConnection',
        constraint: 'GitHubConnection_userId_key',
        columns: ['userId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'GitHubConnection',
        constraint: 'GitHubConnection_githubUserId_key',
        columns: ['githubUserId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'GitHubConnection',
        index: 'GitHubConnection_githubUsername_idx_11c4b46f',
        columns: ['githubUsername'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'GitHubConnection',
        foreignKey: {
          name: 'GitHubConnection_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
