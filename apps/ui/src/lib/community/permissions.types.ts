/**
 * What the signed-in player may do, decided once from their community role. The server enforces the same
 * rules: settings and role changes are admin-only; helpers mark attendance but do not plan; leaders plan and pin.
 */
export interface IPermissions {
  /** The Lead screen at all. */
  lead: boolean;
  /** Start time, priorities and line-up decisions. */
  plan: boolean;
  /** Mark attendance, and see the player list. */
  attendance: boolean;
  /** Pin a player in or out for planning. */
  pin: boolean;
  /** Change a player's community role. */
  changeRoles: boolean;
  /** The settings screen and saving it. */
  settings: boolean;
}

/** Kept under the name the screens already import. */
export type Permissions = IPermissions;
