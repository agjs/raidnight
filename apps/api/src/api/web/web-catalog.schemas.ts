import { t } from "elysia";

import { ROLE } from "../../lib/membership/membership-roles.constants";
import { RoleSchema } from "../profile";

export const CatalogResponseSchema = t.Object({
  raids: t.Array(
    t.Object({
      key: t.String(),
      name: t.String(),
      size: t.Number(),
      bosses: t.Number(),
      guideUrl: t.Nullable(t.String()),
      requires: t.Array(t.String()),
    })
  ),
  specs: t.Array(
    t.Object({
      id: t.String(),
      cls: t.String(),
      name: t.String(),
    })
  ),
});

export const ScheduledRaidsResponseSchema = t.Array(
  t.Object({
    raidId: t.String(),
    key: t.String(),
    status: t.Union([
      t.Literal("proposed"),
      t.Literal("confirmed"),
      t.Literal("done"),
      t.Literal("cancelled"),
    ]),
    startsAt: t.String(),
  })
);

export const RangedAverageResponseSchema = t.Object({
  average: t.Number(),
  role: RoleSchema,
});

export const DevUsersResponseSchema = t.Array(
  t.Object({
    id: t.String(),
    displayName: t.String(),
    role: t.Union([
      t.Literal(ROLE.admin),
      t.Literal(ROLE.leader),
      t.Literal(ROLE.helper),
      t.Literal(ROLE.member),
    ]),
  })
);
