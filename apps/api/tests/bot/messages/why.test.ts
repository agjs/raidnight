import { describe, expect, test } from "bun:test";
import { whyReply } from "../../../src/bot/messages/why";
import { type IOutMessage } from "../../../src/clients/discord/discord-transport.types";

const site = "https://planner.example";

const labels = (m: IOutMessage) => m.rows.flat().map((b) => b.label);

describe("why", () => {
  test("why shows the explanation it is given, with the raid and page buttons", () => {
    const m = whyReply({
      title: "Sat out 3 of 9 bosses in Barrow Deeps",
      paragraphs: ["12 play and swap between bosses, 17 on the bench."],
      site,
      raidId: "1",
    });

    expect(m.content).toContain("**Sat out 3 of 9 bosses in Barrow Deeps**");
    expect(m.content).toContain(
      "12 play and swap between bosses, 17 on the bench."
    );
    expect(labels(m)).toEqual(["Open the raid", "Open my page"]);
  });
});
