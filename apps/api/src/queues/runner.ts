import { and, asc, eq, lte } from "drizzle-orm";
import { db } from "../clients/postgres/connection";
import * as schema from "../clients/postgres/schema";
import { logger } from "../config/logger";
import { requireFirst } from "../lib/collections/require";
import { nowMs } from "../lib/time/now";
import { handlers } from "./handlers";
import { integrationHandlers } from "./integration-sweeps";
import { claimNextJob, type IClaimedJob } from "../clients/postgres/claims";

const MAX_RETRY_DELAY_MS = 60_000;

// A job whose kind has no handler: a bug in the enqueuing code, failed so it shows.
export class UnknownJobError extends Error {}

// The text stored for a failed job: the error's message, or the text itself when a string was thrown.
function failureText(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return typeof error === "string" ? error : "unknown error";
}

// Puts a job on the queue, to run at runAt (now by default). Returns its id.
export async function enqueue(
  kind: string,
  payload: Record<string, unknown>,
  runAt: Date = new Date(nowMs())
) {
  const row = requireFirst(
    await db()
      .insert(schema.jobs)
      .values({ kind, payload, runAt })
      .returning({ id: schema.jobs.id }),
    "row"
  );

  return row.id;
}

// Runs the next due job. Returns false when no job was due.
export async function runOnce(): Promise<boolean> {
  const job = await claimNextJob();

  if (job === null) {
    return false;
  }

  try {
    await runJob(job);
    await markDone(job.id);
  } catch (error) {
    await markFailedAttempt(job, failureText(error));
  }

  return true;
}

// The handler for a job's kind; a kind with no handler fails the job, so it is seen.
async function runJob(job: IClaimedJob): Promise<void> {
  const handler = handlers[job.kind] ?? integrationHandlers[job.kind];

  if (handler === undefined) {
    throw new UnknownJobError(`no handler for ${job.kind}`);
  }

  await handler(job.payload);
}

async function markDone(jobId: string): Promise<void> {
  await db()
    .update(schema.jobs)
    .set({ status: "done", finishedAt: new Date(nowMs()), lastError: null })
    .where(eq(schema.jobs.id, jobId));
}

// A failed job is queued again after a growing delay, until its attempts run out.
async function markFailedAttempt(
  job: IClaimedJob,
  message: string
): Promise<void> {
  const giveUp = job.attempts >= job.maxAttempts;
  const delayMs = Math.min(MAX_RETRY_DELAY_MS, 1000 * 2 ** job.attempts);

  await db()
    .update(schema.jobs)
    .set({
      status: giveUp ? "failed" : "queued",
      runAt: new Date(nowMs() + delayMs),
      lastError: message,
      finishedAt: giveUp ? new Date(nowMs()) : null,
    })
    .where(eq(schema.jobs.id, job.id));
}

// Runs every due job, then waits. Returns a stop function.
export function startRunner(intervalMs = 2000): () => void {
  let stopped = false;

  const loop = async () => {
    while (!stopped) {
      await drainJobs(() => stopped);

      await new Promise<void>((resolve) => {
        setTimeout(resolve, intervalMs);
      });
    }
  };

  void loop();

  return () => {
    stopped = true;
  };
}

// Runs jobs until none is due or the runner is stopped; a failure is logged and the loop carries on.
async function drainJobs(isStopped: () => boolean): Promise<void> {
  try {
    while (!isStopped() && (await runOnce())) {
      // keep going while jobs are due
    }
  } catch (error) {
    logger.error("Job runner failed", {
      event: "job_runner.failed",
      error: failureText(error),
    });
  }
}

export async function pendingJobs() {
  return db()
    .select()
    .from(schema.jobs)
    .where(
      and(
        eq(schema.jobs.status, "queued"),
        lte(schema.jobs.runAt, new Date(nowMs()))
      )
    )
    .orderBy(asc(schema.jobs.runAt));
}
