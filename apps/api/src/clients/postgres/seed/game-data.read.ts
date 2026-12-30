import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ApiErrors } from "../../../lib/errors";
import { isObjectRecord } from "../../http/values.utils";
import {
  type IEntryChain,
  type IEntryQuests,
} from "../../../lib/raid-entry/raid-entry.types";

// The repo's data/ folder: six levels up from this file.
export const DATA_DIR = resolve(import.meta.dir, "../../../../../../data");

export interface IBossNeeds {
  tanks: number;
  healers: number;
  damage: number;
}

export interface IBossEntry {
  name: string;
  needs: IBossNeeds;
  aliases: string[];
  guide: string | null;
  note: string | null;
  requires: string[];
}

export interface IRaidEntry {
  key: string;
  name: string;
  size: number;
  sourceSlug: string;
  guide: string | null;
  note: string | null;
  requiresLevel: number | null;
  requires: string[];
  entryQuests: IEntryQuests | null;
  bosses: IBossEntry[];
}

export interface ILootBoss {
  name: string;
  path: string | null;
  items: number[];
}

/** Drops that belong to no one boss: what every boss can drop, or the trash. */
export interface ILootGroup {
  name: string;
  items: number[];
}

export interface ILootRaid {
  key: string;
  bosses: ILootBoss[];
  otherDrops: ILootGroup[];
}

export interface ILootFile {
  raids: ILootRaid[];
  items: Record<string, unknown>;
  // items a raid's report may name that no boss drops, such as what an enchanter makes of gear
  notLoot: number[];
}

export interface IStatWeightsEntry {
  class: string;
  spec: string;
  label: string;
  weights: Record<string, number>;
  weightsLeveling: Record<string, number>;
}

export interface IBisEntry {
  rank: number;
  name: string;
  from: string | null;
  inLoot: boolean;
  itemId: number | null;
}

export type IBisSpecs = Record<string, Record<string, IBisEntry[]>>;

function shapeError(what: string) {
  return ApiErrors.internal(`${what} does not have the expected shape`);
}

export function readJsonFile(relativePath: string): unknown {
  return JSON.parse(readFileSync(resolve(DATA_DIR, relativePath), "utf8"));
}

export function textOf(value: unknown, what: string): string {
  if (typeof value !== "string") {
    throw shapeError(what);
  }

  return value;
}

export function numberOf(value: unknown, what: string): number {
  if (typeof value !== "number") {
    throw shapeError(what);
  }

  return value;
}

export function listOf(value: unknown, what: string): unknown[] {
  if (!Array.isArray(value)) {
    throw shapeError(what);
  }

  return value;
}

export function textOrNull(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

export function numberOrNull(value: unknown): number | null {
  return typeof value === "number" ? value : null;
}

function isText(value: unknown): value is string {
  return typeof value === "string";
}

function isNumber(value: unknown): value is number {
  return typeof value === "number";
}

export function textListOrNull(value: unknown): string[] | null {
  return Array.isArray(value) ? value.filter(isText) : null;
}

export function textList(value: unknown): string[] {
  return textListOrNull(value) ?? [];
}

export function numberRecord(value: unknown): Record<string, number> {
  const entries = isObjectRecord(value) ? Object.entries(value) : [];

  return Object.fromEntries(
    entries.filter((entry): entry is [string, number] => isNumber(entry[1]))
  );
}

export function recordOrEmpty(value: unknown): Record<string, unknown> {
  return isObjectRecord(value) ? value : {};
}

function readBossNeeds(value: unknown): IBossNeeds {
  const needs = recordOrEmpty(value);

  return {
    tanks: numberOf(needs.tanks, "boss needs: tanks"),
    healers: numberOf(needs.healers, "boss needs: healers"),
    damage: numberOf(needs.damage, "boss needs: damage"),
  };
}

function readBoss(value: unknown): IBossEntry {
  const boss = recordOrEmpty(value);

  return {
    name: textOf(boss.name, "raid boss name"),
    needs: readBossNeeds(boss.needs),
    aliases: textList(boss.aliases),
    guide: textOrNull(boss.guide),
    note: textOrNull(boss.note),
    requires: textList(boss.requires),
  };
}

function readEntryChain(value: unknown): IEntryChain {
  const chain = recordOrEmpty(value);

  return {
    start: textOf(chain.start, "entry quests start"),
    quests: listOf(chain.quests, "entry quests").map((quest) =>
      numberOf(quest, "entry quest id")
    ),
  };
}

function readEntryQuests(value: unknown): IEntryQuests | null {
  if (!isObjectRecord(value)) {
    return null;
  }

  return {
    name: textOf(value.name, "entry quests name"),
    alliance: readEntryChain(value.alliance),
    horde: readEntryChain(value.horde),
  };
}

function readRaid(value: unknown): IRaidEntry {
  const raid = recordOrEmpty(value);

  return {
    key: textOf(raid.key, "raid key"),
    name: textOf(raid.name, "raid name"),
    size: numberOf(raid.size, "raid size"),
    sourceSlug: textOf(raid.source_slug, "raid source slug"),
    guide: textOrNull(raid.guide),
    note: textOrNull(raid.note),
    requiresLevel: numberOrNull(raid.requires_level),
    requires: textList(raid.requires),
    entryQuests: readEntryQuests(raid.entry_quests),
    bosses: listOf(raid.bosses, "raid bosses").map(readBoss),
  };
}

export function readRaidsFile(): IRaidEntry[] {
  const file = recordOrEmpty(readJsonFile("raids.json"));

  return listOf(file.raids, "raids.json raids").map(readRaid);
}

function readLootBoss(value: unknown): ILootBoss {
  const boss = recordOrEmpty(value);

  return {
    name: textOf(boss.name, "loot boss name"),
    path: textOrNull(boss.path),
    items: listOf(boss.items, "loot boss items").filter(isNumber),
  };
}

function readLootGroup(value: unknown): ILootGroup {
  const group = recordOrEmpty(value);

  return {
    name: textOf(group.name, "loot group name"),
    items: listOf(group.items, "loot group items").filter(isNumber),
  };
}

function readLootRaid(value: unknown): ILootRaid {
  const raid = recordOrEmpty(value);

  return {
    key: textOf(raid.key, "loot raid key"),
    bosses: listOf(raid.bosses, "loot raid bosses").map(readLootBoss),
    otherDrops: Array.isArray(raid.other_drops)
      ? raid.other_drops.map(readLootGroup)
      : [],
  };
}

export function readLootFile(): ILootFile {
  const file = recordOrEmpty(readJsonFile("seed/loot.json"));

  return {
    raids: Object.values(recordOrEmpty(file.raids)).map(readLootRaid),
    items: recordOrEmpty(file.items),
    notLoot: Array.isArray(file.not_loot) ? file.not_loot.filter(isNumber) : [],
  };
}

function readStatWeights(value: unknown): IStatWeightsEntry {
  const entry = recordOrEmpty(value);

  return {
    class: textOf(entry.class, "stat weights class"),
    spec: textOf(entry.spec, "stat weights spec"),
    label: textOf(entry.label, "stat weights label"),
    weights: numberRecord(entry.weights),
    weightsLeveling: numberRecord(entry.weights_leveling),
  };
}

export function readStatWeightsFile(): IStatWeightsEntry[] {
  const file = recordOrEmpty(readJsonFile("seed/stat-weights.json"));

  return listOf(file.specs, "stat-weights.json specs").map(readStatWeights);
}

function readBisEntry(value: unknown): IBisEntry {
  const entry = recordOrEmpty(value);
  // a tier piece is stored under the token a boss drops for it: that is what a player reserves
  const token = numberOrNull(entry.token);

  return {
    rank: numberOf(entry.rank, "best-in-slot rank"),
    name: textOf(entry.name, "best-in-slot name"),
    from: textOrNull(entry.from),
    inLoot: entry.in_loot === true || token !== null,
    itemId: token ?? numberOrNull(entry.id),
  };
}

function readBisSlots(value: unknown): Record<string, IBisEntry[]> {
  return Object.fromEntries(
    Object.entries(recordOrEmpty(value)).map(([slot, list]) => [
      slot,
      listOf(list, "best-in-slot list").map(readBisEntry),
    ])
  );
}

export function readBisFile(): IBisSpecs {
  const file = recordOrEmpty(readJsonFile("seed/bis.json"));

  return Object.fromEntries(
    Object.entries(recordOrEmpty(file.specs)).map(([specKey, slots]) => [
      specKey,
      readBisSlots(slots),
    ])
  );
}
