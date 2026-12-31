import { type db } from "../../clients/postgres/connection";

/** The leader who removes a player or adds them back. */
export interface IRemovalActor {
  id: string;
  displayName: string;
}

/** What a removal or an add-back needs to know about the raid when it writes its record and its notice. */
export interface IRaidWords {
  name: string;
  when: string;
}

export interface IRemoveResult {
  ok: true;
  // players offered the open place; 0 when nobody was asked (an unsettled line-up plans itself again)
  offered: number;
}

export interface IAddBackResult {
  ok: true;
  // soft reserves and holds that came back
  restored: number;
}

export type ITransaction = Parameters<
  Parameters<ReturnType<typeof db>["transaction"]>[0]
>[0];
