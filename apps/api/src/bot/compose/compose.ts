import { siteLinks } from "../core/links";
import { playerById, inCommunity, usualRanges } from "../data/data";
import { type IPlayer } from "../data/data.types";
import { msg, link } from "../messages/shared";
import { weeklyCheck } from "../messages/weekly";
import { SKIP_REASON } from "./compose.constants";
import {
  type ComposeHandler,
  type Composed,
  type IComposeContext,
  type IOutboxRow,
} from "./compose.types";
import { raidInfoOf, skip } from "./compose.utils";
import {
  composeAnnouncement,
  composeAttendance,
  composeReminder,
  composeReservesFinal,
  composeReservesInvite,
  composeShortLineup,
  composeSpotOffer,
  composeReplacementOffer,
} from "./raid-composers";
import {
  composeLetIn,
  composeRaidCard,
  composeRaidChange,
  composeRemoval,
  composeSignedUp,
} from "./raid-card-composers";
import {
  composeBossRequestAnswer,
  composeBossRequestAsk,
  composeItemHeld,
  composeItemHoldChanged,
  composeSaleBuyer,
  composeSaleDecided,
  composeSaleVote,
} from "./loot-composers";

/*
 * Turns one outbox row into the message to send. Each kind has its own composer; a kind with none is a plain
 * notice written by a job or a service: its text and a link to the player's page.
 */
const COMPOSERS = new Map<string, ComposeHandler>([
  ["craft-request", composeCraftOrder],
  ["craft-response", composeCraftOrder],
  ["weekly-check", composeWeeklyCheck],
  ["raid-proposed", composeAnnouncement],
  ["raid-confirmed", composeAnnouncement],
  ["reminder-24h", composeReminder],
  ["reminder-1h", composeReminder],
  ["attendance", composeAttendance],
  ["reserves-invite", composeReservesInvite],
  ["reserves-reminder", composeReservesInvite],
  ["reserves-final", composeReservesFinal],
  ["raid-standby", composeRaidCard],
  ["raid-card", composeRaidCard],
  ["raid-cancelled", composeRaidChange],
  ["raid-restored", composeRaidChange],
  ["raid-removed", composeRemoval],
  ["raid-added-back", composeRemoval],
  ["raid-let-in", composeLetIn],
  ["raid-signed-up", composeSignedUp],
  ["spot-offer", composeSpotOffer],
  ["replacement-offer", composeReplacementOffer],
  ["sale-vote", composeSaleVote],
  ["sale-decided", composeSaleDecided],
  ["sale-buyer", composeSaleBuyer],
  ["item-held", composeItemHeld],
  ["item-hold-changed", composeItemHoldChanged],
  ["boss-request-ask", composeBossRequestAsk],
  ["boss-request-answer", composeBossRequestAnswer],
  ["raid-short", composeShortLineup],
]);

export async function compose(
  row: IOutboxRow,
  site: string,
  nowMs: number,
  playerIn?: IPlayer | null
): Promise<Composed> {
  const loaded =
    playerIn === undefined ? await playerById(row.userId) : playerIn;

  if (!loaded) {
    return skip(SKIP_REASON.noPlayer);
  }

  // a message about a raid speaks to the player as they are in that raid's community
  const about = await raidInfoOf(row.raidId);
  const player = about ? inCommunity(loaded, about.raid.communityId) : loaded;
  const context: IComposeContext = {
    row,
    player,
    character: player.character,
    site,
    nowMs,
  };

  const composer = COMPOSERS.get(row.kind) ?? composePlainNotice;

  return composer(context);
}

// The Monday check: the player's usual times this week, in their own zone.
async function composeWeeklyCheck({
  player,
  site,
  nowMs,
}: IComposeContext): Promise<Composed> {
  return {
    message: weeklyCheck(
      await usualRanges(player.id, player.timeZone, nowMs),
      site
    ),
  };
}

function composePlainNotice({ row, site }: IComposeContext): Composed {
  return {
    message: msg(row.text, [link(siteLinks.yourPage(site), "Open my page")]),
  };
}

function composeCraftOrder(context: IComposeContext): Composed {
  const { row, site } = context;
  const slug = row.payload.slug;

  if (typeof slug !== "string") {
    return composePlainNotice(context);
  }

  const message = msg(row.text, [
    link(siteLinks.crafting(site, slug), "Open Crafting"),
  ]);
  const sections: unknown[] = Array.isArray(row.payload.sections)
    ? row.payload.sections
    : [];
  const parts = sections.flatMap((part) => {
    if (
      typeof part !== "object" ||
      part === null ||
      !("text" in part) ||
      typeof part.text !== "string"
    ) {
      return [];
    }

    const icon =
      "icon" in part && typeof part.icon === "string" ? part.icon : null;

    return [{ text: part.text, icon }];
  });

  if (parts.length > 0 && parts.length === sections.length) {
    message.sections = parts;
  }

  return { message };
}
