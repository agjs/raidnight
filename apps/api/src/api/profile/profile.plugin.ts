import { Elysia } from "elysia";
import { requireUser, viewerPlugin } from "../../middleware/viewer";

/*
 * Every route under /api/me needs a signed-in person. Resolved after the body is validated, so a bad body still
 * gets its 422 first, as it always did; the scoped `signedIn` value is the explicit check the routes read.
 */
export const signedInPlugin = new Elysia({ name: "profile-signed-in" })
  .use(viewerPlugin)
  .resolve({ as: "scoped" }, ({ viewer }) => ({
    signedIn: requireUser(viewer),
  }));
