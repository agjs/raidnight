import { beforeAll, describe, expect, test } from "bun:test";
import {
  replaceInvite,
  targetOfInviteCode,
} from "../../../src/api/communities";
import { nowMs } from "../../../src/lib/time/now";
import { must } from "../../helpers/must";
import {
  inviteCode as currentInviteCode,
  sampleCommunity,
} from "../../helpers/sample";
import {
  call,
  objectOf,
  seedCommunityFixtures,
  statusOf,
  stringField,
} from "./communities.test-helpers";

const ADMIN_INVITE = "/api/admin/invite";
const ADMIN_INVITE_REPLACE = "/api/admin/invite/replace";

const DAY_MS = 24 * 60 * 60 * 1000;

const isValidInvite = async (code: string | null) => {
  const target = await targetOfInviteCode(code);

  return target.problem === null;
};

let brakk = "";
let vexa = "";
let quill = "";

beforeAll(async () => {
  ({ brakk, vexa, quill } = await seedCommunityFixtures());
});

describe("invite link", () => {
  test("the current code is valid; a made-up code is not", async () => {
    const code = await currentInviteCode();
    const valid = await call("GET", `/api/join/${encodeURIComponent(code)}`);
    const invalid = await call("GET", "/api/join/not-a-real-code");

    expect(valid.body).toMatchObject({
      valid: true,
      reason: null,
      community: { name: "The Late Shift" },
    });
    expect(invalid.body).toMatchObject({
      valid: false,
      reason: "invalid",
      community: null,
    });
  });

  test("only an admin sees the full link, built from PUBLIC_URL", async () => {
    const code = await currentInviteCode();
    const ok = await call("GET", ADMIN_INVITE, { token: brakk });
    const link = objectOf(ok);

    expect(ok.status).toBe(200);
    expect(link.code).toBe(code);
    expect(link.url).toMatch(new RegExp(`/join/${encodeURIComponent(code)}$`));
    expect(await statusOf("GET", ADMIN_INVITE, { token: vexa })).toBe(403);
    expect(await statusOf("POST", ADMIN_INVITE_REPLACE, { token: quill })).toBe(
      403
    );
  });

  test("replacing the link stops the old one working and the new one works", async () => {
    const old = await currentInviteCode();
    const replaced = await call("POST", ADMIN_INVITE_REPLACE, {
      token: brakk,
    });
    const newCode = stringField(objectOf(replaced), "code");

    expect(replaced.status).toBe(200);
    expect(newCode).not.toBe(old);
    expect(await isValidInvite(old)).toBe(false);
    expect(await isValidInvite(newCode)).toBe(true);
    expect(
      objectOf(await call("GET", `/api/join/${encodeURIComponent(old)}`)).reason
    ).toBe("invalid");
    expect(
      objectOf(await call("GET", `/api/join/${encodeURIComponent(newCode)}`))
        .valid
    ).toBe(true);
  });

  test("a new link expires in 30 days by default; the link before expiries existed does not expire", async () => {
    const renewed = await call("POST", ADMIN_INVITE_REPLACE, {
      token: brakk,
      body: {},
    });
    const days =
      (new Date(stringField(objectOf(renewed), "expiresAt")).getTime() -
        nowMs()) /
      DAY_MS;

    expect(days).toBeGreaterThan(29.9);
    expect(days).toBeLessThan(30.1);
    const never = await call("POST", ADMIN_INVITE_REPLACE, {
      token: brakk,
      body: { expiry: "never" },
    });

    expect(objectOf(never).expiresAt).toBeNull();
    expect(
      objectOf(await call("GET", ADMIN_INVITE, { token: brakk })).expiresAt
    ).toBeNull();
    expect(
      await statusOf("POST", ADMIN_INVITE_REPLACE, {
        token: brakk,
        body: { expiry: "1y" },
      })
    ).toBe(422);
  });

  test("an expired link is refused with a reason, and the admin sees the expiry", async () => {
    const here = must(await sampleCommunity(), "the sample community").id;
    const made = must(
      await replaceInvite(here, "7d", nowMs() - 8 * DAY_MS),
      "the replaced invite"
    );

    expect(await isValidInvite(made.inviteCode)).toBe(false);
    expect(
      objectOf(
        await call("GET", `/api/join/${encodeURIComponent(made.inviteCode)}`)
      )
    ).toMatchObject({ valid: false, reason: "expired" });
    const admin = await call("GET", ADMIN_INVITE, { token: brakk });

    expect(objectOf(admin).expiresAt).toBe(
      must(made.inviteExpiresAt, "the expiry").toISOString()
    );
    const fresh = must(await replaceInvite(here, "7d"), "the new invite");

    expect(await isValidInvite(fresh.inviteCode)).toBe(true);
  });

  test("a null or empty invite is refused", async () => {
    expect(await isValidInvite(null)).toBe(false);
    expect(await isValidInvite("")).toBe(false);
  });
});
