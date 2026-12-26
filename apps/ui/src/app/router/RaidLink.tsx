import { useEffect } from "react";
import { useParams } from "react-router-dom";

import { unwrap } from "@/lib/api/client";
import { communityPath, go } from "@/lib/community/community";
import { apiClient } from "@/lib/http/apiClient";

import { raidPath } from "@/app/router/routes.utils";

/** Addresses from before communities, and the links in the bot's messages, carry no community: a raid finds its own. */
export function RaidLink() {
  const { raidId = "", tab } = useParams();

  useEffect(() => {
    void unwrap(
      apiClient.GET("/api/raids/{id}/where", {
        params: { path: { id: raidId } }
      })
    ).then(
      ({ slug }) => {
        go(communityPath(slug, raidPath(raidId, tab)));
      },
      () => {
        go("/communities");
      }
    );
  }, [raidId, tab]);

  return null;
}
