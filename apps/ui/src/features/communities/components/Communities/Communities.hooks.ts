import { useState } from "react";
import type { ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";

import { communityPath } from "@/lib/community/community";
import { useSession } from "@/lib/session/Session.queries";

import {
  useCommunities,
  useMyCommunities
} from "@/features/communities/Communities.queries";
import type { ICommunitiesPageView } from "@/features/communities/components/Communities/Communities.types";
import {
  buildRows,
  filterRows,
  listViewOf
} from "@/features/communities/components/Communities/Communities.utils";

/** The list of communities: yours and the ones you can ask to join, with a search. Null while loading. */
export function useCommunitiesPage(): ICommunitiesPageView | null {
  const { data: session } = useSession();
  const { data: mine } = useMyCommunities();
  const { data: listed } = useCommunities();
  const [starting, setStarting] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  if (!session || !listed || !mine) {
    return null;
  }

  const rows = buildRows(mine, listed);
  const shownRows = filterRows(rows, query);

  const onOpenRow = (slug: string, isOwn: boolean) => {
    // your own community opens its own pages; anyone else's opens its page in the list
    if (isOwn) {
      window.location.assign(communityPath(slug));

      return;
    }

    void navigate(`/communities/${encodeURIComponent(slug)}`);
  };

  const onQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  return {
    isPlatformOwner: session.platformOwner,
    totalCount: rows.length,
    query,
    onQueryChange,
    starting,
    onStart: () => {
      setStarting(true);
    },
    onCloseStart: () => {
      setStarting(false);
    },
    onOpenRow,
    list: listViewOf(rows, shownRows)
  };
}
