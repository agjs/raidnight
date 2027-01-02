/**
 * Canonical action names, `<area>.<past-tense-verb>`. Analytics and the admin view rely on this vocabulary;
 * add a constant here before recording a new event.
 */
export const AUDIT_ACTIONS = {
  BATTLENET_ACCOUNT_LINKED: "battlenet.account_linked",
  COMMUNITY_UPDATED: "community.updated",
  COMMUNITY_CLOSED: "community.closed",
  COMMUNITY_CREATED: "community.created",
  MEMBERSHIP_JOINED: "membership.joined",
  MEMBERSHIP_LEFT: "membership.left",
  MEMBERSHIP_DEFAULT_PRESET_SET: "membership.default_preset_set",
  LEAD_RAID_CANCELLED: "lead.raid_cancelled",
  RAID_CANCELLED: "raid.cancelled",
  RAID_CONTINUED: "raid.continued",
  RAID_SPLIT: "raid.split",
  RAID_TEAMS_JOINED: "raid.teams_joined",
  RAID_PLAYER_TEAM_CHANGED: "raid.player_team_changed",
  RAID_LOG_LINKED: "raid.log_linked",
  RAID_PLAYERS_CALLED: "raid.players_called",
  RAID_PLAYER_REMOVED: "raid.player_removed",
  RAID_PLAYER_ADDED_BACK: "raid.player_added_back",
  RAID_PLAYER_LET_IN: "raid.player_let_in",
  RAID_PLAYER_SIGNED_UP: "raid.player_signed_up",
  RAID_PLAYER_TENTATIVE: "raid.player_tentative",
  RAID_PLAYER_STANDBY: "raid.player_standby",
  RAID_GEAR_BAR_SET: "raid.gear_bar_set",
  LOOT_REPLACEMENT_OFFERED: "loot.replacement_offered",
  SALE_MARKED_SOLD: "sale.marked_sold",
  AVAILABILITY_OVERRIDE_DELETED: "availability.override_deleted",
} as const;
