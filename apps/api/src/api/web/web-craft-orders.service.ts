import { and, desc, eq, inArray, isNull, or } from "drizzle-orm";
import type { ICart, Order, Decision } from "./web-craft-orders.types";
import { aboutItem } from "./web-crafting.utils";
import { guideRecipesOf } from "./web-recipes.service";
import { CRAFTS } from "./web.constants";
import { characterRows } from "../raids";
import { db, type ITransaction } from "../../clients/postgres/connection";
import {
  craftOrders as orders,
  communities,
  memberships,
  outbox,
} from "../../clients/postgres/schema";
import { requireFirst } from "../../lib/collections/require";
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

/*
 * Reserve room for quantity, punctuation, status and emphasis even after a decision.
 * The same recipes must stay together when the bot reloads a message after a click.
 */
function orderPages(items: Order[]) {
  const pages: Order[][] = [];
  let page: Order[] = [];
  let size = 0;

  for (const item of items.toSorted((left, right) =>
    left.id.localeCompare(right.id)
  )) {
    const length = item.recipe.length + item.crafter.length + 36;

    if (size + length > 3950 && page.length > 0) {
      pages.push(page);
      page = [];
      size = 0;
    }

    page.push(item);
    size += length;
  }

  if (page.length > 0) {
    pages.push(page);
  }

  return pages;
}

// Keep one message per crafter whenever the entire list fits the Discord embed.
async function notifyCrafters(tx: ITransaction, rows: Order[], slug: string) {
  const notices = new Map<string, Order[]>();

  for (const row of rows) {
    const items = notices.get(row.crafterId) ?? [];

    items.push(row);
    notices.set(row.crafterId, items);
  }

  await tx.insert(outbox).values(
    [...notices].flatMap(([userId, items]) =>
      orderPages(items).map((page) => {
        const first = requireFirst(page, "a crafting request");
        const names = page.map(
          (item) => `• ${String(item.quantity)} × ${item.recipe}`
        );

        return {
          userId,
          kind: "craft-request",
          payload: { slug, orderId: first.id },
          text: `${first.customer}’s crafting order\n${names.join("\n")}`,
        };
      })
    )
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

export function decideOrder(
  viewer: Pick<Member, "id" | "communityId" | "communitySlug">,
  id: string,
  status: Decision
) {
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
      payload: {
        slug: viewer.communitySlug,
        item: `${String(order.quantity)} × ${order.recipe}`,
        icon,
        status,
        crafter: order.crafter,
      },
      text,
    });

    return { ok: true };
  });
}

// A DM follows one customer's cart, restricted to the recipient's own recipes.
export async function craftRequestOf(id: string, crafterId: string) {
  const [entry] = await db()
    .select({ order: orders, slug: communities.slug })
    .from(orders)
    .innerJoin(communities, eq(communities.id, orders.communityId))
    .innerJoin(
      memberships,
      and(
        eq(memberships.communityId, orders.communityId),
        eq(memberships.userId, orders.crafterId)
      )
    )
    .where(
      and(
        eq(orders.id, id),
        eq(orders.crafterId, crafterId),
        isNull(memberships.removedAt),
        isNull(communities.closedAt)
      )
    );

  if (!entry) {
    return null;
  }

  const { order, slug } = entry;
  const batch = await db()
    .select()
    .from(orders)
    .where(
      and(
        eq(orders.communityId, order.communityId),
        eq(orders.customerId, order.customerId),
        eq(orders.batchId, order.batchId),
        eq(orders.crafterId, crafterId)
      )
    )
    .orderBy(orders.id);
  const pages = orderPages(batch);
  const items = pages.find((page) => page.some((item) => item.id === id));

  if (!items) {
    return null;
  }

  const pending = items.filter((row) => row.status === "pending");
  const current = pending[0] ?? order;

  return {
    order,
    slug,
    current,
    items,
    page: pages.indexOf(items) + 1,
    pageCount: pages.length,
    remaining: pending.length,
    icon: aboutItem(current.recipe, current.profession).icon,
  };
}
