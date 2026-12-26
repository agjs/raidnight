import type * as schema from "../../clients/postgres/schema";

export type IBossRequest = typeof schema.bossRequests.$inferSelect;
