/* Query keys for the cache: constants, so reads and invalidations name the same key. */

export const SHARED_KEYS = {
  session: () => ["session"] as const,
  character: () => ["character"] as const,
  specs: () => ["specs"] as const,
  calendar: () => ["calendar"] as const,
  raidList: () => ["raid-list"] as const,
  raid: (raidId: string) => ["raid", raidId] as const,
  requests: (raidId: string) => ["requests", raidId] as const,
  reserves: (raidId: string) => ["reserves", raidId] as const,
  priorities: (raidId: string) => ["priorities", raidId] as const,
  devUsers: () => ["dev-users"] as const,
  authMethods: () => ["auth-methods"] as const,
  attendance: (raidId: string) => ["attendance", raidId] as const,
  members: () => ["members"] as const,
  nextNight: (raidId: string) => ["next-night", raidId] as const,
  call: (raidId: string) => ["call", raidId] as const,
  startOptions: (
    raidKey: string | null,
    hours: number | null,
    except: number | null
  ) => ["start-options", raidKey, hours, except] as const,
  catalogRaids: () => ["catalog-raids"] as const,
  gearSteps: () => ["gear-steps"] as const,
  battlenetCharacters: () => ["battlenet-characters"] as const,
  supplies: () => ["supplies"] as const,
  crafts: (words: string) => ["crafts", words] as const,
  invite: () => ["invite"] as const,
  players: () => ["players"] as const,
  myProfile: () => ["my-profile"] as const,
  myCharacters: () => ["my-characters"] as const
};
