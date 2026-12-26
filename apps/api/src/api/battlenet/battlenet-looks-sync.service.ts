import { eq } from "drizzle-orm";
import { type ILooksUpdate, type ISyncCharacter } from "./battlenet-sync.types";
import { syncCharacterOf } from "./battlenet-sync-character.service";
import { regionOf } from "../../clients/blizzard/blizzard-client";
import {
  type IBlizzardApi,
  type Region,
} from "../../clients/blizzard/blizzard-client.types";
import { IntegrationError } from "../../clients/http/integration-errors";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { parseAsset, parseTalents } from "../../lib/blizzard/blizzard-map";
import { hasText } from "../../clients/http/values.utils";

/*
 * The character's small picture and how its talent points are spent. Either may be missing; what cannot be read
 * is left as it was. Never throws for an integration error.
 */
export async function refreshCharacterLooks(
  api: IBlizzardApi,
  characterId: string
): Promise<void> {
  const character = await syncCharacterOf(characterId);
  const region = character ? regionOf(character.region) : null;

  if (!character || region === null) {
    return;
  }

  const update: ILooksUpdate = {
    ...(await avatarUpdate(api, region, character)),
    ...(await talentsUpdate(api, region, character)),
  };

  if (Object.keys(update).length > 0) {
    await db()
      .update(schema.characters)
      .set(update)
      .where(eq(schema.characters.id, characterId));
  }
}

async function avatarUpdate(
  api: IBlizzardApi,
  region: Region,
  character: ISyncCharacter
): Promise<Pick<ILooksUpdate, "avatarUrl">> {
  try {
    const avatar = parseAsset(
      await api.media(region, character.firstName, character.surname),
      "avatar"
    );

    return hasText(avatar) ? { avatarUrl: avatar } : {};
  } catch (err) {
    if (!(err instanceof IntegrationError)) {
      throw err;
    }

    return {};
  }
}

async function talentsUpdate(
  api: IBlizzardApi,
  region: Region,
  character: ISyncCharacter
): Promise<Pick<ILooksUpdate, "talents">> {
  try {
    const talents = parseTalents(
      await api.specializations(region, character.firstName, character.surname)
    );

    return talents.length > 0 ? { talents } : {};
  } catch (err) {
    if (!(err instanceof IntegrationError)) {
      throw err;
    }

    return {};
  }
}
