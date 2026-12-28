import { t } from "elysia";

import { UUID } from "../../lib/ids/uuid";

/*
 * Request and response shapes of the gear bar routes. The web client is generated from these, so each response
 * must match what its service returns.
 */
const ErrorBody = t.Object({ error: t.String() });

export const GEAR_BAR_ERRORS = {
  400: ErrorBody,
  401: ErrorBody,
  403: ErrorBody,
  404: ErrorBody,
  409: ErrorBody,
} as const;

export const GEAR_BAR_RAID_PARAMS = t.Object({ id: UUID });

export const LET_IN_PARAMS = t.Object({ id: UUID, characterId: UUID });

const GearStep = t.Object({
  name: t.String(),
  score: t.Number(),
  about: t.String(),
});

// The steps a leader picks from, and the one a new raid of this leader starts with (null: none).
export const GEAR_STEPS_RESPONSE = t.Object({
  steps: t.Array(GearStep),
  defaultScore: t.Nullable(t.Number()),
});

// The score of the step picked; null takes the bar away.
export const SET_GEAR_BAR_BODY = t.Object({ score: t.Nullable(t.Number()) });

export const SET_GEAR_BAR_RESPONSE = t.Object({
  ok: t.Literal(true),
  bar: t.Nullable(GearStep),
  // players signed up who are under the new bar: they stay, and the leaders see them listed
  below: t.Number(),
});

export const LET_IN_RESPONSE = t.Object({ ok: t.Literal(true) });
