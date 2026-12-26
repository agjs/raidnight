/*
 * The dev sign-in: the sample users the dev seed creates, and the session cookie that signs one of them in.
 */
import { assert } from "./assert";

export interface IDevUserRef {
  id: string;
  displayName: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseDevUserRef(value: unknown): IDevUserRef {
  if (!isRecord(value)) {
    throw new Error("dev user is not an object");
  }

  const { id, displayName } = value;

  if (typeof id !== "string" || typeof displayName !== "string") {
    throw new Error("dev user without id or displayName");
  }

  return { id, displayName };
}

/** The fetch the smoke run hands to the API client: the request carries the session cookie. */
export function withCookie(
  cookie: string
): (request: Request) => Promise<Response> {
  return (request) => {
    request.headers.set("cookie", cookie);

    return fetch(request, { signal: AbortSignal.timeout(10_000) });
  };
}

export async function fetchDevUsers(origin: string): Promise<IDevUserRef[]> {
  const res = await fetch(new URL("/api/dev/users", origin), {
    signal: AbortSignal.timeout(10_000)
  });
  const body: unknown = await res.json();

  if (!Array.isArray(body)) {
    throw new Error("dev users is not a list");
  }

  return body.map(parseDevUserRef);
}

export async function sessionCookie(
  origin: string,
  displayName: string
): Promise<string> {
  const users = await fetchDevUsers(origin);
  const user = users.find((u) => u.displayName === displayName);

  assert(
    user !== undefined,
    `no dev user ${displayName}; run bun run db:dev-seed`
  );

  const res = await fetch(new URL("/api/dev/sign-in", origin), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ userId: user.id }),
    signal: AbortSignal.timeout(10_000)
  });
  const setCookie = res.headers.get("set-cookie") ?? "";
  const token = res.ok ? /rp_session=([^;]+)/.exec(setCookie)?.[1] : undefined;

  assert(token !== undefined, `dev sign-in failed for ${displayName}`);

  return `rp_session=${token}`;
}
