/**
 * Every event name the server logs. Adding one here is the only way to emit it:
 * `logger.*` takes its `event` field from this list. Keep it sorted so rebases stay clean.
 */
export const LOG_EVENTS = [
  "bot.disabled",
  "bot.token_missing",
  "db.game_data.seeded",
  "db.migrations.applied",
  "dev_seed.done",
  "dev_seed.progress",
  "discord.gateway.notice",
  "discord.laid_out_refused",
  "gear.recheck_failed",
  "gear_scores.recompute_failed",
  "gear_scores.unknown_items",
  "integration_sweeps.failed",
  "jobs.disabled",
  "seed.game_data.done",
  "seed.game_data.progress",
  "server.started",
  "weekly_checks.failed",
  "lead.roster_refresh_failed",
  "loot.seen_in_raid",
  "bot.inbound.failed",
  "bot.error_reply.failed",
  "bot.outbox.failed",
  "bot.reading.failed",
  "bot.reader.configured",
  "job_runner.failed",
  "audit_log_write_failed",
  "auth.home_server.join_failed",
  "auth.home_server.requeued",
  "bot.delivery.failed",
  "channels.create_failed",
  "channels.failed",
  "channels.grant_failed",
  "channels.post_failed",
  "channels.revoke_failed",
  "channels.synced",
  "channels.welcome_failed",
] as const;

export type ILogEvent = (typeof LOG_EVENTS)[number];
