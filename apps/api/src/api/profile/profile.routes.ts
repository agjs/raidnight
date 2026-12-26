import { Elysia } from "elysia";
import { meAccountRoutes } from "./profile-account.routes";
import { meAvailabilityRoutes } from "./profile-availability.routes";
import { meCharacterRoutes } from "./profile-character.routes";
import { meOwnRoutes } from "./profile-own.routes";
import { mePageRoutes } from "./profile-page.routes";

// The bot's Discord messages use this to turn a stored slot into the player's local time.
export { utcSlotToLocal } from "./profile.utils";

/*
 * Everything the signed-in person manages about themselves, under /api/me. The concern plugins carry no prefix:
 * a prefix on a plugin is applied again when it is merged into this one.
 */
export const meRoutes = new Elysia({ name: "meRoutes", prefix: "/api/me" })
  .use(meAccountRoutes)
  .use(meCharacterRoutes)
  .use(meOwnRoutes)
  .use(meAvailabilityRoutes)
  .use(mePageRoutes);
