// How often the bot brings the Discord channels in line with the communities.
export const CHANNELS_EVERY_MS = 60_000;

// The most role changes in one run, so a large community does not run into Discord's rate limit.
export const MAX_ROLE_CHANGES = 30;

// A member who joined longer ago than this is let in without a welcome line: they are not new.
export const WELCOME_WITHIN_MS = 24 * 3600_000;

// Discord's limits on names.
export const MAX_ROLE_NAME = 100;

// The most raids posted in one run.
export const MAX_RAID_POSTS = 10;
