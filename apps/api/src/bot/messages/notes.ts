import { cid } from "../core/custom-id";
import { siteLinks } from "../core/links";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { act, link, msg } from "./shared";

// Short replies for the edge cases: unknown player, stale buttons, wrong role, free text.
export function unknownPlayer(site: string): IOutMessage {
  return msg(
    "I don't know this Discord account yet. Sign in on the website first, then I can help.",
    [link(site, "Open the website")]
  );
}

export function noCharacter(site: string): IOutMessage {
  return msg(
    "Make your character on the website first. Then I can show your raids.",
    [link(siteLinks.yourPage(site), "Open my page")]
  );
}

export function notLeader(): IOutMessage {
  return msg("Only leaders can decide boss requests.");
}

// A button whose target is gone or has changed.
export function stale(reason: string): IOutMessage {
  return msg(`That is no longer open: ${reason}.`);
}

export function somethingWentWrong(): IOutMessage {
  return msg("Something went wrong on our side. Try again in a minute.", [
    act(cid("cm", "help"), "Help"),
  ]);
}

// The four buttons offered when the buttons are all the bot can do for now.
const MENU_BUTTONS = [
  act(cid("cm", "raids"), "Raids"),
  act(cid("cm", "status"), "Status"),
  act(cid("cm", "times"), "Availability"),
  act(cid("cm", "help"), "Help"),
];

// Too many typed messages in a short time: the buttons still work, and typing is read again later.
export function tooManyTyped(): IOutMessage {
  return msg(
    "That is a lot of messages. Use the buttons for now; I read typed messages again in a little while.",
    MENU_BUTTONS
  );
}

// Typed text: the bot works with buttons for now.
export function freeTextFallback(): IOutMessage {
  return msg(
    "I work with buttons for now. Tap one, or type / for the commands.",
    MENU_BUTTONS
  );
}
