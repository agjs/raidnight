import { siteLinks } from "../core/links";
import { type IOutMessage } from "../../clients/discord/discord-transport.types";
import { link, msg } from "./shared";
import { type IWhyView } from "./why.types";

export function whyReply(view: IWhyView): IOutMessage {
  const buttons =
    view.raidId === null
      ? [link(siteLinks.yourPage(view.site), "Open my page")]
      : [
          link(siteLinks.raid(view.site, view.raidId), "Open the raid"),
          link(siteLinks.yourPage(view.site), "Open my page"),
        ];

  return msg(`**${view.title}**\n${view.paragraphs.join("\n")}`, buttons);
}

export function noDecisionYet(): IOutMessage {
  return msg(
    "There is no roster decision about you yet. It shows here once a leader plans the raid."
  );
}
