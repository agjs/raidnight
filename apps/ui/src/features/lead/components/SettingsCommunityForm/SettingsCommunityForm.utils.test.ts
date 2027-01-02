import { describe, expect, test } from "bun:test";

import type { ICommunitySettings } from "@/features/lead/Lead.types";
import { PUBLIC_NOTE } from "@/features/lead/components/SettingsCommunityForm/SettingsCommunityForm.constants";
import type { ICommunityDraft } from "@/features/lead/components/SettingsCommunityForm/SettingsCommunityForm.types";
import {
  buildCommunitySavePayload,
  isCommunityDirty,
  isRenamedTo,
  publicNote,
  toSentence
} from "@/features/lead/components/SettingsCommunityForm/SettingsCommunityForm.utils";

const saved: ICommunitySettings = {
  slug: "wolves",
  name: "Wolves",
  aboutDoc: null,
  discordUrl: null,
  gameInvite: null,
  listed: false,
  publicState: "private"
};

const draft: ICommunityDraft = {
  name: "Wolves",
  aboutDoc: null,
  discordUrl: "",
  gameInvite: "",
  listed: false,
  crest: ""
};

describe("settingsCommunityForm utils", () => {
  test("makes a message a sentence once", () => {
    expect(toSentence("name taken")).toBe("Name taken.");
    expect(toSentence("really?")).toBe("Really?");
    expect(toSentence("done.")).toBe("Done.");
  });

  test("knows a real rename", () => {
    expect(isRenamedTo(" Wolves ", "Wolves")).toBe(false);
    expect(isRenamedTo("   ", "Wolves")).toBe(false);
    expect(isRenamedTo("Bears", "Wolves")).toBe(true);
  });

  test("is dirty only when something differs", () => {
    expect(isCommunityDirty(draft, saved)).toBe(false);
    expect(isCommunityDirty({ ...draft, name: "Bears" }, saved)).toBe(true);
    expect(isCommunityDirty({ ...draft, crest: "wolf" }, saved)).toBe(true);
    expect(
      isCommunityDirty(
        {
          ...draft,
          aboutDoc: {
            type: "doc",
            content: [
              { type: "paragraph", content: [{ type: "text", text: "Hi" }] }
            ]
          }
        },
        saved
      )
    ).toBe(true);
    expect(isCommunityDirty({ ...draft, discordUrl: "x" }, saved)).toBe(true);
    expect(isCommunityDirty({ ...draft, gameInvite: "x" }, saved)).toBe(true);
    expect(isCommunityDirty({ ...draft, listed: true }, saved)).toBe(true);
  });

  test("leaves out an unchanged name and an unpicked crest", () => {
    expect(buildCommunitySavePayload(draft, saved)).toEqual({
      aboutDoc: null,
      discordUrl: "",
      gameInvite: "",
      listed: false
    });
  });

  test("sends a trimmed new name and the crest", () => {
    expect(
      buildCommunitySavePayload(
        { ...draft, name: " Bears ", crest: "bear" },
        saved
      )
    ).toEqual({
      name: "Bears",
      aboutDoc: null,
      discordUrl: "",
      gameInvite: "",
      listed: false,
      crest: "bear"
    });
  });

  test("explains the visibility choice", () => {
    const listed = { listed: true };

    expect(publicNote(false, saved)).toBe(PUBLIC_NOTE.invitedOnly);
    expect(publicNote(true, saved)).toBe(PUBLIC_NOTE.saveToSubmit);
    expect(publicNote(true, { ...listed, publicState: "public" })).toBe(
      PUBLIC_NOTE.listed
    );
    expect(publicNote(true, { ...listed, publicState: "declined" })).toBe(
      PUBLIC_NOTE.declined
    );
    expect(publicNote(true, { ...listed, publicState: "waiting" })).toBe(
      PUBLIC_NOTE.waiting
    );
  });
});
