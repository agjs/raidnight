import {
  type IOutMessage,
  type IReply,
} from "../../clients/discord/discord-transport.types";

// A button answers by changing the message it was on.
export const update = (message: IOutMessage): IReply => ({
  mode: "update",
  message,
});
