import { describe, expect, test } from "bun:test";
import { toInbound } from "../../../src/bot/core/inbound";

describe("inbound", () => {
  test("a DM from a player is text; a guild or bot message is ignored", () => {
    expect(
      toInbound("MESSAGE_CREATE", {
        id: "m",
        channel_id: "c",
        channel_type: 1,
        author: { id: "u1" },
        content: "hi",
      })
    ).toEqual({
      type: "text",
      discordUserId: "u1",
      channelId: "c",
      messageId: "m",
      content: "hi",
    });
    expect(
      toInbound("MESSAGE_CREATE", {
        channel_type: 0,
        author: { id: "u1" },
        content: "hi",
      })
    ).toBeNull();
    expect(
      toInbound("MESSAGE_CREATE", {
        channel_type: 1,
        author: { id: "b", bot: true },
        content: "hi",
      })
    ).toBeNull();
  });
  test("buttons and commands carry the player, the channel and the custom id", () => {
    const button = toInbound("INTERACTION_CREATE", {
      id: "i",
      token: "t",
      type: 3,
      channel_id: "c",
      user: { id: "u2" },
      message: { id: "mm" },
      data: { custom_id: "st:7:in" },
    });

    expect(button).toMatchObject({
      type: "button",
      interactionId: "i",
      token: "t",
      discordUserId: "u2",
      channelId: "c",
      messageId: "mm",
      customId: "st:7:in",
    });
    const cmd = toInbound("INTERACTION_CREATE", {
      id: "i2",
      token: "t2",
      type: 2,
      channel_id: "c",
      member: { user: { id: "u3" } },
      data: { name: "raids" },
    });

    expect(cmd).toMatchObject({
      type: "command",
      name: "raids",
      discordUserId: "u3",
    });
    expect(toInbound("INTERACTION_CREATE", { id: "x", type: 5 })).toBeNull();
  });
});
