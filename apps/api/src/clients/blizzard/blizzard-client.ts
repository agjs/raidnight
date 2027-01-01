import { REGIONS, TOKEN_URL } from "./blizzard-client.constants";
import { type Region, type IBlizzardApi } from "./blizzard-client.types";
import {
  callWithTokenRetry,
  createTokenSource,
  requestClientToken,
  type ICachedToken,
  type ITokenSource,
} from "../http/client-token";
import { requestJson } from "../http/http-client";
import { type FetchLike } from "../http/http-client.types";
import { hasErrorKind, IntegrationError } from "../http/integration-errors";
import { blizzardConfig } from "../../config/integrations";
import { type IBlizzardConfig } from "../../config/integrations.types";
import { nowMs } from "../../lib/time/now";

const defaultFetch: FetchLike = (input, init) =>
  fetch(input, { signal: AbortSignal.timeout(15_000), ...init });

// Only used to resolve paths that start with "/": the origin is dropped again.
const PATH_BASE = "https://relative.invalid";

// Forever has no realms: a character is "{name}-{surname}", lower case, unique per region.
export function characterSlug(firstName: string, surname: string): string {
  return `${firstName.trim()}-${surname.trim()}`.toLowerCase();
}

export function isRegion(value: string): value is Region {
  return REGIONS.some((region) => region === value);
}

/** The region as Blizzard's hosts spell it. Characters store it in capitals ("EU"); the API wants "eu". */
export function regionOf(value: string): Region | null {
  const lower = value.toLowerCase();

  return isRegion(lower) ? lower : null;
}

// Builds the character's API path: the sub-path is a fixed resource ("/equipment", ...), and the query is encoded.
function characterPath(
  region: Region,
  firstName: string,
  surname: string,
  subPath: string
): string {
  const slug = encodeURIComponent(characterSlug(firstName, surname));
  const url = new URL(`/profile/wow/character/${slug}`, PATH_BASE);

  url.pathname += subPath;
  url.search = new URLSearchParams({
    namespace: `profile-forever-${region}`,
    locale: "en_US",
  }).toString();

  return url.pathname + url.search;
}

function itemMediaPath(region: Region, itemId: number): string {
  return `/data/wow/media/item/${encodeURIComponent(itemId)}?namespace=static-forever-${encodeURIComponent(region)}&locale=en_US`;
}

/** Blizzard answers an unknown client with 404 on the token endpoint; that is a refused login, not a missing page. */
function tokenFailure(err: unknown): unknown {
  return hasErrorKind(err, "not_found")
    ? new IntegrationError("auth", "Blizzard token: refused")
    : err;
}

function createTokenFetcher(
  cfg: IBlizzardConfig,
  fetchFn: FetchLike,
  now: () => number
): () => Promise<ICachedToken> {
  return () =>
    requestClientToken({
      fetchFn,
      url: TOKEN_URL,
      credentials: cfg,
      what: "Blizzard token",
      now,
    }).catch((err: unknown) => {
      throw tokenFailure(err);
    });
}

function createGetter(
  fetchFn: FetchLike,
  tokens: ITokenSource
): (region: Region, path: string, what: string) => Promise<unknown> {
  return (region, path, what) =>
    callWithTokenRetry(tokens, (token) =>
      requestJson(
        fetchFn,
        new URL(path, `https://${encodeURIComponent(region)}.api.blizzard.com`)
          .href,
        { headers: { authorization: `Bearer ${token}` } },
        what
      )
    );
}

export function createBlizzardClient(
  cfg: IBlizzardConfig,
  opts: { fetch?: FetchLike; now?: () => number } = {}
): IBlizzardApi & { token: () => Promise<string> } {
  const fetchFn = opts.fetch ?? defaultFetch;
  const now = opts.now ?? nowMs;
  const tokens = createTokenSource(createTokenFetcher(cfg, fetchFn, now), now);
  const get = createGetter(fetchFn, tokens);

  return {
    token: () => tokens.token(),
    equipment: (region, firstName, surname) =>
      get(
        region,
        characterPath(region, firstName, surname, "/equipment"),
        "Blizzard equipment"
      ),
    professions: (region, firstName, surname) =>
      get(
        region,
        characterPath(region, firstName, surname, "/professions"),
        "Blizzard professions"
      ),
    completedQuests: (region, firstName, surname) =>
      get(
        region,
        characterPath(region, firstName, surname, "/quests/completed"),
        "Blizzard completed quests"
      ),
    specializations: (region, firstName, surname) =>
      get(
        region,
        characterPath(region, firstName, surname, "/specializations"),
        "Blizzard specializations"
      ),
    media: (region, firstName, surname) =>
      get(
        region,
        characterPath(region, firstName, surname, "/character-media"),
        "Blizzard character media"
      ),
    itemMedia: (region, itemId) =>
      get(region, itemMediaPath(region, itemId), "Blizzard item media"),
  };
}

/** The Blizzard API when its keys are set; null on a server without them, which reads nothing from the game. */
export function liveGame(): IBlizzardApi | null {
  const config = blizzardConfig();

  return config ? createBlizzardClient(config) : null;
}
