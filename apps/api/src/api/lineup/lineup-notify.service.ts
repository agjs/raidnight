import {
  type IActor,
  type Ask,
  type IChangeNotice,
  type IEditor,
  type IPlannedBoss,
} from "./lineup.types";
import { PINNED_BY_LEADER, TITLE } from "./lineup.constants";
import { changeRulesByCharacter } from "./lineup-describe.utils";
import { raidDetail, type RaidRow } from "../raids";
import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { requireFirst, requireValue } from "../../lib/collections/require";
import { queueMessages } from "../../queues/notify";
import { recordVersion, settledAtOf } from "../lead";

// Records a change a leader or helper made, and tells each affected player.
export async function recordChanges(
  raid: RaidRow,
  actor: IActor,
  ed: IEditor,
  perBoss: IPlannedBoss[],
  ask: Ask
): Promise<void> {
  const title = `${TITLE[ask.kind]} by ${actor.name}`;
  const rules = changeRulesByCharacter(perBoss, ask.kind === "clear");

  await notifyAll(
    raid,
    actor,
    [...rules].map(([characterId, lines]) => ({
      characterId,
      title,
      rules: lines,
    })),
    ed
  );
}

// Writes the decision lines, queues the players' notices and the card refresh, and keeps a settled line-up's version.
export async function notifyAll(
  raid: RaidRow,
  actor: IActor,
  items: IChangeNotice[],
  ed: IEditor
): Promise<void> {
  if (items.length === 0) {
    return;
  }

  const { def } = await raidDetail(raid);

  await db()
    .insert(schema.decisions)
    .values(
      items.map((item) => ({
        raidId: raid.id,
        kind: "lineup",
        subjectCharacterId: item.characterId,
        record: { title: item.title, rules: [...item.rules, PINNED_BY_LEADER] },
      }))
    );
  await queueMessages(
    items.map((item) => ({
      userId: requireValue(
        ed.userOf.get(item.characterId),
        "the user of a character"
      ),
      kind: "lineup-change",
      raidId: raid.id,
      text: `${actor.name} changed your place in ${def.name}: ${firstRule(item)}. Your page has the reason.`,
      payload: { characterId: item.characterId },
    }))
  );
  // each player's card follows the change, and a settled line-up keeps the edit as a version with its reason
  await queueMessages(
    cardUserIds(items, ed).map((userId) => ({
      userId,
      kind: "raid-card",
      raidId: raid.id,
      text: "Your raid card was brought up to date.",
    }))
  );

  if (!(await settledAtOf(raid.id))) {
    return;
  }

  const first = requireFirst(items, "a rules item");

  await recordVersion(
    raid.id,
    `${actor.name}: ${first.rules.at(0) ?? first.title}`,
    actor.id
  );
}

function firstRule(item: IChangeNotice): string {
  return item.rules.at(0) ?? "";
}

function cardUserIds(items: IChangeNotice[], ed: IEditor): string[] {
  return [
    ...new Set(
      items.map((item) =>
        requireValue(ed.userOf.get(item.characterId), "the user of a character")
      )
    ),
  ];
}
