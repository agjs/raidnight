import { afterEach, beforeEach, describe, expect, test } from "bun:test";

import { ApiError } from "@/lib/api/ApiError";
import { createApiClient } from "@/lib/api/client";

interface ISeen {
  url: string;
  headers: Headers;
}

const realWindow = globalThis.window;

function setPath(pathname: string) {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { location: { pathname } }
  });
}

function fakeFetch(respond: (seen: ISeen) => Response) {
  const calls: ISeen[] = [];

  const impl = (input: RequestInfo | URL, init?: RequestInit) => {
    const request =
      input instanceof Request ? input : new Request(String(input), init);
    const seen = { url: request.url, headers: request.headers };

    calls.push(seen);

    return Promise.resolve(respond(seen));
  };

  return { impl: impl as typeof fetch, calls };
}

beforeEach(() => {
  setPath("/");
});

afterEach(() => {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: realWindow
  });
});

describe("createApiClient", () => {
  test("sends the community named by the open page in x-community", async () => {
    setPath("/c/raid-crew/calendar");
    const { impl, calls } = fakeFetch(() => Response.json({ user: null }));
    const client = createApiClient("http://api.test", impl);

    await client.GET("/api/session");

    expect(calls[0]!.headers.get("x-community")).toBe("raid-crew");
    expect(calls[0]!.url).toBe("http://api.test/api/session");
  });

  test("sends no x-community outside a community", async () => {
    const { impl, calls } = fakeFetch(() => Response.json({ user: null }));
    const client = createApiClient("http://api.test", impl);

    await client.GET("/api/session");

    expect(calls[0]!.headers.get("x-community")).toBeNull();
  });

  test("throws an ApiError with the server's error text on a non-2xx answer", async () => {
    const { impl } = fakeFetch(() =>
      Response.json({ error: "Only leaders can do that" }, { status: 403 })
    );
    const client = createApiClient("http://api.test", impl);

    const failure = await client.GET("/api/session").then(
      () => null,
      (e: unknown) => e
    );

    expect(failure).toBeInstanceOf(ApiError);
    expect((failure as ApiError).status).toBe(403);
    expect((failure as ApiError).message).toBe("Only leaders can do that");
  });

  test("falls back to 'Request failed' when the error body has no error text", async () => {
    const { impl } = fakeFetch(
      () => new Response("<html>gateway</html>", { status: 502 })
    );
    const client = createApiClient("http://api.test", impl);

    const failure = await client.GET("/api/session").then(
      () => null,
      (e: unknown) => e
    );

    expect((failure as ApiError).status).toBe(502);
    expect((failure as ApiError).message).toBe("Request failed");
  });

  test("returns the data of a 2xx answer", async () => {
    const { impl } = fakeFetch(() => Response.json({ user: null }));
    const client = createApiClient("http://api.test", impl);

    const { data } = await client.GET("/api/session");

    expect(data).toEqual({ user: null });
  });
});
