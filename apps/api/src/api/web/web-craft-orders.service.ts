import { and, desc, eq, inArray, isNull, or } from "drizzle-orm";
import type { ICart, Order, Decision } from "./web-craft-orders.types";
import { aboutItem } from "./web-crafting.utils";
import { guideRecipesOf } from "./web-recipes.service";
import { CRAFTS } from "./web.constants";
import { characterRows } from "../raids";
import { db, type ITransaction } from "../../clients/postgres/connection";
import {
  craftOrders as orders,
  memberships,
  outbox,
} from "../../clients/postgres/schema";
import { ApiErrors } from "../../lib/errors";
import type { Member } from "../../middleware/viewer.types";

export async function ordersOf(viewer: Member) {
  const rows = await db()
    .select()
    .from(orders)
    .where(
      and(
        eq(orders.communityId, viewer.communityId),
        or(eq(orders.crafterId, viewer.id), eq(orders.customerId, viewer.id))
      )
    )
    .orderBy(desc(orders.createdAt), orders.id);

  return rows.map(
    ({
      id,
      customer,
      crafter,
      crafterId,
      recipe,
      profession,
      quantity,
      status,
    }) => {
      const { icon, needs, makes } = aboutItem(recipe, profession);
      const batches = Math.ceil(quantity / Math.max(1, makes ?? 1));

      return {
        id,
        customer,
        crafter,
        incoming: crafterId === viewer.id,
        recipe,
        profession,
        quantity,
        status,
        icon,
        materials: needs.map(({ name, count }) => ({
          name,
          count: count * batches,
        })),
      };
    }
  );
}

// Resolve both people from the current roster, including only recipes shared in the guide.
async function resolveCart(viewer: Member, cart: ICart) {
  const characters = await characterRows(viewer.communityId);
  const customer = characters.find((row) => row.userId === viewer.id);

  if (!customer) {
    throw ApiErrors.conflict("Choose a character before placing an order.");
  }

  const chosen = characters.filter((row) =>
    cart.items.some((item) => item.makerId === row.id)
  );
  const recipes = await guideRecipesOf(chosen);
  const seen = new Set<string>();

  return cart.items.map(({ makerId, recipe, profession, quantity }) => {
    const maker = chosen.find((row) => row.id === makerId);
    const holding = recipes.find(
      (row) =>
        row.characterId === makerId &&
        row.name === recipe &&
        row.profession === profession
    );
    const key = `${profession}:${recipe}`;

    if (
      !maker ||
      maker.userId === viewer.id ||
      !CRAFTS.includes(profession) ||
      !holding
    ) {
      throw ApiErrors.conflict(
        "That crafter is unavailable for this recipe. Check your cart."
      );
    }

    if (seen.has(key)) {
      throw ApiErrors.badRequest("Choose a quantity for each recipe.");
    }

    seen.add(key);

    return {
      communityId: viewer.communityId,
      batchId: cart.batchId,
      customerId: viewer.id,
      customer: customer.firstName,
      crafterId: maker.userId,
      crafter: holding.altName ?? maker.firstName,
      recipe,
      profession,
      quantity,
    };
  });
}

// One notification per crafter even if the cart contains several of their recipes.
async function notifyCrafters(tx: ITransaction, rows: Order[], slug: string) {
  const notices = new Map<string, Order[]>();

  for (const row of rows) {
    const items = notices.get(row.crafterId) ?? [];

    items.push(row);
    notices.set(row.crafterId, items);
  }

  await tx.insert(outbox).values(
    [...notices].map(([userId, items]) => {
      const sections = items.slice(0, 4).map((item) => ({
        text: `${String(item.quantity)} × ${item.recipe} (${item.crafter})`,
        icon: aboutItem(item.recipe, item.profession).icon,
      }));

      sections.unshift({
        text: `${rows[0]?.customer ?? "A player"} requested`,
        icon: null,
      });

      if (items.length > 4) {
        sections.push({
          text: `And ${String(items.length - 4)} more in Crafting.`,
          icon: null,
        });
      }

      return {
        userId,
        kind: "craft-request",
        payload: { slug, sections },
        text: sections.map((section) => section.text).join("\n"),
      };
    })
  );
}

export async function placeOrders(viewer: Member, cart: ICart) {
  const rows = await resolveCart(viewer, cart);

  return db().transaction(async (tx) => {
    // Serialize submissions for this member, including retries after a lost response.
    const [member] = await tx
      .select({ id: memberships.userId })
      .from(memberships)
      .where(
        and(
          eq(memberships.communityId, viewer.communityId),
          eq(memberships.userId, viewer.id),
          isNull(memberships.removedAt)
        )
      )
      .for("update");

    if (!member) {
      throw ApiErrors.forbidden("You are no longer in this community.");
    }

    const mine = and(
      eq(orders.communityId, viewer.communityId),
      eq(orders.customerId, viewer.id)
    );
    const previous = await tx
      .select()
      .from(orders)
      .where(and(mine, eq(orders.batchId, cart.batchId)));

    if (previous.length > 0) {
      if (
        previous.length !== rows.length ||
        !rows.every((row) =>
          previous.some(
            (item) =>
              item.recipe === row.recipe &&
              item.profession === row.profession &&
              item.quantity === row.quantity &&
              item.crafterId === row.crafterId
          )
        )
      ) {
        throw ApiErrors.conflict("This cart has already been placed.");
      }

      return { ok: true };
    }

    const open = await tx
      .select({ id: orders.id })
      .from(orders)
      .where(and(mine, inArray(orders.status, ["pending", "accepted"])));

    if (open.length + rows.length > 50) {
      throw ApiErrors.tooManyRequests(
        "You can have up to 50 open crafting orders."
      );
    }

    const created = await tx.insert(orders).values(rows).returning();

    await notifyCrafters(tx, created, viewer.communitySlug);

    return { ok: true };
  });
}

export function decideOrder(viewer: Member, id: string, status: Decision) {
  return db().transaction(async (tx) => {
    const [order] = await tx
      .update(orders)
      .set({ status })
      .where(
        and(
          eq(orders.communityId, viewer.communityId),
          eq(orders.crafterId, viewer.id),
          eq(orders.id, id),
          eq(orders.status, status === "completed" ? "accepted" : "pending")
        )
      )
      .returning();

    if (!order) {
      throw ApiErrors.conflict("That order is no longer available.");
    }

    const reminder =
      status === "accepted"
        ? ` Please mail the materials to ${order.crafter} in game.`
        : "";
    const text = `${order.crafter} ${status} your order for ${String(order.quantity)} × ${order.recipe}.${reminder}`;
    const icon = aboutItem(order.recipe, order.profession).icon;

    await tx.insert(outbox).values({
      userId: order.customerId,
      kind: "craft-response",
      payload: { slug: viewer.communitySlug, sections: [{ text, icon }] },
      text,
    });

    return { ok: true };
  });
}
