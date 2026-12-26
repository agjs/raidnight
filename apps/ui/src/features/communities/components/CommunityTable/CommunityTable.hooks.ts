import type { KeyboardEvent } from "react";

import type {
  ICommunityRowView,
  ICommunityTableProps,
  ICommunityTableView
} from "@/features/communities/components/CommunityTable/CommunityTable.types";
import {
  aboutClassOf,
  isEnterKey
} from "@/features/communities/components/CommunityTable/CommunityTable.utils";

/** Rows get their open handlers here, so the table itself has no logic. */
export function useCommunityTable(
  props: ICommunityTableProps
): ICommunityTableView {
  const rows: ICommunityRowView[] = props.rows.map((row) => {
    const open = () => {
      props.onOpenRow(row.slug, row.isOwn);
    };

    const onKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
      if (isEnterKey(event.key)) {
        open();
      }
    };

    return {
      ...row,
      aboutClass: aboutClassOf(row.aboutMuted),
      onOpen: open,
      onKeyDown
    };
  });

  return { rows };
}
