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
  // maps: [string, string, string, string, string];
  maps: [Areas, Areas, Areas, Areas, Areas];
  defRewardAC?: number;
  // Fixes for #92: added config for numOccurance and endOffset
  startOffsets: Duration[];
  endOffset: Duration;
}

const shardsInfo = [
  {
    // days 4/8/12/16/20/24/28 of each month
    noShardWkDay: [6, 7], //Sat;Sun
    // maps: ['Butterfly Field', 'Forest Brook', 'Ice Rink', 'Broken Temple', 'Starlight Desert'],
    maps: ['prairie.butterfly', 'forest.brook', 'valley.rink', 'wasteland.temple', 'vault.starlight'],
    startOffsets: [
      Duration.fromObject({ hours: 1, minutes: 50 }),
      Duration.fromObject({ hours: 9, minutes: 50 }),
      Duration.fromObject({ hours: 17, minutes: 50 }),
    ],
    endOffset: blackShardEndOffset,
  },
  {
    // days 2/6/10/14/18/22/26/30 of each month
    noShardWkDay: [7, 1], //Sun;Mon
    // maps: ['Village Islands', 'Boneyard', 'Ice Rink', 'Battlefield', 'Starlight Desert'],
    maps: ['prairie.village', 'forest.boneyard', 'valley.rink', 'wasteland.battlefield', 'vault.starlight'],
    startOffsets: [
      Duration.fromObject({ hours: 2, minutes: 10 }),
      Duration.fromObject({ hours: 10, minutes: 10 }),
      Duration.fromObject({ hours: 18, minutes: 10 }),
    ],
    endOffset: blackShardEndOffset,
  },
  {
    // days 1/7/13/19/25/31 of each month
    noShardWkDay: [1, 2], //Mon;Tue
    // maps: ['Cave', 'Forest Garden', 'Village of Dreams', 'Graveyard', 'Jellyfish Cove'],
    maps: ['prairie.cave', 'forest.end', 'valley.dreams', 'wasteland.graveyard', 'vault.jelly'],
    defRewardAC: 2,
    startOffsets: [
      Duration.fromObject({ hours: 1, minutes: 30 }),
      Duration.fromObject({ hours: 7, minutes: 30 }),
      Duration.fromObject({ hours: 13, minutes: 30 }),
      Duration.fromObject({ hours: 19, minutes: 30 }),
    ],
    endOffset: redShardEndOffset,
  },
  {
    // days 3/9/15/21/27 of each month
    noShardWkDay: [2, 3], //Tue;Wed
    // maps: ['Bird Nest', 'Treehouse', 'Village of Dreams', 'Crabfield', 'Jellyfish Cove'],
    maps: ['prairie.bird', 'forest.tree', 'valley.dreams', 'wasteland.crab', 'vault.jelly'],
    defRewardAC: 2.5,
    startOffsets: [
      Duration.fromObject({ hours: 2, minutes: 20 }),
      Duration.fromObject({ hours: 8, minutes: 20 }),
      Duration.fromObject({ hours: 14, minutes: 20 }),
      Duration.fromObject({ hours: 19, minutes: 20 }),
    ],
    endOffset: redShardEndOffset,
  },
  {
    // days 5/11/17/23/29 of each month
    noShardWkDay: [3, 4], //Wed;Thu
    // maps: ['Sanctuary Island', 'Elevated Clearing', 'Hermit valley', 'Forgotten Ark', 'Jellyfish Cove'],
    maps: ['prairie.island', 'forest.sunny', 'valley.hermit', 'wasteland.ark', 'vault.jelly'],
    defRewardAC: 3.5,
    startOffsets: [
      Duration.fromObject({ hours: 3, minutes: 30 }),
      Duration.fromObject({ hours: 9, minutes: 30 }),
      Duration.fromObject({ hours: 15, minutes: 30 }),
      Duration.fromObject({ hours: 19, minutes: 30 }),
    ],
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
  // Fixes for #92: added config for startOffsets and endOffset
  const { noShardWkDay, maps, defRewardAC, startOffsets, endOffset } = shardsInfo[infoIndex];
  const hasShard = override?.hasShard ?? !noShardWkDay.includes(dayOfWk);
  const map = override?.map ?? maps[realmIdx];
  const rewardAC = isRed ? (overrideRewardAC[map] ?? defRewardAC) : undefined;
  const numVarient = numMapVarients[map as keyof typeof numMapVarients] ?? 1;
  let startFrom = today;
  //Detect timezone changed, happens on Sunday, shardInfoIdx is 2,3 or 4. Offset > 2hrs
  if (dayOfWk === 7 && today.isInDST !== today.endOf('day').isInDST) {
    startFrom = startFrom.plus({ hours: today.endOf('day').isInDST ? -1 : 1 });
  }
  // Fixes for #92: inconsitent intervals
  const occurrences = startOffsets.map((offset, i) => {
    const start = startFrom.plus(offset);
    const land = start.plus(landOffset);
    const end = start.plus(endOffset);
    return { start, land, end };
  });

  return {
    date,
    isRed,
    hasShard,
    offset: startOffsets[0],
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
