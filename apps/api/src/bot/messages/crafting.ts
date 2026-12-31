import type { craftRequestOf } from "../../api/web";
import type { IOutMessage } from "../../clients/discord/discord-transport.types";
import { cid } from "../core/custom-id";
import { siteLinks } from "../core/links";
import { link, msg } from "./shared";

const COLOUR = {
  pending: 0xd9ac63,
  accepted: 0x47b880,
  declined: 0xdb6666,
  completed: 0x68a6df,
};

const MARKER = {
  pending: "•",
  accepted: "✓",
  declined: "✗",
  completed: "✓✓",
};

export function craftRequest(
  request: NonNullable<Awaited<ReturnType<typeof craftRequestOf>>>,
  site: string
): IOutMessage {
  const { current, remaining, slug, items, page, pageCount, icon } = request;
  const heading = `${current.customer}’s crafting order`;
  const open = link(siteLinks.crafting(site, slug), "Open Crafting");
  const pending = current.status === "pending";
  const lines = items.map((item) => {
    const label = `${String(item.quantity)} × ${item.recipe}`;

    return pending && item.id === current.id
      ? `➜ **${label}**`
      : `${MARKER[item.status]} ${label}`;
  });
  const description = lines.join("\n");
  const notes = [];

  if (pageCount > 1) {
    notes.push(`Part ${String(page)} of ${String(pageCount)}`);
  }

  if (remaining > 0) {
    notes.push(`Validate or decline the marked item for ${current.crafter}`);
  }

  const message = msg(`${heading}\n${description}`, [open]);

  if (pending) {
    message.rows = [
      [
        {
          kind: "action",
          id: cid("co", current.id, "y"),
          label: "Validate",
          tone: "success",
        },
        {
          kind: "action",
          id: cid("co", current.id, "n"),
          label: "Decline",
          tone: "danger",
        },
        open,
      ],
    ];
  }

  message.embed = {
    heading,
    description,
    icon,
    colour: COLOUR[current.status],
    ...(notes.length > 0 ? { footer: notes.join("  •  ") } : {}),
  };

  return message;
}

export function craftResponse(
  text: string,
  payload: Record<string, unknown>,
  url: string
): IOutMessage {
  const message = msg(text, [link(url, "Open Crafting")]);
  const { item, icon, crafter, status } = payload;

  if (
    typeof item !== "string" ||
    typeof crafter !== "string" ||
    (status !== "accepted" && status !== "declined" && status !== "completed")
  ) {
    return message;
  }

  const reminder =
    status === "accepted"
      ? `\nPlease mail the materials to **${crafter}** in game.`
      : "";

  message.embed = {
    heading: item,
    icon: typeof icon === "string" ? icon : null,
    colour: COLOUR[status],
    description: `**${crafter}** ${status} your order.${reminder}`,
  };

  return message;
}
