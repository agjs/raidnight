import { Elysia } from "elysia";
import { env, isProduction } from "../config/env";
import { ApiErrors } from "../lib/errors";
import { nowMs } from "../lib/time/now";
import {
  MINUTE,
  READ_METHODS,
  SENSITIVE,
  SWEEP_INTERVAL_MS,
} from "./rate-limit.constants";
import { type IRule } from "./rate-limit.types";

export const RULES = {
  all: { name: "all", limit: 600, windowMs: MINUTE },
  write: { name: "write", limit: 120, windowMs: MINUTE },
  sensitive: { name: "sensitive", limit: 20, windowMs: 10 * MINUTE },
} satisfies Record<string, IRule>;

interface ICounter {
  count: number;
  resetAt: number;
}

export type ILimitResult = { ok: true } | { ok: false; retryAfter: number };

function pruneExpired(counters: Map<string, ICounter>, at: number): void {
  for (const [key, counter] of counters) {
    if (counter.resetAt <= at) {
      counters.delete(key);
    }
  }
}

function refusalFor(counter: ICounter, at: number): ILimitResult {
  return {
    ok: false,
    retryAfter: Math.ceil((counter.resetAt - at) / 1000),
  };
}

/** A fixed window per key and rule; the returned function counts one request and says whether it may pass. */
export function createLimiter(now: () => number = nowMs) {
  const counters = new Map<string, ICounter>();
  let lastSweep = now();

  function sweepIfDue(at: number): void {
    if (at - lastSweep <= SWEEP_INTERVAL_MS) {
      return;
    }

    pruneExpired(counters, at);
    lastSweep = at;
  }

  function countHit(counterKey: string, rule: IRule, at: number): ILimitResult {
    const current = counters.get(counterKey);

    if (current === undefined || current.resetAt <= at) {
      counters.set(counterKey, { count: 1, resetAt: at + rule.windowMs });

      return { ok: true };
    }

    current.count += 1;

    return current.count > rule.limit ? refusalFor(current, at) : { ok: true };
  }

  return function hit(key: string, rule: IRule): ILimitResult {
    const at = now();

    sweepIfDue(at);

    return countHit(`${rule.name}:${key}`, rule, at);
  };
}

/** The caller's address as the edge reports it. The app sits behind Cloudflare and the cluster's proxy. */
export function clientKey(request: Request): string {
  const headers = request.headers;
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();

  return headers.get("cf-connecting-ip") ?? forwarded ?? "local";
}

function isReadMethod(method: string): boolean {
  return READ_METHODS.includes(method);
}

function isSensitivePath(method: string, path: string): boolean {
  const onSensitiveRoute = SENSITIVE.some((pattern) => pattern.test(path));

  return (
    onSensitiveRoute && (!isReadMethod(method) || path.startsWith("/api/auth/"))
  );
}

export function rulesFor(method: string, path: string): IRule[] {
  const rules: IRule[] = [RULES.all];

  if (!isReadMethod(method)) {
    rules.push(RULES.write);
  }

  if (isSensitivePath(method, path)) {
    rules.push(RULES.sensitive);
  }

  return rules;
}

const limiter = createLimiter();

function isExempt(path: string, key: string): boolean {
  // a developer's own machine has no proxy in front and shares one address: no limit there
  const isLocalDevelopment = key === "local" && !isProduction;

  return (
    env.NODE_ENV === "test" ||
    !path.startsWith("/api/") ||
    path === "/api/health" ||
    isLocalDevelopment
  );
}

export const rateLimitPlugin = new Elysia({ name: "rate-limit" }).onRequest(
  ({ request, set }) => {
    const url = new URL(request.url);
    const key = clientKey(request);

    if (isExempt(url.pathname, key)) {
      return;
    }

    for (const rule of rulesFor(request.method, url.pathname)) {
      const result = limiter(key, rule);

      if (!result.ok) {
        set.headers["retry-after"] = String(result.retryAfter);

        throw ApiErrors.tooManyRequests(
          "too many requests; try again in a moment"
        );
      }
    }
  }
);
