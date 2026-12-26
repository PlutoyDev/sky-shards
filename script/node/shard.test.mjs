// Run with node --experimental-strip-types --test script/node/shard.test.mjs
import { DateTime } from 'luxon';
import assert from 'node:assert/strict';
import test from 'node:test';
import { findNextShard, getShardInfo } from '../../src/data/shard.ts';

const zone = 'America/Los_Angeles';
const at = time => DateTime.fromISO(time, { zone });

test('the third landing ends a black day but not a red day', () => {
  const black = getShardInfo(at('2026-12-24'));
  const red = getShardInfo(at('2026-12-25'));

  assert.equal(black.occurrences.length, 3);
  assert.equal(black.lastEnd, black.occurrences[2].end);
  assert.equal(red.occurrences.length, 4);
  assert.equal(red.lastEnd, red.occurrences[3].end);
});

test('the next red shard can still be today after the third one ends', () => {
  const gap = at('2026-12-25T17:00');
  assert.equal(findNextShard(gap, { only: 'red' }).date.toISODate(), '2026-12-25');
});

test('the next day is searched from Sky midnight even when the caller is in another zone', () => {
  const end = at('2026-12-25T22:40');
  const next = findNextShard(end.toUTC());
  assert.equal(next.date.setZone(zone).toISODate(), '2026-12-26');
});
