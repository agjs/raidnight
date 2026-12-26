import { eq } from "drizzle-orm";
import { type IProfileInput } from "./profile.types";
import { cleanText } from "./profile.utils";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { isCover } from "../../lib/covers/covers";
import { ApiErrors } from "../../lib/errors";
import { isMain, professionOf } from "../../lib/professions/professions";
import { type IProfession } from "../../lib/professions/professions.types";
import { PLAYER_LIMIT } from "../../lib/professions/professions.constants";

function assertKnownCover(cover: string | undefined): void {
  if (cover !== undefined && !isCover(cover)) {
    throw ApiErrors.badRequest("unknown cover");
  }
}

async function saveWords(userId: string, input: IProfileInput): Promise<void> {
  await db()
    .update(schema.users)
    .set({
      realName: cleanText(input.realName, 40),
      about: cleanText(input.about, 280),
      ...(input.cover === undefined ? {} : { cover: input.cover }),
    })
    .where(eq(schema.users.id, userId));
}

function isMainProfession(
  profession: IProfession | undefined
): profession is IProfession {
  return profession !== undefined && isMain(profession);
}

/** The main professions a player asks for: each one known, no more than the limit, each named once. */
function mainProfessionsOf(names: string[]): IProfession[] {
  const requested = [...new Set(names.map((name) => professionOf(name)))];
  const mains = requested.filter(isMainProfession);

  if (mains.length !== requested.length) {
    throw ApiErrors.badRequest("unknown profession");
  }

  if (mains.length > PLAYER_LIMIT) {
    throw ApiErrors.badRequest(
      `a character has at most ${PLAYER_LIMIT} main professions`
    );
  }

  return mains;
}

/** Replaces the player's professions, unless a game sync has read them: those are not the player's to edit. */
async function replacePlayerProfessions(
  characterId: string,
  professions: IProfession[]
): Promise<void> {
  await db().transaction(async (tx) => {
    const existing = await tx
      .select({ source: schema.characterProfessions.source })
      .from(schema.characterProfessions)
      .where(eq(schema.characterProfessions.characterId, characterId));

    if (existing.some((row) => row.source === "blizzard")) {
      return;
    }

    await tx
      .delete(schema.characterProfessions)
      .where(eq(schema.characterProfessions.characterId, characterId));

    if (professions.length > 0) {
      await tx.insert(schema.characterProfessions).values(
        professions.map((profession) => ({
          characterId,
          name: profession.name,
          source: "player",
        }))
      );
    }
  });
}

/** Saves the player's own words and, unless a Blizzard sync owns them, their chosen professions. */
export async function saveProfile(
  userId: string,
  characterId: string | null,
  input: IProfileInput
): Promise<void> {
  assertKnownCover(input.cover);
  await saveWords(userId, input);

  if (input.professions === undefined) {
    return;
  }

  if (characterId === null) {
    throw ApiErrors.badRequest("make a character first");
  }

  const professions = mainProfessionsOf(input.professions);

  await replacePlayerProfessions(characterId, professions);
}
