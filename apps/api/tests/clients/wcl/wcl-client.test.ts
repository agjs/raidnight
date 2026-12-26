import { describe, expect, test } from "bun:test";
import { createWclClient } from "../../../src/clients/wcl/wcl-client";
import {
  bodyOf,
  callAt,
  fakeFetch,
  headerOf,
  integrationErrorOf,
  jsonResponse,
} from "../http-fakes";

const cfg = {
  clientId: "wcl-id",
  clientSecret: "wcl-secret",
  host: "https://forever.warcraftlogs.com/",
  serverSlug: null,
  serverRegion: null,
};

const tokenOk = (url: string) =>
  url.endsWith("/oauth/token")
    ? jsonResponse({ access_token: "wt", expires_in: 3600 })
    : null;

describe("Warcraft Logs client", () => {
  test("token uses basic auth on the host's /oauth/token; the query goes to /api/v2/client with the token", async () => {
    const fake = fakeFetch((url, init) => {
      const body = typeof init?.body === "string" ? init.body : "";

      return (
        tokenOk(url) ??
        (body.includes("reportData")
          ? jsonResponse({
              data: { reportData: { report: { code: "AbC123xyz456" } } },
            })
          : jsonResponse({}))
      );
    });
    const api = createWclClient(cfg, { fetch: fake.fetch });
    const report = await api.reportSummary("AbC123xyz456");
    const queryCall = callAt(fake.calls, 1);

    expect(callAt(fake.calls, 0).url).toBe(
      "https://forever.warcraftlogs.com/oauth/token"
    );
    expect(queryCall.url).toBe(
      "https://forever.warcraftlogs.com/api/v2/client"
    );
    expect(headerOf(queryCall, "authorization")).toBe("Bearer wt");
    const sent: unknown = JSON.parse(bodyOf(queryCall));

    expect(sent).toEqual(
      expect.objectContaining({ variables: { code: "AbC123xyz456" } })
    );
    expect(report).toEqual({ code: "AbC123xyz456" });
  });

  test("a new key refused with 401 is an auth error and does not carry the secret", async () => {
    const fake = fakeFetch(() => jsonResponse({ error: "unauthorized" }, 401));
    const err = await integrationErrorOf(
      createWclClient(cfg, { fetch: fake.fetch }).reportSummary("x")
    );

    expect(err.kind).toBe("auth");
    expect(err.message).not.toContain("wcl-secret");
  });

  test("GraphQL errors are mapped by their message: points spent is rate limited, unknown report is not found", async () => {
    const points = fakeFetch(
      (url) =>
        tokenOk(url) ??
        jsonResponse({
          errors: [{ message: "You have exceeded your rate limit" }],
        })
    );
    const limited = await integrationErrorOf(
      createWclClient(cfg, { fetch: points.fetch }).reportSummary("x")
    );

    expect(limited.kind).toBe("rate_limited");
    expect(limited.retryAfterMs).toBeGreaterThan(0);
    const missing = fakeFetch(
      (url) =>
        tokenOk(url) ??
        jsonResponse({ errors: [{ message: "Report not found" }] })
    );
    const notFound = await integrationErrorOf(
      createWclClient(cfg, { fetch: missing.fetch }).reportSummary("x")
    );

    expect(notFound.kind).toBe("not_found");
  });

  test("a response with no data is a bad response", async () => {
    const fake = fakeFetch((url) => tokenOk(url) ?? jsonResponse({}));
    const err = await integrationErrorOf(
      createWclClient(cfg, { fetch: fake.fetch }).reportSummary("x")
    );

    expect(err.kind).toBe("bad_response");
  });
});
