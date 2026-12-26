import { DateTime } from 'luxon';

export const appZone = 'America/Los_Angeles';
export const firstShardDate = DateTime.local(2022, 10, 1, { zone: appZone });

export function parseCalendarDate([yearStr, monthStr, dayStr]: string[]) {
  if (!yearStr) return;
  const year = parseInt(yearStr.length === 2 ? `20${yearStr}` : yearStr, 10);
  const month = monthStr ? parseInt(monthStr, 10) : 1;
  const day = dayStr ? parseInt(dayStr, 10) : 1;
  if (!year || !month || !day) return;

  const date = DateTime.local(year, month, day, { zone: appZone });
  if (!date.isValid) return;
  return date < firstShardDate ? firstShardDate : date;
}
