import { raidById } from "../raids";
import { type Member } from "../../middleware/viewer.types";
import { endRaid, reopenLineup, settleRaid } from "./lead-settle.service";
import { proceedShort } from "./lead-shortage.service";
import { ApiErrors } from "../../lib/errors";

export async function endLeadRaid(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);
  const ended = await endRaid(raid);

  if (ended === null) {
    throw ApiErrors.conflict("this raid cannot be ended");
  }

  return ended;
}

export async function settleLeadRaid(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);
  const done = await settleRaid(raid, { byUserId: actor.id });

  if (!done.settled) {
    throw ApiErrors.conflict("this line-up cannot be settled now");
  }

  return done;
}

export async function reopenLeadLineup(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);

  await reopenLineup(raid, actor.id);

  return { ok: true };
}

export async function proceedShortLead(actor: Member, raidId: string) {
  const raid = await raidById(raidId, actor);

  await proceedShort(raid);

  return { ok: true };
}
