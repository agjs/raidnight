import { Type } from "@sinclair/typebox";
import { t } from "elysia";

const Id = t.String({ format: "uuid" });
const Decision = t.Union([
  t.Literal("accepted"),
  t.Literal("declined"),
  t.Literal("completed"),
]);

export const CartSchema = t.Object({
  batchId: Id,
  items: t.Array(
    t.Object({
      profession: t.String({ minLength: 1, maxLength: 64 }),
      recipe: t.String({ minLength: 1, maxLength: 200 }),
      makerId: Id,
      quantity: Type.Integer({ minimum: 1, maximum: 999 }),
    }),
    { minItems: 1, maxItems: 50 }
  ),
});

export const OrderParamsSchema = t.Object({ id: Id });
export const OrderDecisionSchema = t.Object({ status: Decision });
export const OrderSavedSchema = t.Object({ ok: t.Boolean() });

export const OrdersSchema = t.Array(
  t.Object({
    id: Id,
    customer: t.String(),
    crafter: t.String(),
    incoming: t.Boolean(),
    profession: t.String(),
    recipe: t.String(),
    quantity: Type.Integer(),
    status: t.Union([t.Literal("pending"), Decision]),
    icon: t.Nullable(t.String()),
    materials: t.Array(t.Object({ name: t.String(), count: t.Number() })),
  })
);
