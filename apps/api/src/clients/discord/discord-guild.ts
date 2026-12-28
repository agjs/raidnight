import { API } from "./discord-client.constants";
import {
  type IAddMemberInput,
  type IAddMemberAnswer,
} from "./discord-guild.types";
import { type FetchLike } from "../http/http-client.types";
import { fieldOf } from "../http/values.utils";

const TIMEOUT_MS = 15_000;

function errorCodeOf(body: unknown): number | null {
  const code = fieldOf(body, "code");

  return typeof code === "number" ? code : null;
}

/*
 * Discord's "Add Guild Member": PUT /guilds/{guild.id}/members/{user.id}, the bot's token in the Authorization
 * header and the player's own OAuth access token (granted with guilds.join) in the body. 201 with the member when
 * added, 204 with no body when they were a member already. The answer is given back as it came, never thrown: a
 * player who cannot be added still signs in. status 0 means Discord gave no answer. Neither token is logged or kept.
 */
export async function addGuildMember(
  input: IAddMemberInput,
  fetchFn: FetchLike = fetch
): Promise<IAddMemberAnswer> {
  const path = `/guilds/${encodeURIComponent(input.guildId)}/members/${encodeURIComponent(input.discordUserId)}`;

  try {
    const res = await fetchFn(API + path, {
      method: "PUT",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        authorization: `Bot ${input.botToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ access_token: input.accessToken }),
    });

    if (res.ok) {
      return { status: res.status, code: null };
    }

    const body: unknown = await res.json().catch(() => null);

    return { status: res.status, code: errorCodeOf(body) };
  } catch {
    return { status: 0, code: null };
  }
}
