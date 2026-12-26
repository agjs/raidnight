import type {
  IMyProfile,
  IOwnCharacter
} from "@/lib/character/Character.types";
import { toPlayerProfile } from "@/lib/community/Community.utils";
import { classOf, specIdOf } from "@/lib/game/Game.utils";
import type {
  IMyProfileBody,
  ISession,
  ISessionUser,
  MeBody
} from "@/lib/session/Session.types";

export function signedOutSession(): ISession {
  return {
    signedIn: false,
    setupDone: false,
    isLeader: false,
    role: "member",
    community: null,
    communities: [],
    platformOwner: false
  };
}

/** The session of a signed-in user, with the communities from their own record. */
export function toSession(user: ISessionUser, me: MeBody): ISession {
  const mine = me.communities.find((c) => c.slug === user.communitySlug);

  return {
    signedIn: true,
    setupDone: me.character !== null,
    isLeader: user.role === "leader" || user.role === "admin",
    role: user.role ?? "member",
    community: mine
      ? { slug: mine.slug, name: mine.name, crest: mine.crest }
      : null,
    communities: me.communities.map((c) => ({
      slug: c.slug,
      name: c.name,
      role: c.role,
      crest: c.crest
    })),
    platformOwner: user.platformOwner
  };
}

export function toOwnCharacters(me: MeBody): IOwnCharacter[] {
  return me.characters.map((c) => ({
    id: c.id,
    firstName: c.firstName,
    surname: c.surname,
    cls: classOf(c.cls),
    spec: specIdOf(c.cls, c.spec),
    playingHere: me.character?.id === c.id,
    verified: c.verified
  }));
}

export function toMyProfile(res: IMyProfileBody): IMyProfile {
  return {
    profile: res.profile ? toPlayerProfile(res.profile) : null,
    choices: res.choices.map((c) => ({ name: c.name, makes: c.makes })),
    limit: res.limit,
    fromGame: res.fromGame,
    covers: res.covers.map((c) => ({ key: c.key, name: c.name }))
  };
}
