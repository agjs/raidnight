import { and, eq, inArray, isNull } from "drizzle-orm";
import { SLOT_ORDER } from "./profile.constants";
import {
  type GearRow,
  type ICharacterGameRow,
  type IGameView,
  type IPlayerProfile,
  type IProfessionView,
  type IProfileExtras,
  type IProfileRow,
  type IRecipeRow,
  type ProfessionRow,
} from "./profile.types";
import { characterRows, factsFor, type IFacts } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { coverOf } from "../../lib/covers/covers";
import {
  armoryUrl,
  isMain,
  professionOf,
} from "../../lib/professions/professions";
import { suppliesOf } from "../../lib/raid-crafts/raid-crafts";
import { nowMs } from "../../lib/time/now";

function isMainProfession(name: string): boolean {
  const profession = professionOf(name);

  return profession !== undefined && isMain(profession);
}

/** Main professions sort first, then by name, so every list reads the same. */
function byMainThenName(left: IProfessionView, right: IProfessionView): number {
  const mainOrder =
    Number(!isMainProfession(left.name)) -
    Number(!isMainProfession(right.name));

  return mainOrder !== 0 ? mainOrder : left.name.localeCompare(right.name);
}

function professionViewOf(row: ProfessionRow): IProfessionView {
  return {
    name: row.name,
    makes: professionOf(row.name)?.makes ?? "",
    skill: row.skill,
    maxSkill: row.maxSkill,
    source: row.source === "blizzard" ? "blizzard" : "player",
  };
}

async function professionsByCharacter(
  characterIds: readonly string[]
): Promise<Map<string, IProfessionView[]>> {
  const byCharacter = new Map<string, IProfessionView[]>(
    characterIds.map((id) => [id, []])
  );

  if (characterIds.length === 0) {
    return byCharacter;
  }

  const rows = await db()
    .select()
    .from(schema.characterProfessions)
    .where(inArray(schema.characterProfessions.characterId, [...characterIds]));

  for (const row of rows) {
    byCharacter.get(row.characterId)?.push(professionViewOf(row));
  }

  for (const list of byCharacter.values()) {
    list.sort(byMainThenName);
  }

  return byCharacter;
}

/** Everything the game has said about one character, or null when it was never read. */
function gameViewOf(
  character: ICharacterGameRow,
  gear: GearRow[],
  recipes: IRecipeRow[]
): IGameView | null {
  const worn = gear
    .filter((item) => item.characterId === character.id)
    .sort(
      (left, right) =>
        SLOT_ORDER.indexOf(left.slot) - SLOT_ORDER.indexOf(right.slot)
    );
  const known = recipes.filter((recipe) => recipe.characterId === character.id);

  const hasAvatar = (character.avatarUrl ?? "") !== "";
  const hasTalents = character.talents !== null;

  if (worn.length === 0 && known.length === 0 && !hasAvatar && !hasTalents) {
    return null;
  }

  return {
    avatarUrl: character.avatarUrl,
    talents: character.talents ?? [],
    gear: worn.map((item) => ({
      slot: item.slot,
      name: item.name,
      quality: item.quality,
      enchant: item.enchant,
      icon: item.icon,
      tip: item.tooltip ?? [],
    })),
    supplies: suppliesOf(known),
    recipes: known.length,
    score: worn.some((item) => item.stats !== null) ? character.score : null,
    itemLevel: worn.length > 0 ? character.itemLevel : null,
    readAt: worn[0]?.syncedAt.toISOString() ?? null,
  };
}

/** What has been read from the game for these characters. A character never read has no entry. */
export async function gameViews(
  characterIds: string[]
): Promise<Map<string, IGameView>> {
  const views = new Map<string, IGameView>();

  if (characterIds.length === 0) {
    return views;
  }

  const [characters, gear, recipes] = await Promise.all([
    db()
      .select({
        id: schema.characters.id,
        avatarUrl: schema.characters.avatarUrl,
        talents: schema.characters.talents,
        score: schema.characters.gearScore,
        itemLevel: schema.characters.gearItemLevel,
      })
      .from(schema.characters)
      .where(inArray(schema.characters.id, characterIds)),
    db()
      .select()
      .from(schema.characterEquipment)
      .where(inArray(schema.characterEquipment.characterId, characterIds)),
    db()
      .select({
        characterId: schema.characterRecipes.characterId,
        profession: schema.characterRecipes.profession,
        name: schema.characterRecipes.name,
      })
      .from(schema.characterRecipes)
      .where(inArray(schema.characterRecipes.characterId, characterIds)),
  ]);

  for (const character of characters) {
    const view = gameViewOf(character, gear, recipes);

    if (view) {
      views.set(character.id, view);
    }
  }

  return views;
}

/** The member's own words, professions and game data, shaped as a player profile. */
function toPlayerProfile(
  row: IProfileRow,
  extras: IProfileExtras
): IPlayerProfile {
  return {
    characterId: row.characterId,
    userId: row.userId,
    name: row.name,
    surname: row.surname,
    cls: row.cls,
    spec: row.spec,
    mainRole: row.mainRole,
    region: row.region,
    faction: row.faction,
    secondSpec: row.secondSpec,
    realName: row.realName,
    about: row.about,
    cover: coverOf(row.cover, row.userId),
    professions: extras.professions,
    armoryUrl: armoryUrl(row.region, row.name, row.surname),
    verified: row.verifiedAt !== null,
    game: extras.game,
    memberSince: extras.memberSince,
    attended: extras.attended,
  };
}

function attendedOf(facts: IFacts | undefined): IProfileExtras["attended"] {
  return facts ? { attended: facts.attended, of: facts.of } : null;
}

/** The members of one community with their profile, or one person's own (their character in that community). */
export async function playerProfiles(
  communityId: string,
  onlyUserId?: string
): Promise<IPlayerProfile[]> {
  const rows = await db()
    .select({
      characterId: schema.characters.id,
      userId: schema.users.id,
      name: schema.characters.firstName,
      surname: schema.characters.surname,
      region: schema.characters.region,
      faction: schema.characters.faction,
      secondSpec: schema.characters.secondSpec,
      cls: schema.characters.class,
      spec: schema.characters.spec,
      mainRole: schema.characters.mainRole,
      verifiedAt: schema.characters.verifiedAt,
      realName: schema.users.realName,
      about: schema.users.about,
      cover: schema.users.cover,
      joinedAt: schema.memberships.joinedAt,
    })
    .from(schema.memberships)
    .innerJoin(
      schema.characters,
      eq(schema.characters.id, schema.memberships.characterId)
    )
    .innerJoin(schema.users, eq(schema.users.id, schema.memberships.userId))
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        isNull(schema.memberships.removedAt),
        onlyUserId === undefined ? undefined : eq(schema.users.id, onlyUserId)
      )
    );
  const characterIds = rows.map((row) => row.characterId);
  const professions = await professionsByCharacter(characterIds);
  const game = await gameViews(characterIds);
  const facts = await factsFor(
    communityId,
    await characterRows(communityId),
    nowMs()
  );

  return rows
    .map((row) =>
      toPlayerProfile(row, {
        professions: professions.get(row.characterId) ?? [],
        game: game.get(row.characterId) ?? null,
        memberSince: row.joinedAt.toISOString(),
        attended: attendedOf(facts.get(row.characterId)),
      })
    )
    .sort((left, right) => left.name.localeCompare(right.name));
}

/** One person's own profile, for the character given (their character where they are acting). */
export async function ownProfile(
  userId: string,
  characterId: string | null
): Promise<IPlayerProfile | null> {
  if (characterId === null) {
    return null;
  }

  const [row] = await db()
    .select({
      characterId: schema.characters.id,
      userId: schema.users.id,
      name: schema.characters.firstName,
      surname: schema.characters.surname,
      region: schema.characters.region,
      faction: schema.characters.faction,
      secondSpec: schema.characters.secondSpec,
      cls: schema.characters.class,
      spec: schema.characters.spec,
      mainRole: schema.characters.mainRole,
      verifiedAt: schema.characters.verifiedAt,
      realName: schema.users.realName,
      about: schema.users.about,
      cover: schema.users.cover,
    })
    .from(schema.characters)
    .innerJoin(schema.users, eq(schema.users.id, schema.characters.userId))
    .where(
      and(eq(schema.characters.id, characterId), eq(schema.users.id, userId))
    );

  if (!row) {
    return null;
  }

  const professions = await professionsByCharacter([row.characterId]);
  const game = await gameViews([row.characterId]);

  return toPlayerProfile(row, {
    professions: professions.get(row.characterId) ?? [],
    game: game.get(row.characterId) ?? null,
    memberSince: null,
    attended: null,
  });
}
