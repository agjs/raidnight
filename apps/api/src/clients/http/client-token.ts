import { requestJson } from "./http-client";
import { type FetchLike } from "./http-client.types";
import { hasErrorKind, IntegrationError } from "./integration-errors";

export interface IClientCredentials {
  clientId: string;
  clientSecret: string;
}

export interface ICachedToken {
  value: string;
  expiresAt: number;
}

export interface ITokenSource {
  token: () => Promise<string>;
  forget: () => void;
}

interface ITokenBody {
  access_token: string;
  expires_in: number;
}

/** Tokens are refreshed this long before the provider says they expire. */
export const TOKEN_EXPIRY_MARGIN_MS = 60_000;

const CLIENT_CREDENTIALS_FORM = "grant_type=client_credentials";

export function basicAuthorization(credentials: IClientCredentials): string {
  const pair = `${credentials.clientId}:${credentials.clientSecret}`;

  return `Basic ${Buffer.from(pair).toString("base64")}`;
}

function isTokenBody(body: unknown): body is ITokenBody {
  return (
    typeof body === "object" &&
    body !== null &&
    "access_token" in body &&
    typeof body.access_token === "string" &&
    "expires_in" in body &&
    typeof body.expires_in === "number"
  );
}

/** Asks an OAuth token endpoint for a client-credentials token and turns it into a cache entry. */
export async function requestClientToken(options: {
  fetchFn: FetchLike;
  url: string;
  credentials: IClientCredentials;
  what: string;
  now: () => number;
}): Promise<ICachedToken> {
  const body = await requestJson(
    options.fetchFn,
    options.url,
    {
      method: "POST",
      headers: {
        authorization: basicAuthorization(options.credentials),
        "content-type": "application/x-www-form-urlencoded",
      },
      body: CLIENT_CREDENTIALS_FORM,
    },
    options.what
  );

  if (!isTokenBody(body)) {
    throw new IntegrationError(
      "bad_response",
      `${options.what}: unexpected body`
    );
  }

  return {
    value: body.access_token,
    expiresAt: options.now() + body.expires_in * 1000 - TOKEN_EXPIRY_MARGIN_MS,
  };
}

/** Keeps one token until it nears expiry; `forget` drops it so the next call fetches a new one. */
export function createTokenSource(
  requestToken: () => Promise<ICachedToken>,
  now: () => number
): ITokenSource {
  let cached: ICachedToken | null = null;

  return {
    async token() {
      if (cached && cached.expiresAt > now()) {
        return cached.value;
      }

      const fresh = await requestToken();

      cached = fresh;

      return fresh.value;
    },
    forget() {
      cached = null;
    },
  };
}

/**
 * Runs a call with the cached token. When the API refuses it (an expired token looks like a 401),
 * the token is dropped and the call is tried once more with a fresh one.
 */
export async function callWithTokenRetry<T>(
  source: ITokenSource,
  call: (token: string) => Promise<T>
): Promise<T> {
  try {
    return await call(await source.token());
  } catch (err) {
    if (!hasErrorKind(err, "auth")) {
      throw err;
    }

    source.forget();

    return call(await source.token());
  }
}
