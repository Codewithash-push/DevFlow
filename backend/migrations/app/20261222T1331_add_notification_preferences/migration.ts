#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/6e365b858e36e1fda649441354e6d4b22a0183725642300470a8f9d6c982b777/contract';
import startContract from '../../snapshots/6e365b858e36e1fda649441354e6d4b22a0183725642300470a8f9d6c982b777/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/fe798dc912c1d62bc098903af9053f4bcb038c0a93ab5ef9bcefbdf715f969a8/contract';
import endContract from '../../snapshots/fe798dc912c1d62bc098903af9053f4bcb038c0a93ab5ef9bcefbdf715f969a8/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('notifyComments', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('notifyGitHubActivity', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('notifyIssueUpdates', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('notifyTaskAssignments', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('notifyTaskUpdates', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
