import { DateTime, Duration } from 'luxon';
import type { Translation } from '../i18n';
import type { Override } from './remoteConfig';

// const earlySkyOffset = Duration.fromObject({ minutes: -32, seconds: -10 }); //after start
// const eruptionOffset = Duration.fromObject({ minutes: 7 }); //after start
const landOffset = Duration.fromObject({ minutes: 8, seconds: 40 }); //after start
// Fixes for #92: end offset changes seems to be affecting red shard only
const blackShardEndOffset = Duration.fromObject({ hours: 4 }); //after start
const redShardEndOffset = Duration.fromObject({ hours: 3 }); //after start

const blackShardInterval = Duration.fromObject({ hours: 8 });
// Fixes for #92 [comment](https://github.com/PlutoyDev/sky-shards/issues/92#issuecomment-7415912272)
// red shard can varies in interval
const sixHourInterval = Duration.fromObject({ hours: 6 });
const fiveHourInterval = Duration.fromObject({ hours: 5 });
const fourHourInterval = Duration.fromObject({ hours: 4 });

const realms = ['prairie', 'forest', 'valley', 'wasteland', 'vault'] as const;
type Areas = keyof Translation['skyMaps'];

interface ShardConfig {
  noShardWkDay: number[];
  offset: Duration;
  interval: Duration | Duration[];
  // maps: [string, string, string, string, string];
  maps: [Areas, Areas, Areas, Areas, Areas];
  defRewardAC?: number;
  // Fixes for #92: added config for numOccurance and endOffset
  numOccurance: number;
  endOffset: Duration;
}

const shardsInfo = [
  {
    noShardWkDay: [6, 7], //Sat;Sun
    interval: blackShardInterval,
    offset: Duration.fromObject({
      hours: 1,
      minutes: 50,
    }),
    // maps: ['Butterfly Field', 'Forest Brook', 'Ice Rink', 'Broken Temple', 'Starlight Desert'],
    maps: ['prairie.butterfly', 'forest.brook', 'valley.rink', 'wasteland.temple', 'vault.starlight'],
    numOccurance: 3,
    endOffset: blackShardEndOffset,
  },
  {
    noShardWkDay: [7, 1], //Sun;Mon
    interval: blackShardInterval,
    offset: Duration.fromObject({
      hours: 2,
      minutes: 10,
    }),
    // maps: ['Village Islands', 'Boneyard', 'Ice Rink', 'Battlefield', 'Starlight Desert'],
    maps: ['prairie.village', 'forest.boneyard', 'valley.rink', 'wasteland.battlefield', 'vault.starlight'],
    numOccurance: 3,
    endOffset: blackShardEndOffset,
  },
  {
    noShardWkDay: [1, 2], //Mon;Tue
    interval: sixHourInterval,
    offset: Duration.fromObject({
      hours: 1,
      minutes: 40,
    }),
    // maps: ['Cave', 'Forest Garden', 'Village of Dreams', 'Graveyard', 'Jellyfish Cove'],
    maps: ['prairie.cave', 'forest.end', 'valley.dreams', 'wasteland.graveyard', 'vault.jelly'],
    defRewardAC: 2,
    numOccurance: 4,
    endOffset: redShardEndOffset,
  },
  {
    noShardWkDay: [2, 3], //Tue;Wed
    interval: [sixHourInterval, sixHourInterval, sixHourInterval, fiveHourInterval],
    offset: Duration.fromObject({
      hours: 2,
      minutes: 20,
    }),
    // maps: ['Bird Nest', 'Treehouse', 'Village of Dreams', 'Crabfield', 'Jellyfish Cove'],
    maps: ['prairie.bird', 'forest.tree', 'valley.dreams', 'wasteland.crab', 'vault.jelly'],
    defRewardAC: 2.5,
    numOccurance: 4,
    endOffset: redShardEndOffset,
  },
  {
    noShardWkDay: [3, 4], //Wed;Thu
    interval: [sixHourInterval, sixHourInterval, sixHourInterval, fourHourInterval],
    offset: Duration.fromObject({
      hours: 3,
      minutes: 30,
    }),
    // maps: ['Sanctuary Island', 'Elevated Clearing', 'Hermit valley', 'Forgotten Ark', 'Jellyfish Cove'],
    maps: ['prairie.island', 'forest.sunny', 'valley.hermit', 'wasteland.ark', 'vault.jelly'],
    defRewardAC: 3.5,
    numOccurance: 4,
    endOffset: redShardEndOffset,
  },
] satisfies ShardConfig[];

const overrideRewardAC: Record<string, number> = {
  // 'Forest Garden': 2.5,
  'forest.end': 2.5,
  // 'Village of Dreams': 2.5,
  'valley.dreams': 2.5,
  // 'Treehouse': 3.5,
  'forest.tree': 3.5,
  // 'Jellyfish Cove': 3.5,
  'vault.jelly': 3.5,
};

// Used to validate variation input, not listed = 1
export const numMapVarients = {
  'prairie.butterfly': 3,
  'prairie.village': 3,
  'prairie.bird': 2,
  'prairie.island': 3,
  'forest.brook': 2,
  'forest.end': 2,
  'valley.rink': 3,
  'valley.dreams': 2,
  'wasteland.temple': 3,
  'wasteland.battlefield': 3,
  'wasteland.graveyard': 2,
  'wasteland.crab': 2,
  'wasteland.ark': 4,
  'vault.starlight': 3,
  'vault.jelly': 2,
};

export function getShardInfo(date: DateTime, override?: Override) {
  const today = date.setZone('America/Los_Angeles').startOf('day');
  const [dayOfMth, dayOfWk] = [today.day, today.weekday];
  const isRed = override?.isRed ?? dayOfMth % 2 === 1;
  const realmIdx = override?.realm ?? (dayOfMth - 1) % 5;
  const infoIndex = override?.group ?? (dayOfMth % 2 === 1 ? (((dayOfMth - 1) / 2) % 3) + 2 : (dayOfMth / 2) % 2);
  // Fixes for #92: added config for numOccurance and endOffset
  const { noShardWkDay, interval, offset, maps, defRewardAC, numOccurance, endOffset } = shardsInfo[infoIndex];
  const hasShard = override?.hasShard ?? !noShardWkDay.includes(dayOfWk);
  const map = override?.map ?? maps[realmIdx];
  const rewardAC = isRed ? overrideRewardAC[map] ?? defRewardAC : undefined;
  const numVarient = numMapVarients[map as keyof typeof numMapVarients] ?? 1;
  let firstStart = today.plus(offset);
  //Detect timezone changed, happens on Sunday, shardInfoIdx is 2,3 or 4. Offset > 2hrs
  if (dayOfWk === 7 && today.isInDST !== firstStart.isInDST) {
    firstStart = firstStart.plus({ hours: firstStart.isInDST ? -1 : 1 });
  }
  // Fixes for #92: change length to based on config
  const occurrences = Array.from({ length: numOccurance }, (_, i) => {
    // Fixes for #92: configurable inconsistent interval
    const nextInterval = Array.isArray(interval) ? interval.at(i) ?? interval[0] : interval;
    const start = firstStart.plus(nextInterval.mapUnits(x => x * i));
    const land = start.plus(landOffset);
    const end = start.plus(endOffset);
    return { start, land, end };
  });
  return {
    date,
    isRed,
    hasShard,
    offset,
    interval,
    lastEnd: occurrences[2].end,
    realm: realms[realmIdx],
    map,
    numVarient,
    rewardAC,
    occurrences,
    wasOverride: !!override,
  };
}

export type ShardInfo = ReturnType<typeof getShardInfo>;

interface findShardOptions {
  only?: undefined | 'black' | 'red';
}

export function findNextShard(from: DateTime, opts: findShardOptions = {}): ShardInfo {
  const info = getShardInfo(from);
  const { hasShard, isRed, lastEnd } = info;
  const { only } = opts;
  if (hasShard && from < lastEnd && (!only || (only === 'red') === isRed)) {
    return info;
  } else {
    return findNextShard(from.plus({ days: 1 }), { only });
  }
}
