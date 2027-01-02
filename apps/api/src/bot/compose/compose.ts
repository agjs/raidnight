import { craftRequestOf } from "../../api/web";
import { uuidArg } from "../core/custom-id";
import { craftRequest, craftResponse } from "../messages/crafting";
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
  composeCall,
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
  composeTeam,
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
  ["raid-call", composeCall],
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
  ["raid-team", composeTeam],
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

async function composeCraftOrder(context: IComposeContext): Promise<Composed> {
  const { row, site, player } = context;
  const { slug, orderId } = row.payload;

  if (typeof slug !== "string") {
    return composePlainNotice(context);
  }

  const id = typeof orderId === "string" ? uuidArg(orderId) : null;

  if (row.kind !== "craft-request" || id === null) {
    return {
      message: craftResponse(
        row.text,
        row.payload,
        siteLinks.crafting(site, slug)
      ),
    };
  }

  const request = await craftRequestOf(id, player.id);

  if (!request) {
    return skip(SKIP_REASON.requestGone);
  }

  if (request.remaining === 0) {
    return skip(SKIP_REASON.requestDecided);
  }

  return { message: craftRequest(request, site) };
}
