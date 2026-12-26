import { expect, test } from "bun:test";

import { permissionsOf } from "@/lib/community/permissions";

test("members see no Lead screen", () => {
  const p = permissionsOf({ role: "member" });

  expect(p.lead).toBe(false);
  expect(p.attendance).toBe(false);
});

test("helpers mark attendance but do not plan or pin", () => {
  const p = permissionsOf({ role: "helper" });

  expect([
    p.lead,
    p.attendance,
    p.plan,
    p.pin,
    p.settings,
    p.changeRoles
  ]).toEqual([true, true, false, false, false, false]);
});

test("leaders plan and pin; only admins change settings and roles", () => {
  expect(permissionsOf({ role: "leader" })).toMatchObject({
    plan: true,
    pin: true,
    settings: false,
    changeRoles: false
  });
  expect(permissionsOf({ role: "admin" })).toMatchObject({
    plan: true,
    pin: true,
    settings: true,
    changeRoles: true
  });
});
