import { Elysia } from "elysia";
import { isHttpError } from "../../lib/errors";

// Turns an HttpError raised anywhere in a route into a JSON body `{ error }` with that status.
export const errorPlugin = new Elysia({ name: "errors" }).onError(
  { as: "global" },
  ({ error, set }) => {
    if (isHttpError(error)) {
      set.status = error.status;

      return { error: error.message };
    }

    // anything else: let Elysia build its default response (validation errors come through here too)
    return undefined;
  }
);
