import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { DiscordMessage } from "@/components/core/DiscordMessage/DiscordMessage";
import { COPY } from "@/components/core/DiscordMessage/DiscordMessage.constants";

describe("DiscordMessage", () => {
  const html = renderToStaticMarkup(
    <DiscordMessage
      buttons={["I can make it", "Can't make it"]}
      primary='I can make it'
      time='Thu 18:00'
    >
      Can you come?
    </DiscordMessage>
  );

  test("shows the bot's name with its app tag, when it wrote and its words", () => {
    expect(html).toContain(`aria-label="${COPY.label}"`);
    expect(html).toContain(`>${COPY.who}</b>`);
    expect(html).toContain(`>${COPY.app}</span>`);
    expect(html).toContain(">Thu 18:00</span>");
    expect(html).toContain("Can you come?");
  });

  test("draws the buttons in the app's own looks, the main answer in ivory, and none can be pressed", () => {
    expect(html.match(/bg-ivory /g)?.length).toBe(1);
    expect(html.match(/pointer-events-none/g)?.length).toBe(2);
    expect(html).not.toContain("<button");
  });

  test("has no card round it and no explaining label", () => {
    expect(html).not.toContain("bg-panel");
    expect(html).not.toContain("border-dashed");
    expect(html).not.toContain("Buttons under");
  });

  test("a message with no time says none", () => {
    const plain = renderToStaticMarkup(
      <DiscordMessage buttons={[]}>Hello</DiscordMessage>
    );

    expect(plain).not.toContain("tabular-nums");
  });

  test("an answered message ticks the answer given and fades the rest", () => {
    const answered = renderToStaticMarkup(
      <DiscordMessage
        buttons={["I can make it", "Can't make it"]}
        primary='I can make it'
        tapped='I can make it'
      >
        Can you come?
      </DiscordMessage>
    );

    expect(answered.match(/<svg/g)?.length).toBe(1);
    expect(answered.match(/"inline-flex opacity-40"/g)?.length).toBe(1);
    expect(html).not.toContain("<svg");
    expect(html).not.toContain('"inline-flex opacity-40"');
  });
});
