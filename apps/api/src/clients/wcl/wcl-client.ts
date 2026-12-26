import {
  callWithTokenRetry,
  createTokenSource,
  requestClientToken,
  type ICachedToken,
} from "../http/client-token";
import { requestJson } from "../http/http-client";
import { type FetchLike } from "../http/http-client.types";
import { fieldOf, isObjectRecord } from "../http/values.utils";
import { IntegrationError } from "../http/integration-errors";
import {
  REPORT_QUERY,
  RANKINGS_QUERY,
  RECENT_QUERY,
} from "./wcl-client.constants";
import { type IWclApi } from "./wcl-client.types";
import { type IWclConfig } from "../../config/integrations.types";
import { nowMs } from "../../lib/time/now";

const defaultFetch: FetchLike = (input, init) =>
  fetch(input, { signal: AbortSignal.timeout(15_000), ...init });

const RATE_LIMIT_WAIT_MS = 60 * 60_000;

interface IGraphqlBody {
  data?: Record<string, unknown>;
  errors?: unknown;
}

function messageOf(value: unknown): string | null {
  const message = fieldOf(value, "message");

  return typeof message === "string" ? message : null;
}

function isGraphqlBody(body: unknown): body is IGraphqlBody {
  return typeof body === "object" && body !== null;
}

/** GraphQL errors arrive with HTTP 200; the first one carries the message. */
function firstErrorMessage(errors: unknown): string {
  if (!Array.isArray(errors)) {
    return "unknown error";
  }

  const first: unknown = errors.at(0);

  return messageOf(first) ?? "unknown error";
}

/** Maps the errors we can name; anything else is a bad response. */
function graphqlError(errors: unknown): IntegrationError {
  const message = firstErrorMessage(errors);

  if (/rate limit|points/i.test(message)) {
    return new IntegrationError(
      "rate_limited",
      `Warcraft Logs: ${message}`,
      RATE_LIMIT_WAIT_MS
    );
  }

  if (/not found|unknown|no report/i.test(message)) {
    return new IntegrationError("not_found", `Warcraft Logs: ${message}`);
  }

  return new IntegrationError("bad_response", `Warcraft Logs: ${message}`);
}

/** The `data` object of a GraphQL response; throws the mapped error when the response carries errors. */
function dataOf(body: unknown): Record<string, unknown> {
  if (!isGraphqlBody(body)) {
    throw new IntegrationError(
      "bad_response",
      "Warcraft Logs: no data in response"
    );
  }

  if (body.errors !== undefined && body.errors !== null) {
    throw graphqlError(body.errors);
  }

  if (!isObjectRecord(body.data)) {
    throw new IntegrationError(
      "bad_response",
      "Warcraft Logs: no data in response"
    );
  }

  return body.data;
}

export function createWclClient(
  cfg: IWclConfig,
  opts: { fetch?: FetchLike; now?: () => number } = {}
): IWclApi & { token: () => Promise<string> } {
  const fetchFn = opts.fetch ?? defaultFetch;
  const now = opts.now ?? nowMs;
  const host = cfg.host.replace(/\/+$/, "");
  const tokens = createTokenSource(
    (): Promise<ICachedToken> =>
      // A new key answers 401 until "Use New Limits" is clicked on the profile page; that shows up as "auth".
      requestClientToken({
        fetchFn,
        url: new URL("/oauth/token", host).href,
        credentials: cfg,
        what: "Warcraft Logs token",
        now,
      }),
    now
  );

  async function query(
    graphql: string,
    variables: Record<string, unknown>
  ): Promise<Record<string, unknown>> {
    const body = await callWithTokenRetry(tokens, (token) =>
      requestJson(
        fetchFn,
        `${host}/api/v2/client`,
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${token}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({ query: graphql, variables }),
        },
        "Warcraft Logs query"
      )
    );

    return dataOf(body);
  }

  return {
    token: () => tokens.token(),
    async reportSummary(code) {
      const data = await query(REPORT_QUERY, { code });

      return fieldOf(fieldOf(data, "reportData"), "report") ?? null;
    },
    async reportRankings(code) {
      const data = await query(RANKINGS_QUERY, { code });
      const report = fieldOf(fieldOf(data, "reportData"), "report");

      return fieldOf(report, "rankings") ?? null;
    },
    async recentReports(name, serverSlug, serverRegion) {
      const data = await query(RECENT_QUERY, {
        name,
        slug: serverSlug,
        region: serverRegion,
      });

      return fieldOf(fieldOf(data, "characterData"), "character") ?? null;
    },
  };
}
