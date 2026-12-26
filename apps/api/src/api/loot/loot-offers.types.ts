import type * as schema from "../../clients/postgres/schema";

export type ISpotOffer = typeof schema.spotOffers.$inferSelect;
