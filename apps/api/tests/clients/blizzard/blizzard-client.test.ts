import { describe, expect, test } from "bun:test";
import { createBlizzardClient } from "../../../src/clients/blizzard/blizzard-client";
import {
  IntegrationError,
  type IntegrationErrorKind,
} from "../../../src/clients/http/integration-errors";
import { must } from "../../helpers/must";
import {
  bodyOf,
  callAt,
  fakeFetch,
  headerOf,
  integrationErrorOf,
  jsonResponse,
} from "../http-fakes";

const cfg = { clientId: "id-123", clientSecret: "secret-456" };

const isTokenCall = (url: string) => url.includes("oauth");

describe("Blizzard client", () => {
  test("gets a client-credentials token with basic auth, then calls the character endpoint with it", async () => {
    const fake = fakeFetch((url) =>
      url.startsWith("https://oauth.battle.net/token")
        ? jsonResponse({ access_token: "tok", expires_in: 3600 })
        : jsonResponse({ equipped_items: [] })
    );
    const api = createBlizzardClient(cfg, { fetch: fake.fetch });

    await api.equipment("eu", "Vexa", "Nightfall");
    const tokenCall = callAt(fake.calls, 0);
    const equipmentCall = callAt(fake.calls, 1);

    expect(tokenCall.url).toBe("https://oauth.battle.net/token");
    expect(
      must(
        headerOf(tokenCall, "authorization"),
        "the token call's authorization"
      )
    ).toMatch(/^Basic /);
    expect(bodyOf(tokenCall)).toBe("grant_type=client_credentials");
    expect(equipmentCall.url).toBe(
      "https://eu.api.blizzard.com/profile/wow/character/vexa-nightfall/equipment?namespace=profile-forever-eu&locale=en_US"
    );
    expect(headerOf(equipmentCall, "authorization")).toBe("Bearer tok");
  });

  test("finished quests are read from the character's own page", async () => {
    const fake = fakeFetch((url) =>
      isTokenCall(url)
        ? jsonResponse({ access_token: "tok", expires_in: 3600 })
        : jsonResponse({ quests: [] })
    );

    await createBlizzardClient(cfg, { fetch: fake.fetch }).completedQuests(
      "eu",
      "Vexa",
      "Nightfall"
    );
    expect(callAt(fake.calls, 1).url).toBe(
      "https://eu.api.blizzard.com/profile/wow/character/vexa-nightfall/quests/completed?namespace=profile-forever-eu&locale=en_US"
    );
  });

  test("the token is cached until it nearly expires", async () => {
    let clock = 0;
    const fake = fakeFetch((url) =>
      isTokenCall(url)
        ? jsonResponse({ access_token: "tok", expires_in: 3600 })
        : jsonResponse({})
    );
    const api = createBlizzardClient(cfg, {
      fetch: fake.fetch,
      now: () => clock,
    });

    await api.equipment("us", "A", "B");
    await api.professions("us", "A", "B");
    expect(fake.calls.filter((call) => isTokenCall(call.url)).length).toBe(1);
    clock = 3600 * 1000; // past expiry less the one-minute margin
    await api.equipment("us", "A", "B");
    expect(fake.calls.filter((call) => isTokenCall(call.url)).length).toBe(2);
  });

  test("an expired token (401) is replaced once and the call retried", async () => {
    let tokens = 0;
    let apiCalls = 0;
    const fake = fakeFetch((url) => {
      if (isTokenCall(url)) {
        tokens += 1;

        return jsonResponse({ access_token: `tok${tokens}`, expires_in: 3600 });
      }

      // the first call with the old token is refused; the retry with the new token succeeds
      apiCalls += 1;

      return apiCalls === 1
        ? jsonResponse({ code: 401 }, 401)
        : jsonResponse({ equipped_items: [] });
    });
    const api = createBlizzardClient(cfg, { fetch: fake.fetch });

    await expect(api.equipment("eu", "A", "B")).resolves.toEqual({
      equipped_items: [],
    });
    expect(tokens).toBe(2);
    expect(apiCalls).toBe(2);
  });

  test("status codes map to kinds; a 404 means the character is not there", async () => {
    const cases: [number, IntegrationErrorKind, Record<string, string>?][] = [
      [404, "not_found"],
      [429, "rate_limited", { "retry-after": "120" }],
      [503, "unavailable"],
    ];

    for (const [status, kind, headers] of cases) {
      const fake = fakeFetch((url) =>
        isTokenCall(url)
          ? jsonResponse({ access_token: "t", expires_in: 3600 })
          : jsonResponse({}, status, headers)
      );
      const api = createBlizzardClient(cfg, { fetch: fake.fetch });
      const err = await integrationErrorOf(api.equipment("eu", "A", "B"));

      expect(err).toBeInstanceOf(IntegrationError);
      expect(err.kind).toBe(kind);

      if (status === 429) {
        expect(err.retryAfterMs).toBe(120_000);
      }
    }
  });

  test("a refused client secret is an auth error, and the message carries no secret", async () => {
    const fake = fakeFetch(() =>
      jsonResponse({ error: "invalid_client" }, 401)
    );
    const api = createBlizzardClient(cfg, { fetch: fake.fetch });
    const err = await integrationErrorOf(api.equipment("eu", "A", "B"));

    expect(err.kind).toBe("auth");
    expect(err.message).not.toContain("secret-456");
  });

  test("a network failure is unavailable; a non-JSON body is a bad response", async () => {
    const down = createBlizzardClient(cfg, {
      fetch: () => Promise.reject(new Error("offline")),
    });

    const unreachable = await integrationErrorOf(down.token());

    expect(unreachable.kind).toBe("unavailable");
    const fake = fakeFetch((url) =>
      isTokenCall(url)
        ? jsonResponse({ access_token: "t", expires_in: 3600 })
        : new Response("<html>", { status: 200 })
    );
    const api = createBlizzardClient(cfg, { fetch: fake.fetch });

    const notJson = await integrationErrorOf(api.equipment("eu", "A", "B"));

    expect(notJson.kind).toBe("bad_response");
  });
});
