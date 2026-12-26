import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { holdLine } from "../../lib/holds/holds";
import { type IHoldFacts } from "./holds.types";
import { link, msg, raidUrl } from "./shared";

// " Reason: <reason>." when a leader gave one, else nothing.
const reasonPart = (reason: string | null) =>
  reason === null || reason === "" ? "" : ` Reason: ${reason}.`;

// The player's soft reserve on this item is freed because a leader held it.
export function holdFreed(facts: IHoldFacts, site: string): IOutMessage {
  return msg(
    `**${facts.raidName}**: ${holdLine(facts.itemName, facts.heldFor)}, set by ${facts.setBy}.${reasonPart(facts.reason)}\nYour soft reserve on it was freed. Held items cannot be soft-reserved.`,
    [link(raidUrl(site, facts.raidId), "Open the raid")]
  );
}

// Everyone signed or rostered in a confirmed raid hears about a hold being set or removed.
export function holdChanged(
  facts: IHoldFacts & { action: "set" | "removed" },
  site: string
): IOutMessage {
  const head =
    facts.action === "set"
      ? `**${facts.raidName}**: ${holdLine(facts.itemName, facts.heldFor)}, set by ${facts.setBy}.${reasonPart(facts.reason)}`
      : `**${facts.raidName}**: the hold on **${facts.itemName}** (for ${facts.heldFor}) is removed by ${facts.setBy}.`;

  return msg(head, [link(raidUrl(site, facts.raidId), "Open the raid")]);
}
