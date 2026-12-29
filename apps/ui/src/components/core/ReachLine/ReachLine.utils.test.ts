import { describe, expect, test } from "bun:test";

import { reachLineView } from "@/components/core/ReachLine/ReachLine.utils";

describe("reachLineView", () => {
  test("nothing to draw without a notice", () => {
    expect(reachLineView(null, "/c/x/raid")).toBeNull();
  });

  test("Reconnect Discord goes through Discord's sign-in and back to this page", () => {
    const view = reachLineView(
      {
        text: "The bot cannot message you on Discord yet.",
        action: "reconnect"
      },
      "/c/the-late-shift/raid"
    );
    const url = new URL(view?.action?.href ?? "", "http://site.test");

    expect(view?.action?.label).toBe("Reconnect Discord");
    expect(url.pathname).toBe("/api/auth/discord/login");
    expect(url.searchParams.get("back")).toBe("/c/the-late-shift/raid");
  });

  test("the help button opens Discord's own page on direct messages", () => {
    const view = reachLineView(
      {
        text: "Allow direct messages from the Raid Night server.",
        action: "help"
      },
      "/c/x/raid"
    );

    expect(view?.action?.label).toBe("Show me how");
    expect(view?.action?.href).toContain("support.discord.com");
  });

  test("a line with nothing to do has no button", () => {
    expect(
      reachLineView({ text: "You are banned.", action: null }, "/c/x/raid")
    ).toEqual({ text: "You are banned.", action: null });
  });
});
