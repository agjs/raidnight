import { describe, expect, test } from "bun:test";

import type { ICommunitySettings } from "@/features/lead/Lead.types";
import { PUBLIC_NOTE } from "@/features/lead/components/SettingsCommunityForm/SettingsCommunityForm.constants";
import {
  buildCommunitySavePayload,
  isCommunityDirty,
  isRenamedTo,
  publicNote,
  toSentence
} from "@/features/lead/components/SettingsCommunityForm/SettingsCommunityForm.utils";

const SAVED: ICommunitySettings = {
  slug: "lantern",
  name: "Lantern",
  aboutDoc: null,
  discordUrl: null,
  gameInvite: null,
  listed: false,
  publicState: "private"
};

const DRAFT = {
  name: "Lantern",
  aboutDoc: null,
  discordUrl: "",
  gameInvite: "",
  listed: false,
  crest: ""
};

describe("toSentence", () => {
  test("capitalises and adds a full stop when the message has none", () => {
    expect(toSentence("could not save")).toBe("Could not save.");
  });

  test("keeps the punctuation a message already has", () => {
    expect(toSentence("name taken!")).toBe("Name taken!");
  });
});

describe("isRenamedTo", () => {
  test("ignores surrounding spaces and an empty name", () => {
    expect(isRenamedTo("  Lantern ", "Lantern")).toBe(false);
    expect(isRenamedTo("   ", "Lantern")).toBe(false);
    expect(isRenamedTo("Beacon", "Lantern")).toBe(true);
  });
});

describe("isCommunityDirty", () => {
  test("is clean when nothing differs from the saved page", () => {
    expect(isCommunityDirty(DRAFT, SAVED)).toBe(false);
  });

  test("is dirty when the visibility choice changes", () => {
    expect(isCommunityDirty({ ...DRAFT, listed: true }, SAVED)).toBe(true);
  });
});

describe("buildCommunitySavePayload", () => {
  test("sends the name only when it changed and the crest only when one is picked", () => {
    expect(buildCommunitySavePayload(DRAFT, SAVED)).toEqual({
      aboutDoc: null,
      discordUrl: "",
      gameInvite: "",
      listed: false
    });
    expect(
      buildCommunitySavePayload(
        { ...DRAFT, name: "Beacon", crest: "sun" },
        SAVED
      )
    ).toEqual({
      name: "Beacon",
      aboutDoc: null,
      discordUrl: "",
      gameInvite: "",
      listed: false,
      crest: "sun"
    });
  });
});

describe("publicNote", () => {
  test("says a private community is joined by invite only", () => {
    expect(publicNote(false, SAVED)).toBe(PUBLIC_NOTE.invitedOnly);
  });

  test("asks for a save before a public choice is sent for review", () => {
    expect(publicNote(true, SAVED)).toBe(PUBLIC_NOTE.saveToSubmit);
  });

  test("reports the review outcome once the page is saved as public", () => {
    expect(
      publicNote(true, { ...SAVED, listed: true, publicState: "public" })
    ).toBe(PUBLIC_NOTE.listed);
    expect(
      publicNote(true, { ...SAVED, listed: true, publicState: "declined" })
    ).toBe(PUBLIC_NOTE.declined);
    expect(
      publicNote(true, { ...SAVED, listed: true, publicState: "waiting" })
    ).toBe(PUBLIC_NOTE.waiting);
  });
});
