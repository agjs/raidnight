import { useEffect } from "react";
import { useParams } from "react-router-dom";

import { unwrap } from "@/lib/api/client";
import { communityPath, go } from "@/lib/community/community";
import { apiClient } from "@/lib/http/apiClient";

import { fetchRaidHome } from "@/features/auth/Auth.raid.queries";

import { raidPath } from "@/app/router/routes.utils";

/**
 * The community of a raid, for whoever may be told: a member of it, or someone the link of an open raid invites.
 * Null for everyone else.
 */
async function communityOfRaid(raidId: string): Promise<string | null> {
  const home = await fetchRaidHome(raidId);

  if (home !== null) {
    return home;
  }

  try {
    const invitation = await unwrap(
      apiClient.GET("/api/raids/{id}/invitation", {
        params: { path: { id: raidId }, query: {} }
      })
    );

    return invitation.valid ? invitation.community.slug : null;
  } catch {
    return null;
  }
}

/**
 * Addresses from before communities, and the links in the bot's messages, carry no community: a raid finds its own.
 * Someone who is not in it goes there too when the raid is open: its address shows them the invitation.
 */
export function RaidLink() {
  const { raidId = "", tab } = useParams();

  useEffect(() => {
    void communityOfRaid(raidId).then((slug) => {
      go(
        slug === null
          ? "/communities"
          : communityPath(slug, raidPath(raidId, tab))
      );
    });
  }, [raidId, tab]);

  return null;
}
