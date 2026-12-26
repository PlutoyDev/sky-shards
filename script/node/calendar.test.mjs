// Run with node --experimental-strip-types --test script/node/calendar.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { firstShardDate, parseCalendarDate } from '../../src/data/calendar.ts';

test('dates before the first shard calendar month start on October 1 in Sky time', () => {
  for (const path of ['2021', '2022/9/30', '22/09/30', '2022/10/01']) {
    const date = parseCalendarDate(path.split('/'));
    assert.equal(date.toISO(), '2022-10-01T00:00:00.000-07:00');
  }
});

test('the first day stays accessible from the following day and month', () => {
  const second = parseCalendarDate(['2022', '10', '2']);
  const november = parseCalendarDate(['2022', '11']);
  assert.ok(second.minus({ days: 1 }).equals(firstShardDate));
  assert.ok(november.minus({ months: 1 }).equals(firstShardDate));
  assert.equal(parseCalendarDate(['24', '02', '29']).toISODate(), '2024-02-29');
});

test('empty or impossible dates do not override the default day', () => {
  assert.equal(parseCalendarDate([]), undefined);
  assert.equal(parseCalendarDate(['2022', '02', '29']), undefined);
});
