import type { IPlayerProfile } from "@/lib/character/Character.types";
import { MEMBER_STANDINGS } from "@/lib/community/Community.constants";
import { ROLE_FROM_SERVER } from "@/lib/community/Community.roles";
import type {
  ILeadPlayersBody,
  IMember,
  IServerProfile,
  MemberStanding
} from "@/lib/community/Community.types";
import { isText, oneOf } from "@/lib/format/Text.utils";
import { classOf, factionOf, regionOf } from "@/lib/game/Game.utils";

export function toPlayerProfile(p: IServerProfile): IPlayerProfile {
  return {
    verified: p.verified === true,
    game: p.game ?? null,
    characterId: p.characterId,
    userId: p.userId,
    name: p.name,
    surname: p.surname,
    cls: classOf(p.cls),
    realName: p.realName,
    about: p.about,
    cover: p.cover,
    armoryUrl: p.armoryUrl,
    spec: `${p.cls.toLowerCase()}/${p.spec}`,
    secondSpec: isText(p.secondSpec)
      ? `${p.cls.toLowerCase()}/${p.secondSpec}`
      : null,
    region: regionOf(p.region),
    faction: factionOf(p.faction),
    memberSince: isText(p.memberSince)
      ? new Date(p.memberSince).toISOString()
      : null,
    attended: p.attended,
    professions: p.professions.map((x) => ({
      name: x.name,
      makes: x.makes,
      skill: x.skill,
      maxSkill: x.maxSkill,
      fromGame: x.source === "blizzard"
    }))
  };
}

export function toMembers(rows: ILeadPlayersBody): IMember[] {
  return rows.map((p): IMember => ({
    id: p.characterId,
    userId: p.userId,
    name: p.name,
    cls: classOf(p.cls),
    attended: p.attended,
    of: p.of,
    noShows: p.noShows,
    benched: p.benched,
    gear: p.gear ?? 0,
    standing: standingOf(p.standing),
    role: ROLE_FROM_SERVER[p.role ?? "member"] ?? "Member",
    pin: p.pinned === "in" || p.pinned === "out" ? p.pinned : null,
    you: p.you,
    owner: p.owner,
    admin: p.role === "admin"
  }));
}

const standingOf = (value: string): MemberStanding =>
  oneOf(MEMBER_STANDINGS, value, "standing");
