import { playingCharacterId } from "./profile-character.service";
import { ownProfile, playerProfiles } from "./profile-player.service";
import { saveProfile } from "./profile.service";
import { type IProfileInput, type IPlayerProfile } from "./profile.types";
import { COVERS } from "../../lib/covers/covers.constants";
import {
  PROFESSIONS,
  PLAYER_LIMIT,
} from "../../lib/professions/professions.constants";
import { isMain } from "../../lib/professions/professions";
import { type IViewer } from "../../middleware/viewer.types";

/** The player's profile in the community they act in, or their own character's when they are in none. */
async function currentProfile(viewer: IViewer): Promise<IPlayerProfile | null> {
  if (viewer.communityId !== null) {
    const [inCommunity] = await playerProfiles(viewer.communityId, viewer.id);

    if (inCommunity) {
      return inCommunity;
    }
  }

  return ownProfile(viewer.id, await playingCharacterId(viewer));
}

function profileChoices() {
  return PROFESSIONS.filter(isMain).map((profession) => ({
    name: profession.name,
    kind: profession.kind,
    makes: profession.makes,
  }));
}

// The player's own words and professions, as "my page" shows them.
export async function myProfile(viewer: IViewer) {
  const profile = await currentProfile(viewer);

  return {
    profile,
    choices: profileChoices(),
    limit: PLAYER_LIMIT,
    covers: [...COVERS],
    fromGame:
      profile?.professions.some(
        (profession) => profession.source === "blizzard"
      ) ?? false,
  };
}

// Saves the player's own words and professions for the character they play.
export async function saveMyProfile(viewer: IViewer, body: IProfileInput) {
  await saveProfile(viewer.id, await playingCharacterId(viewer), body);
}
