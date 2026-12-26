import { Elysia } from "elysia";
import {
  deleteOverride,
  overridesOf,
  saveUsualTimes,
  usualTimesOf,
} from "./profile-availability.service";
import {
  AddOverrideBodySchema,
  AddOverrideResponseSchema,
  OverrideParamsSchema,
  OverridesResponseSchema,
  SaveUsualTimesBodySchema,
  SaveUsualTimesResponseSchema,
  UsualTimesResponseSchema,
} from "./profile-availability.schemas";
import { addOverride } from "../availability";
import { signedInPlugin } from "./profile.plugin";
import { OkSchema } from "./profile.schemas";

export const meAvailabilityRoutes = new Elysia({ name: "meAvailabilityRoutes" })
  .use(signedInPlugin)
  .get("/usual-times", ({ signedIn }) => usualTimesOf(signedIn), {
    response: { 200: UsualTimesResponseSchema },
    detail: {
      tags: ["Profile"],
      summary: "The player's usual hours, in their own zone",
    },
  })
  .put(
    "/usual-times",
    ({ signedIn, body }) => saveUsualTimes(signedIn, body.slots),
    {
      body: SaveUsualTimesBodySchema,
      response: { 200: SaveUsualTimesResponseSchema },
      detail: {
        tags: ["Profile"],
        summary: "Replace the player's usual hours",
      },
    }
  )
  .get("/overrides", ({ signedIn }) => overridesOf(signedIn), {
    response: { 200: OverridesResponseSchema },
    detail: {
      tags: ["Profile"],
      summary: "The player's one-off availability overrides",
    },
  })
  .post(
    "/overrides",
    ({ signedIn, body }) =>
      addOverride(
        signedIn.id,
        signedIn.timeZone,
        body.date,
        body.from,
        body.until,
        body.available
      ),
    {
      body: AddOverrideBodySchema,
      response: { 200: AddOverrideResponseSchema },
      detail: {
        tags: ["Profile"],
        summary: "Add a one-off availability override",
      },
    }
  )
  .delete(
    "/overrides/:id",
    ({ signedIn, params }) => deleteOverride(signedIn, params.id),
    {
      params: OverrideParamsSchema,
      response: { 200: OkSchema },
      detail: {
        tags: ["Profile"],
        summary: "Delete one of the player's availability overrides",
      },
    }
  );
