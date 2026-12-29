import { serverTimeZoneOf } from "../../lib/time/server-time";
import { and, asc, eq, isNull } from "drizzle-orm";
import { MAX_CHARACTERS } from "./profile.constants";
import { type CharacterRow, type ICharacterInput } from "./profile.types";
import { verifyIfOnAccount } from "../battlenet";
import { db, type ITransaction } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { blizzardConfig } from "../../config/integrations";
import {
  defaultSpec,
  isClass,
  roleOfSpecFor,
  rolesOf,
} from "../../lib/classes/classes";
import { requireFirst } from "../../lib/collections/require";
import { ApiErrors, getErrorMessage } from "../../lib/errors";
import { type Role } from "../../lib/roles/roles.types";
import { enqueue } from "../../queues/runner";
import { type IViewer, type Member } from "../../middleware/viewer.types";

/** A character as the caller's own lists show it. */
function toOwnCharacter(row: CharacterRow) {
  return {
    id: row.id,
    userId: row.userId,
    firstName: row.firstName,
    surname: row.surname,
    region: row.region,
    faction: row.faction,
    cls: row.class,
    mainRole: row.mainRole,
    secondRole: row.secondRole,
    secondSpec: row.secondSpec,
    switchOk: row.switchOk,
    spec: row.spec,
    verified: row.verifiedAt !== null,
  };
}

/** Every character of a person, oldest first, in the shape the web app uses. */
export async function charactersOf(userId: string) {
  const rows = await db()
    .select()
    .from(schema.characters)
    .where(eq(schema.characters.userId, userId))
    .orderBy(asc(schema.characters.id));

  return rows.map(toOwnCharacter);
}

async function playedCharacterIdIn(
  communityId: string,
  userId: string
): Promise<string | null> {
  const [membership] = await db()
    .select({ characterId: schema.memberships.characterId })
    .from(schema.memberships)
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        eq(schema.memberships.userId, userId)
      )
    );

  return membership?.characterId ?? null;
}

// The character the caller plays where they are acting: this community's, or their latest when in none.
export async function playingCharacterId(
  viewer: IViewer
): Promise<string | null> {
  if (viewer.communityId !== null) {
    const played = await playedCharacterIdIn(viewer.communityId, viewer.id);

    if (played !== null) {
      return played;
    }
  }

  const characters = await charactersOf(viewer.id);

  return characters.at(-1)?.id ?? null;
}

async function setPlayedCharacter(
  communityId: string,
  userId: string,
  characterId: string
): Promise<void> {
  await db()
    .update(schema.memberships)
    .set({ characterId })
    .where(
      and(
        eq(schema.memberships.communityId, communityId),
        eq(schema.memberships.userId, userId)
      )
    );
}

// Plays another of their own characters in this community.
export async function playCharacter(viewer: Member, characterId: string) {
  const mine = await charactersOf(viewer.id);

  if (!mine.some((character) => character.id === characterId)) {
    throw ApiErrors.notFound("no such character of yours");
  }

  await setPlayedCharacter(viewer.communityId, viewer.id, characterId);

  return { ok: true };
}

async function specExists(cls: string, spec: string): Promise<boolean> {
  const [row] = await db()
    .select({ spec: schema.statWeights.spec })
    .from(schema.statWeights)
    .where(
      and(
        eq(schema.statWeights.class, cls.toLowerCase()),
        eq(schema.statWeights.spec, spec)
      )
    );

  return row !== undefined;
}

function assertClassAndRole(body: ICharacterInput): void {
  if (!isClass(body.class)) {
    throw ApiErrors.badRequest("unknown class");
  }

  if (!rolesOf(body.class).includes(body.mainRole)) {
    throw ApiErrors.badRequest(`${body.class} cannot play ${body.mainRole}`);
  }
}

/*
 * The second role is derived from the second spec, never sent by the client. Null when there is no second spec.
 */
async function secondRoleOf(body: ICharacterInput): Promise<Role | null> {
  const secondSpec = trimmedOrNull(body.secondSpec);

  if (secondSpec === null) {
    return null;
  }

  const unknownSecond = ApiErrors.badRequest(
    `unknown second spec ${secondSpec} for ${body.class}`
  );

  if (secondSpec === body.spec) {
    throw ApiErrors.badRequest("the second spec must be a different spec");
  }

  const secondRole = roleOfSpecFor(body.class, secondSpec) ?? null;

  if (secondRole === null) {
    throw unknownSecond;
  }

  if (secondRole === body.mainRole) {
    throw ApiErrors.badRequest("the second spec must play a different role");
  }

  if (!(await specExists(body.class, secondSpec))) {
    throw unknownSecond;
  }

  return secondRole;
}

async function assertMainSpec(body: ICharacterInput): Promise<void> {
  if (!(await specExists(body.class, body.spec))) {
    throw ApiErrors.badRequest(`unknown spec ${body.spec} for ${body.class}`);
  }
}

/** Which character a save writes: one of the caller's, a new one, or the one played here. */
function assertTargetAllowed(
  body: ICharacterInput,
  mine: { id: string }[]
): void {
  if (
    body.id !== undefined &&
    body.id !== "new" &&
    !mine.some((character) => character.id === body.id)
  ) {
    throw ApiErrors.notFound("no such character of yours");
  }

  if (body.id === "new" && mine.length >= MAX_CHARACTERS) {
    throw ApiErrors.conflict(
      `a person can have at most ${MAX_CHARACTERS} characters`
    );
  }
}

function targetCharacterId(
  viewer: IViewer,
  body: ICharacterInput
): Promise<string | null> {
  if (body.id === undefined) {
    return playingCharacterId(viewer);
  }

  return Promise.resolve(body.id === "new" ? null : body.id);
}

/** Trims text and turns blank text into null. */
function trimmedOrNull(text: string | null | undefined): string | null {
  const trimmed = (text ?? "").trim();

  return trimmed === "" ? null : trimmed;
}

function characterValues(body: ICharacterInput, secondRole: Role | null) {
  return {
    firstName: body.firstName.trim(),
    surname: body.surname.trim(),
    region: body.region,
    faction: body.faction,
    class: body.class,
    mainRole: body.mainRole,
    secondRole,
    secondSpec: trimmedOrNull(body.secondSpec),
    switchOk: body.switchOk === true && secondRole !== null,
    spec: body.spec,
  };
}

function isNameTakenError(err: unknown): boolean {
  return getErrorMessage(err).includes("characters_name_per_region");
}

/** Writes the character row and returns its id. A taken name in the region is a conflict. */
async function writeCharacter(
  tx: ITransaction,
  userId: string,
  targetId: string | null,
  values: ReturnType<typeof characterValues>
): Promise<string> {
  try {
    if (targetId !== null) {
      await tx
        .update(schema.characters)
        .set(values)
        .where(
          and(
            eq(schema.characters.id, targetId),
            eq(schema.characters.userId, userId)
          )
        );

      return targetId;
    }

    const made = requireFirst(
      await tx
        .insert(schema.characters)
        .values({ userId, ...values })
        .returning({ id: schema.characters.id }),
      "made"
    );

    return made.id;
  } catch (err) {
    if (isNameTakenError(err)) {
      throw ApiErrors.conflict("that name is taken in this region");
    }

    throw err;
  }
}

/** A new character is played in the community it was made in, and fills every membership that has none yet. */
async function attachNewCharacter(
  tx: ITransaction,
  viewer: IViewer,
  characterId: string
): Promise<void> {
  if (viewer.communityId !== null) {
    await tx
      .update(schema.memberships)
      .set({ characterId })
      .where(
        and(
          eq(schema.memberships.communityId, viewer.communityId),
          eq(schema.memberships.userId, viewer.id)
        )
      );
  }

  await tx
    .update(schema.memberships)
    .set({ characterId })
    .where(
      and(
        eq(schema.memberships.userId, viewer.id),
        isNull(schema.memberships.characterId)
      )
    );
}

/** A renamed character that is not on the account loses the mark. */
function isRenamed(
  before: { firstName: string; surname: string; region: string } | undefined,
  values: ReturnType<typeof characterValues>
): boolean {
  return (
    before !== undefined &&
    (before.firstName.toLowerCase() !== values.firstName.toLowerCase() ||
      before.surname.toLowerCase() !== values.surname.toLowerCase() ||
      before.region !== values.region)
  );
}

/*
 * Saves a character. Without `id` it changes the one played in this community, or makes the first one;
 * `id: "new"` adds another character and plays it here; a number changes that character of the caller's.
 */
export async function saveCharacter(viewer: IViewer, body: ICharacterInput) {
  assertClassAndRole(body);
  const secondRole = await secondRoleOf(body);

  await assertMainSpec(body);

  const values = characterValues(body, secondRole);
  const mine = await charactersOf(viewer.id);

  assertTargetAllowed(body, mine);

  const targetId = await targetCharacterId(viewer, body);
  const before = mine.find((character) => character.id === targetId);
  const savedId = await db().transaction(async (tx) => {
    const id = await writeCharacter(tx, viewer.id, targetId, values);

    /*
     * Typed or picked: verified if the player's recent Battle.net sign-in shows it on their account.
     * Same order as before the rework (save, verify, then join the community), inside one transaction.
     */
    await verifyIfOnAccount(
      viewer.id,
      {
        id,
        firstName: values.firstName,
        surname: values.surname,
        region: values.region,
      },
      isRenamed(before, values),
      undefined,
      tx
    );

    if (targetId === null) {
      await attachNewCharacter(tx, viewer, id);
    }

    // server time: the player's clock is the clock of the realms this character is on
    await tx
      .update(schema.users)
      .set({ timeZone: serverTimeZoneOf(values.region) })
      .where(eq(schema.users.id, viewer.id));

    return id;
  });

  // gear is refreshed from the Blizzard profile when the character is saved (a no-op without keys)
  if (blizzardConfig()) {
    await enqueue("blizzard-refresh-character", { characterId: savedId });
  }

  return {
    ok: true,
    characterId: savedId,
    defaultSpec: defaultSpec(body.class, body.mainRole) ?? null,
    secondRole,
  };
}
