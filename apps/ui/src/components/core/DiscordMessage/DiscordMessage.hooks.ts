import type {
  IDiscordMessageProps,
  IDiscordMessageView
} from "@/components/core/DiscordMessage/DiscordMessage.types";

/** The buttons under the message: the main answer in ivory, the rest outlined; on an answered one, the tap. */
export function useDiscordMessage({
  buttons,
  primary,
  tapped
}: Pick<
  IDiscordMessageProps,
  "buttons" | "primary" | "tapped"
>): IDiscordMessageView {
  return {
    buttons: buttons.map((label) => ({
      label,
      variant: label === primary ? "primary" : "steel",
      tapped: label === tapped,
      faded: tapped !== undefined && label !== tapped
    }))
  };
}
