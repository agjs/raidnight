import type { communityById, membershipOf } from "../communities";

export type IMembership = NonNullable<Awaited<ReturnType<typeof membershipOf>>>;

export type ICommunity = Awaited<ReturnType<typeof communityById>>;
