/*
 * Leader checks on people and settings: Quill's pin in the line-up, the line-up sizes, and writing the settings back.
 */
import { unwrap } from "@/lib/api/client";
import { ROLE_FROM_SERVER } from "@/lib/community/Community.roles";

import { assert } from "../assert";
import type { ISmokeContext } from "../context";
import { readSettings, writeSettings } from "../settings";

export async function runLeaderPeopleChecks(ctx: ISmokeContext): Promise<void> {
  const { check, leader, admin } = ctx;

  await check(
    "listMembers and setMemberPinned: the three pin states stick, and Quill ends unpinned",
    async () => {
      const players = () => unwrap(leader.GET("/api/lead/players"));
      const quill = (await players()).find((m) => m.name === "Quill");

      assert(
        quill !== undefined &&
          ["Leader", "Helper", "Member"].includes(
            ROLE_FROM_SERVER[quill.role ?? "member"] ?? "Member"
          ),
        "Quill not listed"
      );

      for (const pin of ["in", "out", null] as const) {
        await leader.POST("/api/lead/players/{characterId}/pin", {
          params: { path: { characterId: quill.characterId } },
          body: { pin }
        });
        const pinned = (await players()).find(
          (m) => m.name === "Quill"
        )?.pinned;

        assert(
          (pinned === "in" || pinned === "out" ? pinned : null) === pin,
          `pin ${String(pin)} did not stick`
        );
      }
    }
  );
  await check("getSettings: line-up sizes and the rules", async () => {
    const s = await readSettings(leader);

    assert(
      s.lineUps.length > 0 &&
        typeof s.corePercent === "number" &&
        typeof s.spotOfferWaitHours === "number",
      "settings shape"
    );
  });
  await check(
    "saveSettings (admin): the settings are written back unchanged",
    async () => {
      const s = await readSettings(admin);

      await writeSettings(admin, s);
      const after = await readSettings(admin);

      assert(
        JSON.stringify(after) === JSON.stringify(s),
        `settings changed: ${JSON.stringify(s)} -> ${JSON.stringify(after)}`
      );
    }
  );
}
