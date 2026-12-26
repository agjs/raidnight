import { blizzardRedirectUri } from "./battlenet-redirect.utils";
import { fieldOf } from "../../clients/http/values.utils";
import { REGIONS } from "../../clients/blizzard/blizzard-client.constants";

/*
 * The Battle.net OAuth calls. The client secret is sent only to Blizzard's token endpoint, as the basic-auth
 * header, and is never written anywhere.
 */

/** Trades the sign-in code for an access token. Null when Blizzard did not give one. */
export async function exchangeCode(
  clientId: string,
  clientSecret: string,
  origin: string,
  code: string
): Promise<string | null> {
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch("https://oauth.battle.net/token", {
    signal: AbortSignal.timeout(15_000),
    method: "POST",
    headers: {
      authorization: `Basic ${basic}`,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: blizzardRedirectUri(origin),
    }),
  });
  const body: unknown = response.ok ? await response.json() : null;
  const token = accessTokenOf(body);

  return typeof token === "string" ? token : null;
}

/** The player's profile answer per region, for each region that answered. */
export async function readAccountAnswers(
  token: string
): Promise<Map<string, unknown>> {
  const answers = new Map<string, unknown>();

  // The same question in every region: Forever characters are kept per region, and the player is not asked which.
  for (const region of REGIONS) {
    const response = await fetch(
      `https://${encodeURIComponent(region)}.api.blizzard.com/profile/user/wow?namespace=profile-forever-${encodeURIComponent(region)}&locale=en_US`,
      {
        headers: { authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(15_000),
      }
    );

    if (response.ok) {
      answers.set(region, await response.json());
    }
  }

  return answers;
}

function accessTokenOf(body: unknown): unknown {
  return fieldOf(body, "access_token");
}
