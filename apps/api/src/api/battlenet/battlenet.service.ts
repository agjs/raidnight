import { AUDIT_ACTIONS, auditLogService } from "../../lib/audit-log";
import { and, eq, ne } from "drizzle-orm";
import { type ILinkResult, type ISavedCharacter } from "./battlenet.types";
import { fresh } from "./battlenet.utils";
import { db, type IDbHandle } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { holds, readAccount } from "../../lib/battlenet/battlenet";
import { type IAccountCharacters } from "../../lib/battlenet/battlenet.types";
import { ApiErrors } from "../../lib/errors";
import { nowMs } from "../../lib/time/now";
import { hasText } from "../../clients/http/values.utils";
import { enqueue } from "../../queues/runner";

/**
 * answers: Blizzard's account answer per region (lower case: "eu"). A character is checked against the answer for
 * its own region. A character that was verified and is no longer on the account loses the mark.
 */
export async function linkBattlenet(
  userId: string,
  answers: Map<string, unknown>,
  now: Date = new Date(nowMs())
): Promise<ILinkResult> {
  const accounts = new Map<string, IAccountCharacters>(
    [...answers].map(([region, body]) => [region, readAccount(body)])
  );
  const accountId = accountIdOf(accounts);

  await assertAccountFree(accountId, userId);

  await db()
    .update(schema.users)
    .set({ battlenetId: accountId })
    .where(eq(schema.users.id, userId));

  const mine = await db()
    .select()
    .from(schema.characters)
    .where(eq(schema.characters.userId, userId));
  const result: ILinkResult = { verified: [], notOnAccount: [] };

  for (const character of mine) {
    const name = `${character.firstName} ${character.surname}`;
    const account = accounts.get(character.region.toLowerCase());

    if (account && holds(account, character.firstName, character.surname)) {
      await setVerifiedAt(character.id, now);
      result.verified.push(name);
      // a proven character: read its gear, recipes and talents from the game now
      await enqueue("blizzard-refresh-character", {
        characterId: character.id,
      });
    } else {
      if (character.verifiedAt) {
        await setVerifiedAt(character.id, null);
      }

      result.notOnAccount.push(name);
    }
  }

  void auditLogService.record({
    userId,
    action: AUDIT_ACTIONS.BATTLENET_ACCOUNT_LINKED,
    metadata: {
      verified: result.verified.length,
      notOnAccount: result.notOnAccount.length,
    },
  });

  return result;
}

/**
 * A character was just saved. If the player's recent Battle.net sign-in shows it on their account, it is verified.
 * If not, and it was renamed, it loses the mark (the proof was for the old name); otherwise the mark is left alone.
 */
export async function verifyIfOnAccount(
  userId: string,
  character: ISavedCharacter,
  renamed: boolean,
  now: Date = new Date(nowMs()),
  handle: IDbHandle = db()
): Promise<boolean> {
  const account = fresh(userId, now.getTime())?.accounts.get(
    character.region.toLowerCase()
  );
  const onAccount =
    account !== undefined &&
    holds(account, character.firstName, character.surname);

  if (onAccount) {
    await setVerifiedAt(character.id, now, handle);
  } else if (renamed) {
    await setVerifiedAt(character.id, null, handle);
  }

  return onAccount;
}

// The first account id Blizzard gave across the regions; a sign-in with none cannot be linked.
function accountIdOf(accounts: Map<string, IAccountCharacters>): string {
  const accountId = [...accounts.values()]
    .map((account) => account.accountId)
    .find((id) => id !== null);

  if (!hasText(accountId)) {
    throw ApiErrors.badGateway("Battle.net did not say which account this is");
  }

  return accountId;
}

async function assertAccountFree(
  accountId: string,
  userId: string
): Promise<void> {
  const [taken] = await db()
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(
      and(eq(schema.users.battlenetId, accountId), ne(schema.users.id, userId))
    );

  if (taken) {
    throw ApiErrors.conflict(
      "this Battle.net account is linked to another player"
    );
  }
}

async function setVerifiedAt(
  characterId: string,
  verifiedAt: Date | null,
  handle: IDbHandle = db()
) {
  await handle
    .update(schema.characters)
    .set({ verifiedAt })
    .where(eq(schema.characters.id, characterId));
}
