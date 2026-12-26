import { cid } from "../core/custom-id";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { gold } from "../../lib/sales/sales";
import { HOW } from "./sales.constants";
import { type ISaleFacts } from "./sales.types";
import { act, link, msg, raidUrl } from "./shared";

// " <note>." when the proposer wrote a note, else nothing.
const notePart = (note: string | null) =>
  note === null || note === "" ? "" : ` ${note}.`;

export function saleVoteAsk(
  facts: ISaleFacts & {
    saleId: string;
    proposedBy: string;
    note: string | null;
  },
  site: string
): IOutMessage {
  return msg(
    `**${facts.raidName}**: ${facts.proposedBy} proposes selling **${facts.itemName}** for **${gold(facts.price)}**.${notePart(facts.note)}\n${HOW}\nIt goes up for sale if more than half of the raid says yes. An item for sale cannot be soft-reserved.`,
    [
      act(cid("sv", facts.saleId, "y"), "Yes, sell it", true),
      act(cid("sv", facts.saleId, "n"), "No, keep it"),
      link(raidUrl(site, facts.raidId), "Open the raid"),
    ]
  );
}

export function saleVoted(
  itemName: string,
  yes: boolean,
  status: string
): IOutMessage {
  const tail =
    status === "for_sale"
      ? " That settles it: it is for sale."
      : status === "rejected"
        ? " That settles it: it will not be sold."
        : " You can change your vote until it is decided.";

  return msg(
    `Your vote on **${itemName}**: ${yes ? "sell it" : "keep it"}.${tail}`
  );
}

export function saleDecided(
  facts: ISaleFacts & { passed: boolean; count: string; freed: boolean },
  site: string
): IOutMessage {
  const head = facts.passed
    ? `**${facts.raidName}**: **${facts.itemName}** is for sale for **${gold(facts.price)}** (${facts.count}). ${HOW}`
    : `**${facts.raidName}**: **${facts.itemName}** will not be sold (${facts.count}). It stays with the raid as usual.`;
  const freedPart = facts.freed
    ? "\nYour soft reserve on it was freed. Items for sale cannot be soft-reserved."
    : "";

  return msg(`${head}${freedPart}`, [
    link(raidUrl(site, facts.raidId), "Open the raid"),
  ]);
}

export function saleBuyer(
  facts: ISaleFacts & { buyer: string; you: boolean },
  site: string
): IOutMessage {
  return msg(
    facts.you
      ? `**${facts.raidName}**: you are buying **${facts.itemName}** for **${gold(facts.price)}**. You have a spot in the raid. ${HOW} Bring the gold.`
      : `**${facts.raidName}**: ${facts.buyer} is buying **${facts.itemName}** for **${gold(facts.price)}** and joins the raid.`,
    [link(raidUrl(site, facts.raidId), "Open the raid")]
  );
}
