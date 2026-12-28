import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { ReachLineView } from "@/components/core/ReachLine/ReachLine";

test("the line says why the bot cannot reach the player and offers the one fix", () => {
  const markup = renderToStaticMarkup(
    <ReachLineView
      view={{
        text: "The bot cannot message you on Discord yet.",
        action: {
          kind: "reconnect",
          label: "Reconnect Discord",
          href: "/api/auth/discord/login?tz=UTC&back=%2Fc%2Fx%2Fraid"
        }
      }}
    />
  );

  expect(markup).toContain("The bot cannot message you on Discord yet.");
  expect(markup).toContain("Reconnect Discord");
  expect(markup).toContain("/api/auth/discord/login");
});

test("a line with nothing to do is only the reason", () => {
  const markup = renderToStaticMarkup(
    <ReachLineView
      view={{
        text: "You are banned from the Raid Night Discord server.",
        action: null
      }}
    />
  );

  expect(markup).toContain(
    "You are banned from the Raid Night Discord server."
  );
  expect(markup).not.toContain("<a ");
});
