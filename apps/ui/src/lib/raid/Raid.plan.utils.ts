import type { RaidRole } from "@/lib/game/Game.types";
import { classOf } from "@/lib/game/Game.utils";
import { changeText } from "@/lib/raid/Raid.server.utils";
import type {
  BossSlot,
  IBoss,
  INightLink,
  IRaidDetailBody,
  IRaidInfo,
  IRaidNight,
  IRaidPlan,
  IRosterPlayer
} from "@/lib/raid/Raid.types";
import { localDate } from "@/lib/time/dates.local";

const SLOTS = ["tank", "healer", "melee", "ranged", "out"] as const;

const isPlaying = (slot: BossSlot | null): slot is RaidRole =>
  slot !== null && slot !== "out";

function nightLink(
  link: IRaidDetailBody["raid"]["night"]["earlier"]
): INightLink | null {
  return link === null
    ? null
    : { id: link.id, date: localDate(new Date(link.startsAt)) };
}

function nightOf(night: IRaidDetailBody["raid"]["night"]): IRaidNight {
  return {
    number: night.number,
    earlier: nightLink(night.earlier),
    later: nightLink(night.later),
    canContinue: night.canContinue
  };
}

/** The plan of one raid: each boss's line-up, and every player's place boss by boss. */
export function toRaidPlan(
  detail: IRaidDetailBody,
  info: IRaidInfo
): IRaidPlan {
  const players = new Map<string, IRosterPlayer>();
  const tentative = new Set(detail.tentative);
  const aside = new Set(detail.aside);
  const protectedAt = new Map<string, number>();
  const bosses: IBoss[] = detail.bosses.map((b, index) => {
    const lineup = b.lineup;

    for (const role of SLOTS) {
      for (const member of lineup[role]) {
        if (!players.has(member.id)) {
          players.set(member.id, {
            id: member.id,
            name: member.name,
            cls: classOf(member.cls),
            role: "melee",
            isYou: detail.me?.characterId === member.id,
            tentative: tentative.has(member.id),
            protectedBoss: null,
            slots: []
          });
        }

        if (member.protected) {
          protectedAt.set(member.id, index);
        }
      }
    }

    return {
      name: b.name,
      down: b.down,
      guideUrl: b.guide,
      need: {
        tanks: b.needs.tank,
        healers: b.needs.healer,
        damage: b.needs.damage
      },
      parties: b.groups.map((g) => ({
        number: g.number,
        reason: g.reason,
        members: g.members.map((m) => m.id),
        effects: g.effects
      })),
      buffs: {
        assignments: b.buffs.assignments.map((a) => ({
          playerId: a.player,
          buffs: a.effects.map((e) => ({
            id: e.id,
            name: e.name,
            gives: e.gives,
            numbers: e.numbers,
            needs: e.needs,
            assumed: e.assumed
          }))
        })),
        options: b.buffs.options.map((o) => ({
          id: o.id,
          name: o.name,
          gives: o.gives,
          numbers: o.numbers,
          playerId: o.provider,
          needs: o.needs
        })),
        duplicates: b.buffs.duplicates.map((d) => ({
          id: d.id,
          name: d.name,
          gives: d.gives,
          numbers: d.numbers,
          playerId: d.provider,
          sameAs: d.sameAs
        })),
        missing: b.buffs.missing
      },
      changes: b.changes.map((c) => ({
        playerId: c.id,
        name: c.name,
        kind: c.kind,
        text: changeText(c.kind, c.from, c.to)
      }))
    };
  });

  // A player's slot per boss, in boss order.
  for (const [id, player] of players) {
    player.slots = detail.bosses.map((b): RaidRole | "out" | null =>
      b.down
        ? null
        : (SLOTS.find((r) => b.lineup[r].some((m) => m.id === id)) ?? "out")
    );
    player.role = player.slots.find(isPlaying) ?? "melee";
    player.protectedBoss = protectedAt.get(id) ?? null;
    player.pinned = detail.bosses.map((b) =>
      SLOTS.some((r) => b.lineup[r].some((m) => m.id === id && m.pinned))
    );
  }

  const all = [...players.values()];
  const bench = all
    .filter((p) => !p.slots.some(isPlaying))
    .map((p) => ({
      id: p.id,
      name: p.name,
      cls: p.cls,
      ...(aside.has(p.id) ? { aside: true } : {})
    }));

  return {
    raid: info,
    teams: detail.raid.teams,
    night: nightOf(detail.raid.night),
    fillSummary: detail.raid.fill.summary,
    bosses,
    players: all.filter((p) => p.slots.some(isPlaying)),
    bench,
    yourStanding: detail.me?.standing ?? "busy",
    yourTentative: detail.me?.tentative ?? false,
    yourRemoval: detail.me?.removed
      ? { by: detail.me.removed.by, reason: detail.me.removed.reason }
      : null,
    removed: detail.removed.map((entry) => ({
      id: entry.characterId,
      name: entry.name,
      cls: classOf(entry.cls),
      by: entry.by,
      reason: entry.reason
    })),
    gear: {
      bar: detail.gear.bar,
      mine: detail.gear.mine,
      below: detail.gear.below.map((entry) => ({
        id: entry.characterId,
        name: entry.name,
        cls: classOf(entry.cls),
        score: entry.score,
        verified: entry.verified,
        signedUp: entry.signedUp
      }))
    },
    entry: detail.me?.entry ?? null,
    entryWaiting: detail.entryWaiting.map((entry) => ({
      id: entry.characterId,
      name: entry.name,
      cls: classOf(entry.cls),
      read: entry.read
    })),
    record: detail.record,
    holds: detail.holds.map((h) => ({
      itemId: h.itemId,
      itemName: h.itemName,
      playerId: h.characterId,
      heldFor: h.heldFor,
      reason: h.reason,
      setBy: h.setBy
    }))
  };
}
