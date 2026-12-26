import { Elysia } from "elysia";
import { myProfile, saveMyProfile } from "./profile-own.service";
import {
  OwnProfileResponseSchema,
  SaveProfileBodySchema,
} from "./profile-own.schemas";
import { signedInPlugin } from "./profile.plugin";
import { OkSchema } from "./profile.schemas";

export const meOwnRoutes = new Elysia({ name: "meOwnRoutes" })
  .use(signedInPlugin)
  /*
   * The player's own words and professions. Professions read from the game cannot be edited here.
   */
  .get("/profile", ({ signedIn }) => myProfile(signedIn), {
    response: { 200: OwnProfileResponseSchema },
    detail: {
      tags: ["Profile"],
      summary: "The player's own profile and the choices they can make",
    },
  })
  .put(
    "/profile",
    async ({ signedIn, body }) => {
      await saveMyProfile(signedIn, body);

      return { ok: true };
    },
    {
      body: SaveProfileBodySchema,
      response: { 200: OkSchema },
      detail: {
        tags: ["Profile"],
        summary: "Save the player's own words and professions",
      },
    }
  );
