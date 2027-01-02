import { classOf } from "@/lib/game/Game.utils";

import type {
  IJoinRequest,
  IJoinRequestsBody
} from "@/features/lead/Lead.types";

export function toJoinRequests(rows: IJoinRequestsBody): IJoinRequest[] {
  return rows.map((r) => ({
    ...r,
    characters: r.characters.map((c) => ({
      id: c.id,
      firstName: c.firstName,
      cls: classOf(c.cls),
      spec: c.spec
    }))
  }));
}
