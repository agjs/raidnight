import { useQuery } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/client";
import type {
  ICharacter,
  IMyProfile,
  IOwnCharacter
} from "@/lib/character/Character.types";
import { toCharacter } from "@/lib/character/Character.utils";
import { apiClient } from "@/lib/http/apiClient";
import { SHARED_KEYS } from "@/lib/queries/Shared.constants";
import { saidTimesLater } from "@/lib/session/Session.memory";
import { fetchMyRecord } from "@/lib/session/Session.record";
import type { ISession } from "@/lib/session/Session.types";
import {
  signedOutSession,
  toMyProfile,
  toOwnCharacters,
  toSession
} from "@/lib/session/Session.utils";

export const useSession = () =>
  useQuery({
    queryKey: SHARED_KEYS.session(),
    queryFn: async (): Promise<ISession> => {
      const { user } = await unwrap(apiClient.GET("/api/session"));

      if (!user) {
        return signedOutSession();
      }

      const me = await unwrap(fetchMyRecord());

      return toSession(user, me, saidTimesLater(me.user.id));
    }
  });

export const useCharacter = () =>
  useQuery({
    queryKey: SHARED_KEYS.character(),
    queryFn: async (): Promise<ICharacter> =>
      toCharacter((await unwrap(fetchMyRecord())).character)
  });

export const useMyProfile = () =>
  useQuery({
    queryKey: SHARED_KEYS.myProfile(),
    queryFn: async (): Promise<IMyProfile> =>
      toMyProfile(await unwrap(apiClient.GET("/api/me/profile")))
  });

export const useMyCharacters = () =>
  useQuery({
    queryKey: SHARED_KEYS.myCharacters(),
    queryFn: async (): Promise<IOwnCharacter[]> =>
      toOwnCharacters(await unwrap(fetchMyRecord()))
  });
