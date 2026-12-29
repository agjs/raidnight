import { describe, expect, test } from "bun:test";

import type { ISessionUser, MeBody } from "@/lib/session/Session.types";
import {
  signedOutSession,
  toMyProfile,
  toOwnCharacters,
  toSession
} from "@/lib/session/Session.utils";

const user: ISessionUser = {
  id: "u1",
  discordId: "d1",
  displayName: "Tester",
  timeZone: "Europe/Copenhagen",
  platformOwner: false,
  communityId: "c1",
  communitySlug: "night-watch",
  role: "admin",
  defaultPresetSlug: null
};

const character = {
  id: "ch1",
  userId: "u1",
  firstName: "Quill",
  surname: "Stone",
  region: "EU",
  faction: "Horde",
  cls: "warrior",
  mainRole: "tank" as const,
  secondRole: null,
  secondSpec: null,
  switchOk: false,
  spec: "protection",
  verified: true
};

const me: MeBody = {
  user,
  usualTimesSet: true,
  character,
  characters: [character, { ...character, id: "ch2", verified: false }],
  communities: [
    {
      id: "c1",
      slug: "night-watch",
      name: "Night Watch",
      crest: "wolf",
      role: "admin"
    }
  ]
};

describe("signedOutSession", () => {
  test("is signed in nowhere and leads nothing", () => {
    expect(signedOutSession().signedIn).toBe(false);
    expect(signedOutSession().isLeader).toBe(false);
    expect(signedOutSession().communities).toEqual([]);
  });
});

describe("toSession", () => {
  test("an admin of the current community leads it", () => {
    expect(toSession(user, me)).toEqual({
      signedIn: true,
      setupDone: true,
      timesDue: false,
      isLeader: true,
      role: "admin",
      community: { slug: "night-watch", name: "Night Watch", crest: "wolf" },
      communities: [
        {
          slug: "night-watch",
          name: "Night Watch",
          role: "admin",
          crest: "wolf"
        }
      ],
      platformOwner: false
    });
  });

  test("no community and no character: a member who has not set up", () => {
    const session = toSession(
      { ...user, communitySlug: null, role: null },
      { ...me, character: null }
    );

    expect(session.setupDone).toBe(false);
    expect(session.isLeader).toBe(false);
    expect(session.role).toBe("member");
    expect(session.community).toBeNull();
  });
});

describe("usual times are due", () => {
  const noTimes = { ...me, usualTimesSet: false };

  test("a character without usual times: due, until the player says later", () => {
    expect(toSession(user, noTimes).timesDue).toBe(true);
    expect(toSession(user, noTimes, true).timesDue).toBe(false);
  });

  test("a server that does not say (older than the page) means nobody is asked", () => {
    const { usualTimesSet: _unsaid, ...older } = me;

    expect(toSession(user, older).timesDue).toBe(false);
  });

  test("never before the character exists, and never once times are set", () => {
    expect(toSession(user, { ...noTimes, character: null }).timesDue).toBe(
      false
    );
    expect(toSession(user, me).timesDue).toBe(false);
  });
});

describe("toOwnCharacters", () => {
  test("marks the character played here", () => {
    expect(toOwnCharacters(me)).toEqual([
      {
        id: "ch1",
        firstName: "Quill",
        surname: "Stone",
        cls: "Warrior",
        spec: "warrior/protection",
        playingHere: true,
        verified: true
      },
      {
        id: "ch2",
        firstName: "Quill",
        surname: "Stone",
        cls: "Warrior",
        spec: "warrior/protection",
        playingHere: false,
        verified: false
      }
    ]);
  });
});

describe("toMyProfile", () => {
  test("keeps the choices without their kind, and no profile stays null", () => {
    expect(
      toMyProfile({
        profile: null,
        choices: [{ name: "Alchemy", kind: "craft", makes: "Potions" }],
        limit: 2,
        covers: [{ key: "hills", name: "Hills" }],
        fromGame: false
      })
    ).toEqual({
      profile: null,
      choices: [{ name: "Alchemy", makes: "Potions" }],
      limit: 2,
      fromGame: false,
      covers: [{ key: "hills", name: "Hills" }]
    });
  });
});
