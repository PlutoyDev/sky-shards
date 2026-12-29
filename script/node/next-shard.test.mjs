import { DateTime } from 'luxon';
import assert from 'node:assert/strict';
import test from 'node:test';
import { nextShardDate } from '../../src/data/shard.ts';

test('keeps the current Sky day up to the end of the fourth shard', () => {
  assert.equal(nextShardDate(DateTime.fromISO('2026-12-26T06:39:59Z')).toISODate(), '2026-12-25');
  assert.equal(nextShardDate(DateTime.fromISO('2026-12-26T06:40:00Z')).toISODate(), '2026-12-26');
});

test('skips an empty day and starts the search at Sky midnight', () => {
  const next = nextShardDate(DateTime.fromISO('2026-12-21T07:59:00Z'));
  assert.equal(next.toISO(), '2026-12-21T00:00:00.000-08:00');
});
