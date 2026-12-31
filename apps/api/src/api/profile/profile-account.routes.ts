import { Elysia } from "elysia";
import {
  meAccount,
  readCraftSharing,
  setCraftSharing,
  readMessagesOff,
  setMessagesOff,
  setTimeZone,
} from "./profile-account.service";
import { myReach } from "../reach";
import {
  CraftSharingSchema,
  MeAccountResponseSchema,
  MyReachResponseSchema,
  MessagesOffResponseSchema,
  SetMessagesOffBodySchema,
  SetTimeZoneBodySchema,
} from "./profile-account.schemas";
import { signedInPlugin } from "./profile.plugin";
import { OkSchema } from "./profile.schemas";

export const meAccountRoutes = new Elysia({ name: "meAccountRoutes" })
  .use(signedInPlugin)
  /*
   * The signed-in person: who they are, every character they have, the communities they are in, and the
   * character they play in the community they are acting in (their latest one when they are in none).
   */
  .get("/", ({ signedIn }) => meAccount(signedIn), {
    response: { 200: MeAccountResponseSchema },
    detail: {
      tags: ["Profile"],
      summary: "The signed-in person and their characters",
    },
  })
  /*
   * Whether the bot may write to the player on Discord. Off means nothing is sent, and leaders see that.
   */
  .get("/messages", ({ signedIn }) => readMessagesOff(signedIn), {
    response: { 200: MessagesOffResponseSchema },
    detail: {
      tags: ["Profile"],
      summary: "Whether the bot may message the player on Discord",
    },
  })
  .put(
    "/messages",
    ({ signedIn, body }) => setMessagesOff(signedIn, body.off),
    {
      body: SetMessagesOffBodySchema,
      response: { 200: MessagesOffResponseSchema },
      detail: {
        tags: ["Profile"],
        summary: "Switch the bot's Discord messages off or on",
      },
    }
  )
  /*
   * Whether the bot can message the player, and when it cannot, the one reason and whether going through
   * Discord's sign-in again would fix it.
   */
  .get("/reach", ({ signedIn }) => myReach(signedIn), {
    response: { 200: MyReachResponseSchema },
    detail: {
      tags: ["Profile"],
      summary: "Whether the bot can reach the player on Discord",
    },
  })
  .get("/crafting", ({ signedIn }) => readCraftSharing(signedIn), {
    response: { 200: CraftSharingSchema },
    detail: {
      tags: ["Profile"],
      summary: "Whether other characters share their recipes",
    },
  })
  .put(
    "/crafting",
    ({ signedIn, body }) => setCraftSharing(signedIn, body.enabled),
    {
      body: CraftSharingSchema,
      response: { 200: CraftSharingSchema },
      detail: {
        tags: ["Profile"],
        summary: "Show other characters' recipes in Crafting",
      },
    }
  )
  .patch("/", ({ body }) => setTimeZone(body.timeZone), {
    body: SetTimeZoneBodySchema,
    response: { 200: OkSchema },
    detail: { tags: ["Profile"], summary: "Set the player's time zone" },
  });
