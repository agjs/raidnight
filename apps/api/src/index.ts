import { existsSync } from "node:fs";
import { resolve, sep } from "node:path";
import { startBot } from "./bot/core/start";
import { app } from "./config/app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { hasText } from "./clients/http/values.utils";
import { getErrorMessage } from "./lib/errors";
import { ensureIntegrationSweeps } from "./queues/integration-sweeps";
import { startRunner } from "./queues/runner";
import { ensureWeeklyChecks } from "./queues/weekly";

const WEB_DIST = resolve(import.meta.dir, "../../ui/dist");
const API_PREFIX = "/api";

function jsonNotFound(): Response {
  return new Response(JSON.stringify({ error: "not found" }), {
    status: 404,
    headers: { "content-type": "application/json" },
  });
}

function isWebFilePath(file: string): boolean {
  return file.startsWith(WEB_DIST + sep) && !file.endsWith(sep);
}

function isServableFile(file: string): boolean {
  return isWebFilePath(file) && existsSync(file);
}

/** A file from the built web app; anything else that is not /api gets index.html, for client routing. */
function webResponse(request: Request): Response {
  const { pathname } = new URL(request.url);

  if (pathname.startsWith(API_PREFIX)) {
    return jsonNotFound();
  }

  const file = resolve(WEB_DIST, decodeURIComponent(pathname.slice(1)));

  return new Response(
    Bun.file(isServableFile(file) ? file : resolve(WEB_DIST, "index.html"))
  );
}

function serveWebApp(): void {
  if (!existsSync(WEB_DIST)) {
    return;
  }

  app.get("/*", ({ request }) => webResponse(request));
}

function startScheduledJobs(): void {
  startRunner();
  ensureWeeklyChecks().catch((err: unknown) => {
    logger.error("weekly checks failed", {
      event: "weekly_checks.failed",
      error: getErrorMessage(err),
    });
  });
  ensureIntegrationSweeps().catch((err: unknown) => {
    logger.error("integration sweeps failed", {
      event: "integration_sweeps.failed",
      error: getErrorMessage(err),
    });
  });
}

function startJobsIfEnabled(): void {
  if (env.JOBS_ENABLED) {
    startScheduledJobs();

    return;
  }

  logger.info("scheduled jobs off in this process: JOBS_ENABLED=0", {
    event: "jobs.disabled",
  });
}

/** One container alone owns the Discord bot, so the bot starts only where it is enabled and has a token. */
function startBotIfConfigured(): void {
  if (!env.BOT_ENABLED) {
    logger.info("Discord bot off in this process: BOT_ENABLED=0", {
      event: "bot.disabled",
    });

    return;
  }

  if (hasText(env.DISCORD_BOT_TOKEN)) {
    startBot();

    return;
  }

  logger.info("Discord bot off: DISCORD_BOT_TOKEN is not set", {
    event: "bot.token_missing",
  });
}

serveWebApp();

app.listen(env.PORT);

logger.info(
  `raid planner API on http://localhost:${env.PORT} (API reference at /swagger)`,
  { event: "server.started", port: env.PORT }
);

startJobsIfEnabled();
startBotIfConfigured();
