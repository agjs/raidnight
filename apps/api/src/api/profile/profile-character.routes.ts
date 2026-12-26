import { Elysia } from "elysia";
import { playCharacter, saveCharacter } from "./profile-character.service";
import {
  PlayCharacterBodySchema,
  SaveCharacterBodySchema,
  SaveCharacterResponseSchema,
} from "./profile-character.schemas";
import { signedInPlugin } from "./profile.plugin";
import { ROLE } from "../../lib/membership/membership-roles.constants";
import { OkSchema } from "./profile.schemas";
import { requireRole } from "../../middleware/viewer";

export const meCharacterRoutes = new Elysia({ name: "meCharacterRoutes" })
  .use(signedInPlugin)
  /*
   * Saves a character. Without `id` it changes the one played in this community, or makes the first one;
   * `id: "new"` adds another character and plays it here; a number changes that character of the caller's.
   */
  .put("/character", ({ signedIn, body }) => saveCharacter(signedIn, body), {
    body: SaveCharacterBodySchema,
    response: { 200: SaveCharacterResponseSchema },
    detail: {
      tags: ["Profile"],
      summary: "Add or change one of the player's characters",
    },
  })
  /*
   * Plays another of their own characters in this community.
   */
  .post(
    "/play",
    ({ viewer, body }) =>
      playCharacter(requireRole(viewer, ROLE.member), body.characterId),
    {
      body: PlayCharacterBodySchema,
      response: { 200: OkSchema },
      detail: {
        tags: ["Profile"],
        summary: "Play another of the player's characters in this community",
      },
    }
  );
