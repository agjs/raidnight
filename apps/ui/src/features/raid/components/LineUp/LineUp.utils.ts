import type { RaidRole } from "@/lib/game/Game.types";
import { ROLE_NAME } from "@/lib/game/specs";
import type { IRaidLoot } from "@/lib/loot/loot.types";
import type {
  IBoss,
  IRaidInfo,
  IRaidPlan,
  IRosterPlayer
} from "@/lib/raid/Raid.types";
import { noteFor } from "@/lib/raid/groups";
import { shortDate } from "@/lib/time/dates";

import type { IBossNeedText } from "@/features/raid/components/BossHeader/BossHeader.types";
import type { IBossStripItem } from "@/features/raid/components/BossStrip/BossStrip.types";
import { COPY } from "@/features/raid/components/LineUp/LineUp.constants";
import type { LineUpMode } from "@/features/raid/components/LineUp/LineUp.types";
import type { ILineUpRoleGroup } from "@/features/raid/components/RoleGroup/RoleGroup.types";

type BossNeed = IBoss["need"];

type IBossStripNote = NonNullable<IBossStripItem["note"]>;

interface IRoleGroupSpec {
  group: ILineUpRoleGroup["group"];
  label: string;
  openRole: RaidRole;
  roles: readonly RaidRole[];
  needKey: keyof BossNeed;
}

/** The three role rows of the line-up, in the order they are drawn. */
const ROLE_GROUP_SPECS: readonly IRoleGroupSpec[] = [
  {
    group: "tank",
    label: COPY.tanksGroup,
    openRole: "tank",
    roles: ["tank"],
    needKey: "tanks"
  },
  {
    group: "healer",
    label: COPY.healersGroup,
    openRole: "healer",
    roles: ["healer"],
    needKey: "healers"
  },
  {
    group: "damage",
    label: COPY.damageGroup,
    openRole: "melee",
    roles: ["melee", "ranged"],
    needKey: "damage"
  }
];

/** The first boss of the night: the first of the raid, or the first one not killed on an earlier night. */
export function firstBossIndex(bosses: readonly Pick<IBoss, "down">[]): number {
  return Math.max(
    0,
    bosses.findIndex((boss) => boss.down !== true)
  );
}

/** The boss shown: the one asked for in the address, or the night's first when the address names none to fight. */
export function currentBossIndex(
  raw: string | null,
  bosses: readonly Pick<IBoss, "down">[]
): number {
  const requested = Number(raw ?? Number.NaN);
  const boss = Number.isInteger(requested) ? bosses[requested] : undefined;

  return boss === undefined || boss.down === true
    ? firstBossIndex(bosses)
    : requested;
}

export function lineUpMode(raw: string | null): LineUpMode {
  return raw === "groups" ? "groups" : "roles";
}

function countText(count: number, singular: string, plural: string): string {
  return `${String(count)} ${count === 1 ? singular : plural}`;
}

export function needTextOf(need: BossNeed): IBossNeedText {
  return {
    tanks: countText(need.tanks, COPY.tank, COPY.tanks),
    healers: countText(need.healers, COPY.healer, COPY.healers),
    damage: `${String(need.damage)} ${COPY.damage}`
  };
}

/** Whether the signed-in player has a reserve on this boss. */
export function hasPickOn(
  loot: IRaidLoot | undefined,
  picks: number[],
  bossIndex: number
): boolean {
  const bossLoot = loot?.bosses[bossIndex];

  if (bossLoot === undefined) {
    return false;
  }

  return bossLoot.items.some((item) => picks.includes(item.id));
}

/** What the signed-in player's place says about this boss: sitting out, back, or a new role. */
export function yourNoteFor(
  you: IRosterPlayer | undefined,
  bossIndex: number
): IBossStripNote | null {
  if (you === undefined) {
    return null;
  }

  const slot = you.slots[bossIndex];

  if (slot === "out") {
    return { kind: "sit", text: COPY.sitOut };
  }

  const before = bossIndex > 0 ? you.slots[bossIndex - 1] : undefined;

  if (before === "out") {
    return { kind: "play", text: COPY.back };
  }

  // a boss killed on an earlier night has no slot: nothing changed from it
  if (
    slot === undefined ||
    slot === null ||
    before === undefined ||
    before === null ||
    before === slot
  ) {
    return null;
  }

  return {
    kind: "play",
    text: `${COPY.playPrefix}${ROLE_NAME[slot].toLowerCase()}`
  };
}

function membersOf(
  players: IRosterPlayer[],
  roles: readonly RaidRole[],
  bossIndex: number
): ILineUpRoleGroup["members"] {
  return players.flatMap((player) => {
    const slot = player.slots[bossIndex] ?? "out";

    if (slot === "out" || !roles.includes(slot)) {
      return [];
    }

    return [{ player, role: slot, note: noteFor(player, bossIndex) }];
  });
}

export function roleGroupsOf(
  players: IRosterPlayer[],
  bossIndex: number,
  need: BossNeed
): ILineUpRoleGroup[] {
  return ROLE_GROUP_SPECS.map((spec) => ({
    group: spec.group,
    label: spec.label,
    openRole: spec.openRole,
    need: need[spec.needKey],
    members: membersOf(players, spec.roles, bossIndex)
  }));
}

/** Whether the raid is over: only an ended raid has a record. */
export function isOver(plan: Pick<IRaidPlan, "record">): boolean {
  return plan.record !== null && plan.record !== undefined;
}

/** The one line under the boss strip that says how the line-up behaves right now. Null when nothing needs saying. */
export function lineUpNote(raid: IRaidInfo): string | null {
  if (raid.status !== "confirmed") {
    return null;
  }

  if (raid.settled) {
    return COPY.finalLine;
  }

  if (raid.settles === null) {
    return null;
  }

  return `${COPY.provisionalStart}${shortDate(raid.settles.date)}, ${raid.settles.time}${COPY.provisionalEnd}`;
}

/**
 * The class that marks the raid's size for what is inside the line-up: the columns of frames read it
 * (`[.raid-s20_&]:`, `[.raid-s40_&]:`), and the frames themselves, which are the shared Frame and keep their `uf`
 * hook, are made smaller from GRID in the constants.
 */
export function sizeMark(size: number): string {
  if (size === 40) {
    return "raid-s40";
  }

  return size === 20 ? "raid-s20" : "";
}

/**
 * The players on standby as the line-up's frames draw them: sitting out every boss, with the role their spec
 * plays (the plan does not carry it for a player who plays nowhere).
 */
export function standbyOf(
  plan: Pick<IRaidPlan, "bench" | "bosses">,
  roleOf: (id: string) => RaidRole | undefined
): IRosterPlayer[] {
  return plan.bench.map((entry) => ({
    id: entry.id,
    name: entry.name,
    cls: entry.cls,
    role: roleOf(entry.id) ?? "ranged",
    isYou: false,
    aside: entry.aside === true,
    protectedBoss: null,
    slots: plan.bosses.map(() => "out")
  }));
}
